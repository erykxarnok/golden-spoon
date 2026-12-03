import { afterAll, beforeAll, describe, expect, it } from "vitest";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { BOT_TOKEN, allowedBy, isAllowed, parseRobots, policyFromResponse, rulesFor } from "@/lib/research/robots";
import { RobotsCache, crawlSite, pickLinks } from "@/lib/research/crawl";
import type { PageData } from "@/lib/research/fetch-site";

describe("robots.txt rules (RFC 9309)", () => {
  const txt = `
# comment
User-agent: *
Disallow: /private/
Allow: /private/press
Disallow: /*.pdf$
Crawl-delay: 2

User-agent: FiftyWorldsBot
User-agent: OtherBot
Disallow: /pricing
Allow: /pricing/public
`;
  it("uses our own group when one names us, else the * group", () => {
    const groups = parseRobots(txt);
    const ours = rulesFor(groups, BOT_TOKEN)!;
    expect(isAllowed(ours, "/pricing")).toBe(false);
    expect(isAllowed(ours, "/pricing/public/plans")).toBe(true); // longer allow wins
    expect(isAllowed(ours, "/private/x")).toBe(true); // the * group does not apply once we are named
    const star = rulesFor(groups, "SomeOtherCrawler")!;
    expect(star.crawlDelay).toBe(2);
    expect(isAllowed(star, "/private/x")).toBe(false);
    expect(isAllowed(star, "/private/press/2026")).toBe(true);
    expect(isAllowed(star, "/files/a.pdf")).toBe(false);
    expect(isAllowed(star, "/files/a.pdf?x=1")).toBe(true); // $ anchors the end
    expect(isAllowed(star, "/robots.txt")).toBe(true);
  });
  it("matches the product token case-insensitively and treats an empty Disallow as allow-all", () => {
    expect(isAllowed(rulesFor(parseRobots("User-agent: fiftyworldsbot\nDisallow: /"))!, "/")).toBe(false);
    expect(isAllowed(rulesFor(parseRobots("User-agent: *\nDisallow:"))!, "/anything")).toBe(true);
    expect(rulesFor(parseRobots("User-agent: Googlebot\nDisallow: /"))).toBeNull(); // no group applies to us
  });
  it("on a tie between allow and disallow, allow wins", () => {
    expect(isAllowed(rulesFor(parseRobots("User-agent: *\nDisallow: /page\nAllow: /page"))!, "/page")).toBe(true);
  });
  it("follows the HTTP outcome: 4xx allows all, 5xx and errors disallow all", () => {
    const u = new URL("https://example.com/x");
    expect(allowedBy(policyFromResponse(404, ""), u).allowed).toBe(true);
    expect(allowedBy(policyFromResponse(503, ""), u)).toMatchObject({ allowed: false });
    expect(allowedBy(policyFromResponse(200, "User-agent: *\nDisallow: /x"), u)).toEqual({ allowed: false, reason: "Not fetched: the site's robots.txt disallows it." });
  });
});

const page = (url: string, links: { text: string; href: string }[] = []): PageData => ({
  url,
  finalUrl: url,
  title: url,
  description: "",
  headings: [],
  navLinks: links,
  links: [],
  text: "text",
  wordCount: 1,
  signals: { hasPricing: false, hasComparison: false, hasAlternatives: false, hasFaq: false, hasReviewsOrTestimonials: false, hasCaseStudies: false, hasSchemaOrg: false },
});

describe("page selection", () => {
  it("keeps same-site pages that describe the offer and skips logins, legal pages and files", () => {
    const home = page("https://acme.com/", [
      { text: "Pricing", href: "/pricing" },
      { text: "Acme vs Northwind", href: "/compare/northwind" },
      { text: "Log in", href: "/login" },
      { text: "Privacy", href: "/privacy" },
      { text: "Brochure", href: "/brochure.pdf" },
      { text: "Features", href: "https://www.acme.com/features" },
      { text: "Partner", href: "https://other.com/pricing" },
      { text: "Blog", href: "/blog" },
    ]);
    expect(pickLinks(home, 5)).toEqual(["https://acme.com/pricing", "https://acme.com/compare/northwind", "https://www.acme.com/features"]);
  });
});

describe("crawler against a local website", () => {
  let server: http.Server;
  let base = "";
  const hits: string[] = [];
  let robotsStatus = 200;
  beforeAll(async () => {
    server = http.createServer((req, res) => {
      hits.push(req.url ?? "");
      const html = (body: string) => {
        res.writeHead(200, { "content-type": "text/html" });
        res.end(`<html><head><title>${req.url}</title></head><body>${body}</body></html>`);
      };
      if (req.url === "/robots.txt") {
        res.writeHead(robotsStatus, { "content-type": "text/plain" });
        return res.end(robotsStatus === 200 ? "User-agent: *\nDisallow: /pricing\n" : "");
      }
      if (req.url === "/") return html('<nav><a href="/pricing">Pricing</a><a href="/features">Features</a><a href="/faq">FAQ</a></nav><h1>Acme</h1>');
      return html(`<h1>${req.url}</h1>`);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    process.env.UNSAFE_ALLOW_PRIVATE_FETCH = "true"; // the test site is on localhost
  });
  afterAll(() => {
    delete process.env.UNSAFE_ALLOW_PRIVATE_FETCH;
    server.close();
  });

  it("reads allowed pages, records disallowed ones as skipped and never requests them", async () => {
    hits.length = 0;
    robotsStatus = 200;
    const out = await crawlSite(`${base}/`, { maxPages: 6, delay: async () => {} });
    expect(out.pages.map((p) => new URL(p.finalUrl).pathname).sort()).toEqual(["/", "/faq", "/features"]);
    expect(out.skipped).toEqual([{ url: `${base}/pricing`, reason: "Not fetched: the site's robots.txt disallows it." }]);
    expect(hits).not.toContain("/pricing");
    expect(hits.filter((h) => h === "/robots.txt")).toHaveLength(1); // fetched once per site
  });

  it("treats the whole site as off limits when robots.txt answers with a server error", async () => {
    hits.length = 0;
    robotsStatus = 500;
    const out = await crawlSite(`${base}/`, { maxPages: 6, delay: async () => {} });
    expect(out.pages).toHaveLength(0);
    expect(out.error).toMatch(/robots\.txt unavailable/);
    expect(hits).toEqual(["/robots.txt"]);
  });

  it("respects Crawl-delay (capped) between pages", async () => {
    const cache = new RobotsCache(async () => ({ finalUrl: "", status: 200, contentType: "text/plain", body: "User-agent: *\nCrawl-delay: 60" }));
    expect((await cache.check("https://acme.com/")).delayMs).toBe(5000);
  });
});
