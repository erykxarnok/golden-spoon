import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import * as cheerio from "cheerio";

export interface PageData {
  url: string;
  finalUrl: string;
  title: string;
  description: string;
  headings: string[];
  navLinks: { text: string; href: string }[];
  /** Links found anywhere on the page (first 100), used to discover pages worth reading. */
  links?: { text: string; href: string }[];
  text: string;
  wordCount: number;
  signals: {
    hasPricing: boolean;
    hasComparison: boolean;
    hasAlternatives: boolean;
    hasFaq: boolean;
    hasReviewsOrTestimonials: boolean;
    hasCaseStudies: boolean;
    hasSchemaOrg: boolean;
  };
}

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 4;
// Identifies the crawler and links to how it works on this deployment (no hard-coded domain).
// The product token matches what robots.txt rules address (see robots.ts).
export const USER_AGENT = `FiftyWorldsBot/1.0 (+${(process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "")}/methodology)`;

export class FetchError extends Error {}

/** Blocks loopback, private, link-local, CGNAT, multicast and reserved ranges (SSRF protection). */
export function isPublicIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 192 && b === 0) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    return true;
  }
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v === "::" || v === "::1") return false;
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPublicIp(mapped[1]);
    if (/^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v)) return false;
    if (v.startsWith("64:ff9b:") || v.startsWith("2001:db8")) return false;
    return true;
  }
  return false;
}

const allowPrivate = () => process.env.UNSAFE_ALLOW_PRIVATE_FETCH === "true";

// DNS lookup that rejects non-public addresses. Used at connect time, so DNS rebinding cannot bypass it.
const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "", 4);
    const list = addresses as dns.LookupAddress[];
    const bad = list.find((a) => !isPublicIp(a.address));
    if (bad && !allowPrivate()) return callback(new FetchError(`Blocked non-public address for ${hostname}`), "", 4);
    if ((options as dns.LookupOptions).all) return (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, list);
    callback(null, list[0].address, list[0].family);
  });
};

function getOnce(url: URL, accept: string, maxBytes: number): Promise<{ status: number; location?: string; contentType: string; body: string }> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        timeout: TIMEOUT_MS,
        headers: { "User-Agent": USER_AGENT, Accept: accept },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const contentType = String(res.headers["content-type"] ?? "");
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, location: res.headers.location, contentType, body: "" });
        }
        let size = 0;
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > maxBytes) {
            req.destroy(new FetchError(`Response is larger than ${Math.round(maxBytes / 1000)} kB`));
            return;
          }
          chunks.push(c);
        });
        res.on("end", () => resolve({ status, contentType, body: Buffer.concat(chunks).toString("utf8") }));
        res.on("error", reject);
      },
    );
    req.on("timeout", () => req.destroy(new FetchError("Timed out after 12s")));
    req.on("error", reject);
    req.end();
  });
}

/**
 * GET with SSRF protection on every hop (redirects included). Returns the final status instead of
 * throwing on 4xx/5xx, so callers such as robots.txt handling can act on it.
 */
export async function fetchText(rawUrl: string, opts: { accept?: string; maxBytes?: number } = {}): Promise<{ finalUrl: string; status: number; contentType: string; body: string }> {
  let url = new URL(rawUrl);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new FetchError("Only http(s) URLs are allowed");
    if (url.port && !["80", "443"].includes(url.port) && !allowPrivate()) throw new FetchError("Non-standard ports are not allowed");
    // Node skips DNS lookup (and so safeLookup) for IP-literal hosts: check them here.
    const literal = url.hostname.replace(/^\[|\]$/g, "");
    if (net.isIP(literal) && !isPublicIp(literal) && !allowPrivate()) throw new FetchError(`Blocked non-public address ${literal}`);
    const res = await getOnce(url, opts.accept ?? "text/html,application/xhtml+xml", opts.maxBytes ?? MAX_BYTES);
    if (res.location) {
      url = new URL(res.location, url);
      continue;
    }
    return { finalUrl: url.toString(), status: res.status, contentType: res.contentType, body: res.body };
  }
  throw new FetchError("Too many redirects");
}

export async function fetchHtml(rawUrl: string): Promise<{ finalUrl: string; html: string }> {
  const res = await fetchText(rawUrl);
  if (res.status >= 400) throw new FetchError(`HTTP ${res.status}`);
  if (!/html|xml/i.test(res.contentType)) throw new FetchError(`Not an HTML page (${res.contentType || "unknown type"})`);
  return { finalUrl: res.finalUrl, html: res.body };
}

export function parsePage(url: string, finalUrl: string, html: string): PageData {
  const $ = cheerio.load(html);
  const hasSchemaOrg = $('script[type="application/ld+json"]').length > 0;
  $("script, style, noscript, svg, iframe").remove();
  const clean = (s: string) => s.replace(/\s+/g, " ").trim();
  const title = clean($("title").first().text()).slice(0, 200);
  const description = clean($('meta[name="description"]').attr("content") ?? $('meta[property="og:description"]').attr("content") ?? "").slice(0, 400);
  const headings = $("h1, h2, h3")
    .map((_, el) => clean($(el).text()))
    .get()
    .filter((h) => h.length > 1 && h.length < 160)
    .slice(0, 60);
  const navLinks = $("nav a, header a, footer a")
    .map((_, el) => ({ text: clean($(el).text()).slice(0, 80), href: $(el).attr("href") ?? "" }))
    .get()
    .filter((l) => l.text && l.href && !l.href.startsWith("#") && !l.href.startsWith("javascript:"))
    .slice(0, 80);
  const links = $("a[href]")
    .map((_, el) => ({ text: clean($(el).text()).slice(0, 80), href: $(el).attr("href") ?? "" }))
    .get()
    .filter((l) => l.href && !l.href.startsWith("#") && !/^(javascript|mailto|tel):/i.test(l.href))
    .slice(0, 100);
  const text = clean($("main").text() || $("body").text()).slice(0, 20_000);
  const blob = `${title} ${headings.join(" ")} ${navLinks.map((l) => `${l.text} ${l.href}`).join(" ")}`.toLowerCase();
  return {
    url,
    finalUrl,
    title,
    description,
    headings,
    navLinks,
    links,
    text,
    wordCount: text ? text.split(" ").length : 0,
    signals: {
      hasPricing: /pricing|plans|price/.test(blob),
      hasComparison: /\bvs\.?\b|versus|compare|comparison/.test(blob),
      hasAlternatives: /alternative/.test(blob),
      hasFaq: /\bfaq\b|frequently asked/.test(blob),
      hasReviewsOrTestimonials: /review|testimonial|customers say|trustpilot|g2/.test(blob),
      hasCaseStudies: /case stud|customer stor|success stor/.test(blob),
      hasSchemaOrg,
    },
  };
}

export async function fetchPage(url: string): Promise<PageData> {
  const { finalUrl, html } = await fetchHtml(url);
  return parsePage(url, finalUrl, html);
}
