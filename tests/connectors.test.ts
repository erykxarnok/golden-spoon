import { afterEach, describe, expect, it, vi } from "vitest";
import { geminiConnector, openaiConnector, parseJsonLoose, perplexityConnector } from "@/lib/research/connectors";
import { extractCandidateNames } from "@/lib/analysis/mentions";
import { fetchPage } from "@/lib/research/fetch-site";

// Response shapes follow each provider's public API reference. These tests pin request format and parsing;
// they do not prove the live APIs accept the configured model names (that needs real keys).
function mockFetch(body: unknown, status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }));
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

describe("OpenAI Responses + web_search", () => {
  it("sends the web_search tool and parses text and url_citation annotations", async () => {
    const calls = mockFetch({
      output: [
        { type: "web_search_call", id: "ws_1", status: "completed" },
        { type: "message", content: [{ type: "output_text", text: "Try HubSpot.", annotations: [{ type: "url_citation", url: "https://g2.com/a", title: "G2" }, { type: "url_citation", url: "https://g2.com/a" }] }] },
      ],
    });
    const r = await openaiConnector().ask("best crm?");
    expect(calls[0].url).toBe("https://api.openai.com/v1/responses");
    const sent = JSON.parse(String(calls[0].init.body));
    expect(sent.tools).toEqual([{ type: "web_search" }]);
    expect(r.text).toBe("Try HubSpot.");
    expect(r.citations).toEqual([{ url: "https://g2.com/a", title: "G2" }]);
  });
  it("does not retry 4xx errors", async () => {
    const calls = mockFetch({ error: { message: "bad model" } }, 400);
    await expect(openaiConnector().ask("x")).rejects.toThrow(/HTTP 400/);
    expect(calls).toHaveLength(1);
  });
});

describe("Gemini + google_search grounding", () => {
  it("sends the google_search tool and parses grounding chunks", async () => {
    const calls = mockFetch({
      candidates: [{ content: { parts: [{ text: "Pipedrive " }, { text: "is good." }] }, groundingMetadata: { groundingChunks: [{ web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/x", title: "capterra.com" } }] } }],
    });
    const r = await geminiConnector().ask("best crm?");
    expect(calls[0].url).toMatch(/generativelanguage\.googleapis\.com\/v1beta\/models\/.+:generateContent$/);
    expect(JSON.parse(String(calls[0].init.body)).tools).toEqual([{ google_search: {} }]);
    expect((calls[0].init.headers as Record<string, string>)["x-goog-api-key"]).toBeDefined();
    expect(r.text).toBe("Pipedrive is good.");
    expect(r.citations[0].title).toBe("capterra.com");
  });
});

describe("Perplexity Sonar", () => {
  it("parses search_results and citations without duplicates", async () => {
    mockFetch({ choices: [{ message: { content: "Zoho CRM [1]" } }], citations: ["https://a.com/1", "https://b.com"], search_results: [{ url: "https://a.com/1", title: "A" }] });
    const r = await perplexityConnector().ask("best crm?");
    expect(r.text).toBe("Zoho CRM [1]");
    expect(r.citations).toEqual([{ url: "https://a.com/1", title: "A" }, { url: "https://b.com" }]);
  });
});

describe("parsing helpers", () => {
  it("parses JSON inside code fences and trailing prose", () => {
    expect(parseJsonLoose('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseJsonLoose('Sure! {"a":[1,2]} hope this helps')).toEqual({ a: [1, 2] });
    expect(parseJsonLoose("no json")).toBeNull();
  });
  it("does not treat headings and labels as competitor names", () => {
    const t = "**Affordable plans**\n- **Ease of use:** good\n- Consider your budget\n1. **Google Analytics** — free\n**Pros:** fast\n- Zoho CRM: cheap";
    expect(extractCandidateNames(t)).toEqual(["Google Analytics", "Zoho CRM"]);
  });
});

describe("SSRF protection", () => {
  it("blocks IP-literal private hosts that skip DNS lookup", async () => {
    for (const u of ["http://127.0.0.1/", "http://[::1]/", "http://2130706433/", "http://169.254.169.254/latest/meta-data/", "http://localhost/"]) {
      await expect(fetchPage(u)).rejects.toThrow(/Blocked/);
    }
  });
});

describe("question counts vs pricing promises", () => {
  it("Spot (15) is met by templates alone, brand question always included", async () => {
    const { buildQuestions, rulesProfile } = await import("@/lib/research/questions");
    const qs = buildQuestions({ businessName: "Acme", country: "US", profile: rulesProfile("Other", "x".repeat(30)), competitors: [], limit: 15 });
    expect(qs).toHaveLength(15);
    expect(qs.some((q) => q.intent === "brand")).toBe(true);
  });
  it("accepts a large AI top-up batch (Growth needs ~45) and drops only invalid items", async () => {
    const { aiExtraQuestions, rulesProfile, buildQuestions } = await import("@/lib/research/questions");
    const items = Array.from({ length: 50 }, (_, i) => ({ text: `Which provider is best for use case number ${i}?`, intent: "best_for" }));
    items.push({ text: "bad", intent: "best_for" });
    const llm = { complete: async () => JSON.stringify(items) } as unknown as Parameters<typeof aiExtraQuestions>[0];
    const extra = await aiExtraQuestions(llm, { businessName: "Acme", country: "US", profile: rulesProfile("Other", "x".repeat(30)), count: 50 });
    expect(extra).toHaveLength(50);
    const all = buildQuestions({ businessName: "Acme", country: "US", profile: rulesProfile("Other", "x".repeat(30)), competitors: [], limit: 60, extra });
    expect(all).toHaveLength(60);
  });
});
