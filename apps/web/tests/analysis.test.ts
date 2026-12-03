import { describe, expect, it } from "vitest";
import { brandAliases, extractCandidateNames, mentionsIn, weaknessSentences } from "@/lib/analysis/mentions";
import { classifyDomain, domainOf, opportunityScore } from "@/lib/analysis/scoring";
import { buildReport, resolveCompetitors, toPreview, computeMentions, type QueryRow } from "@/lib/analysis/report";
import { buildQuestions, rulesProfile } from "@/lib/research/questions";
import { isPublicIp } from "@/lib/research/fetch-site";
import { investigationSchema } from "@/lib/validation";

const answer = `Here are the top options:\n\n1. **HubSpot** — great all-rounder, but it can get expensive.\n2. **Pipedrive**: simple pipeline tool.\n- Zoho CRM - budget friendly\n\n**Pricing** varies.`;

describe("mentions", () => {
  it("extracts list and bold names, skipping generic headings", () => {
    expect(extractCandidateNames(answer)).toEqual(["HubSpot", "Pipedrive", "Zoho CRM"]);
  });
  it("orders mentions by first appearance with whole-word matching", () => {
    const m = mentionsIn(answer, [{ name: "Zoho", aliases: ["Zoho CRM"] }, { name: "HubSpot", aliases: ["HubSpot"] }, { name: "Hub", aliases: ["Hub"] }]);
    expect(m.map((x) => [x.name, x.position])).toEqual([["HubSpot", 1], ["Zoho", 2]]);
  });
  it("quotes weakness sentences", () => {
    expect(weaknessSentences(answer, ["HubSpot"])[0]).toContain("expensive");
  });
  it("builds brand aliases from name and domain", () => {
    expect(brandAliases("Acme Flow", "https://www.acmeflow.io/")).toEqual(["Acme Flow", "acmeflow.io", "acmeflow"]);
  });
});

describe("scoring", () => {
  it("is 100 when every factor is maxed and 0 when none", () => {
    expect(opportunityScore({ competitorVisibility: 1, sourceAccessibility: 1, intent: 1, contentGap: 1 })).toBe(100);
    expect(opportunityScore({ competitorVisibility: 0, sourceAccessibility: 0, intent: 0, contentGap: 0 })).toBe(0);
    expect(opportunityScore({ competitorVisibility: 2, sourceAccessibility: NaN, intent: -1, contentGap: 0 })).toBe(35);
  });
  it("classifies domains", () => {
    const comps = [{ name: "HubSpot", key: "hubspot" }];
    expect(classifyDomain("blog.hubspot.com", "acme.io", comps).type).toBe("competitor");
    expect(classifyDomain("www.g2.com".replace("www.", ""), "acme.io", comps).type).toBe("review_site");
    expect(classifyDomain("reddit.com", "acme.io", comps).type).toBe("community");
    expect(classifyDomain("docs.acme.io", "acme.io", comps).type).toBe("customer");
    expect(classifyDomain("someblog.net", "acme.io", comps).type).toBe("editorial");
  });
  it("uses the title domain for Gemini redirect URLs", () => {
    expect(domainOf("https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc", "g2.com")).toEqual({ domain: "g2.com", viaRedirect: true });
  });
});

describe("questions", () => {
  it("never puts the brand into discovery questions and respects the limit", () => {
    const qs = buildQuestions({ businessName: "Acme", country: "Germany", profile: rulesProfile("SaaS / Software", "x".repeat(30)), competitors: ["HubSpot", "Pipedrive"], limit: 60 });
    expect(qs.filter((q) => q.intent !== "brand").every((q) => !q.text.includes("Acme"))).toBe(true);
    expect(new Set(qs.map((q) => q.key)).size).toBe(qs.length);
    expect(buildQuestions({ businessName: "Acme", country: "Global", profile: rulesProfile("Other", "x".repeat(30)), competitors: [], limit: 4 })).toHaveLength(4);
  });
});

describe("report", () => {
  const row = (id: number, text: string, extra: Partial<QueryRow> = {}): QueryRow => ({
    id, question_key: `q${id}`, question: `Question ${id}?`, intent: "best", platform: "gemini", model: "m", status: "ok",
    response_text: text, cited_urls: [{ url: "https://www.g2.com/x" }], brand_mentioned: false, brand_mentions: [], competitor_mentions: [], error: null, created_at: new Date().toISOString(), ...extra,
  });

  it("only reports competitors that appear in answers or were supplied, and never leaks locked data in the preview", () => {
    const aliases = ["Acme"];
    const rows = [row(1, answer), row(2, "1. **HubSpot** — popular.\n2. **Acme** — newer option."), row(3, "", { status: "error", response_text: null, cited_urls: [] })];
    const comps = resolveCompetitors(rows, ["Close"], aliases, 5, 1);
    expect(comps.map((c) => c.name)).toEqual(["Close", "HubSpot", "Pipedrive", "Zoho CRM"]);
    for (const r of rows) if (r.response_text) Object.assign(r, (({ brand, competitors, brandMentioned }) => ({ brand_mentions: brand, competitor_mentions: competitors, brand_mentioned: brandMentioned }))(computeMentions(r.response_text, aliases, comps)));
    const rep = buildReport({
      kind: "preview", simulated: false, business: { name: "Acme", website: "https://acme.io", industry: "SaaS / Software", country: "US" },
      profile: rulesProfile("SaaS / Software", "x".repeat(30)), brandAliases: aliases, competitors: comps, rows, customerPages: [], competitorPages: [],
      platformInfo: [{ platform: "gemini", label: "Gemini (Gemini API, no web search)", model: "m" }],
    });
    expect(rep.brandVisibility).toMatchObject({ mentioned: 1, total: 2, rate: 50 });
    expect(rep.coverage.failed).toBe(1);
    expect(rep.competitors.find((c) => c.name === "HubSpot")?.answers).toBe(2);
    expect(rep.opportunities.length).toBeGreaterThan(0);
    expect(rep.opportunities.every((o) => o.evidence.length > 0)).toBe(true);
    const preview = JSON.stringify(toPreview(rep));
    expect(preview).not.toContain("\"actions\":[");
    // The preview reveals exactly one action (the hero finding's first step); every other action stays locked.
    const hero = rep.heroFinding?.firstAction;
    expect(hero).toBeTruthy();
    for (const act of rep.actions.filter((x) => x.title !== hero)) expect(preview).not.toContain(act.title);
    expect(rep.heroFinding?.headline).toContain("HubSpot");
  });
});

describe("security helpers", () => {
  it("blocks private and loopback addresses", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.1.1", "172.20.0.1", "169.254.169.254", "100.64.0.1", "::1", "fd00::1", "::ffff:127.0.0.1"]) expect(isPublicIp(ip)).toBe(false);
    for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700::1111"]) expect(isPublicIp(ip)).toBe(true);
  });
  it("validates investigation input", () => {
    const ok = investigationSchema.safeParse({ websiteUrl: "acme.io", businessName: "Acme", industry: "Other", country: "US", description: "We sell things to people online." });
    expect(ok.success && ok.data.websiteUrl).toBe("https://acme.io/");
    expect(investigationSchema.safeParse({ websiteUrl: "javascript:alert(1)", businessName: "A", industry: "", country: "", description: "short" }).success).toBe(false);
    expect(investigationSchema.safeParse({ websiteUrl: "acme.io", businessName: "<script>", industry: "Other", country: "US", description: "We sell things to people online." }).success).toBe(false);
  });
});
