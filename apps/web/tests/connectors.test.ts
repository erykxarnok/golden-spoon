import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The cost ledger lives in the database; here it is replaced by an in-memory list so the Gemini
// client can be tested without one. Budget enforcement against the database is in budget.test.ts.
const ledger = vi.hoisted(() => [] as { purpose: string; model: string; status: string; usage?: { inputTokens: number; outputTokens: number }; error?: string }[]);
vi.mock("@/lib/cost", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/cost")>();
  return {
    ...real,
    assertBudget: async () => {},
    assertRunCeiling: async () => {},
    recordCall: async (c: (typeof ledger)[number]) => {
      ledger.push(c);
      return real.costUsd(c.model, c.usage ?? { inputTokens: 0, outputTokens: 0 });
    },
  };
});

import { env } from "@/lib/env";
import { costUsd } from "@/lib/cost";
import { geminiConnector, parseJsonLoose, sourcesNamedIn } from "@/lib/research/connectors";
import { GeminiError, errorFromResponse, generate, resetModelAvailability } from "@/lib/research/gemini";
import { extractCandidateNames } from "@/lib/analysis/mentions";
import { fetchPage } from "@/lib/research/fetch-site";

// Response shapes follow the Gemini API reference (generateContent). These tests pin the request
// format, parsing, retries and fallbacks. They do NOT prove the live API accepts the model names:
// that needs a real key (see the README, "Verify the Gemini key").
const KEY = "test-key-not-real";
const ok = (text: string, extra: Record<string, unknown> = {}) => ({
  candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "STOP" }],
  usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 40, thoughtsTokenCount: 8 },
  modelVersion: "gemini-3.1-flash-lite",
  responseId: "resp-1",
  ...extra,
});

function mockFetch(...replies: { status?: number; body: unknown }[]) {
  const calls: { url: string; init: RequestInit; body: Record<string, any> }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url: String(url), init, body: JSON.parse(String(init.body)) });
      const r = replies[Math.min(calls.length - 1, replies.length - 1)];
      return new Response(JSON.stringify(r.body), { status: r.status ?? 200 });
    }),
  );
  return calls;
}

beforeEach(() => {
  Object.assign(env, { geminiKey: KEY, geminiModel: "gemini-3.1-flash-lite", geminiFallbackModels: ["gemini-flash-lite-latest"], geminiThinkingLevel: "minimal" });
  resetModelAvailability();
  ledger.length = 0;
});
afterEach(() => vi.unstubAllGlobals());

describe("Gemini connector: buyer questions", () => {
  it("sends the question as typed, without web search, and parses text, usage and named sources", async () => {
    const calls = mockFetch({
      body: ok("", {
        candidates: [
          {
            content: { parts: [{ text: "thinking...", thought: true }, { text: "Try Pipedrive or HubSpot. " }, { text: "See g2.com and https://www.capterra.com/crm/." }] },
            finishReason: "STOP",
          },
        ],
      }),
    });
    const r = await geminiConnector().ask("best crm?");

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent");
    expect(calls[0].url).not.toContain(KEY); // key goes in a header, never the URL
    expect((calls[0].init.headers as Record<string, string>)["x-goog-api-key"]).toBe(KEY);
    expect(calls[0].body.tools).toBeUndefined(); // no google_search grounding in V1
    expect(calls[0].body.systemInstruction).toBeUndefined(); // the answer is Gemini's own
    expect(calls[0].body.contents).toEqual([{ role: "user", parts: [{ text: "best crm?" }] }]);
    expect(calls[0].body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "minimal" });

    expect(r.text).toBe("Try Pipedrive or HubSpot. See g2.com and https://www.capterra.com/crm/."); // thought parts skipped
    expect(r.citations).toEqual([
      { url: "https://www.capterra.com/crm/", title: "capterra.com" },
      { url: "https://g2.com/", title: "g2.com" },
    ]);
    expect(r.model).toBe("gemini-3.1-flash-lite");
    expect(r.finishReason).toBe("STOP");
    expect(r.usage).toEqual({ inputTokens: 12, outputTokens: 48 }); // thinking tokens billed as output
    expect(r.costUsd).toBe(costUsd("gemini-3.1-flash-lite", { inputTokens: 12, outputTokens: 48 }));
    expect(r.raw).toMatchObject({ responseId: "resp-1", webSearch: false });
    expect(ledger).toEqual([expect.objectContaining({ purpose: "answer", status: "ok", model: "gemini-3.1-flash-lite" })]);
  });

  it("analysis calls send a system instruction and ask for JSON", async () => {
    const calls = mockFetch({ body: ok('{"category":"crm"}') });
    const out = await geminiConnector().complete("You classify businesses.", "Business: Acme", { purpose: "profile", json: true });
    expect(out).toBe('{"category":"crm"}');
    expect(calls[0].body.systemInstruction).toEqual({ parts: [{ text: "You classify businesses." }] });
    expect(calls[0].body.generationConfig.responseMimeType).toBe("application/json");
    expect(ledger[0]).toMatchObject({ purpose: "profile", status: "ok" });
  });
});

describe("Gemini client: errors, retries and fallback", () => {
  it("refuses to call without a key", async () => {
    Object.assign(env, { geminiKey: "" });
    const calls = mockFetch({ body: ok("x") });
    await expect(generate("x")).rejects.toMatchObject({ code: "auth" });
    expect(calls).toHaveLength(0);
  });

  it("a blocked question is an error (not an empty answer), not retried, and its tokens are recorded", async () => {
    const calls = mockFetch({ body: { promptFeedback: { blockReason: "SAFETY" }, usageMetadata: { promptTokenCount: 9 } } });
    await expect(geminiConnector().ask("x")).rejects.toMatchObject({ code: "blocked" });
    expect(calls).toHaveLength(1);
    expect(ledger[0]).toMatchObject({ status: "error", usage: { inputTokens: 9, outputTokens: 0 } });
  });

  it("retries 429 after Google's RetryInfo delay", async () => {
    const calls = mockFetch(
      { status: 429, body: { error: { code: 429, message: "Resource exhausted", status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "0.01s" }] } } },
      { body: ok("Second time lucky.") },
    );
    const r = await generate("x");
    expect(r.text).toBe("Second time lucky.");
    expect(calls).toHaveLength(2);
  });

  it("falls back to the next model when the preferred one is not available, and remembers it", async () => {
    const calls = mockFetch({ status: 404, body: { error: { code: 404, message: "models/gemini-3.1-flash-lite is not found", status: "NOT_FOUND" } } }, { body: ok("From the fallback.", { modelVersion: "gemini-flash-lite-latest" }) });
    const r = await generate("x");
    expect(r.text).toBe("From the fallback.");
    expect(r.model).toBe("gemini-flash-lite-latest");
    expect(calls.map((c) => c.url.match(/models\/(.+):/)?.[1])).toEqual(["gemini-3.1-flash-lite", "gemini-flash-lite-latest"]);
    await generate("again");
    expect(calls[2].url).toContain("gemini-flash-lite-latest"); // the unavailable model is skipped for a while
  });

  it("asks again without a thinking level when a model rejects it", async () => {
    const calls = mockFetch({ status: 400, body: { error: { code: 400, message: "Thinking level is not supported for this model.", status: "INVALID_ARGUMENT" } } }, { body: ok("Fine.") });
    expect((await generate("x")).text).toBe("Fine.");
    expect(calls[0].body.generationConfig.thinkingConfig).toBeDefined();
    expect(calls[1].body.generationConfig.thinkingConfig).toBeUndefined();
  });

  it("does not retry a bad key, and never echoes the key", async () => {
    const calls = mockFetch({ status: 400, body: { error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT", details: [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason: "API_KEY_INVALID" }] } } });
    const err = await generate("x").catch((e) => e);
    expect(err).toBeInstanceOf(GeminiError);
    expect(err.code).toBe("auth");
    expect(err.retryable).toBe(false);
    expect(err.message).not.toContain(KEY);
    expect(calls).toHaveLength(1);
  });

  it("maps HTTP errors to codes the job runner acts on", () => {
    expect(errorFromResponse(429, "{}").code).toBe("rate_limited");
    expect(errorFromResponse(503, "overloaded").code).toBe("server");
    expect(errorFromResponse(404, "{}").code).toBe("model_unavailable");
    expect(errorFromResponse(403, '{"error":{"message":"Permission denied"}}').code).toBe("auth");
    expect(errorFromResponse(400, '{"error":{"message":"Invalid JSON payload"}}').code).toBe("bad_request");
    expect(errorFromResponse(429, '{"error":{"details":[{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"17s"}]}}').retryAfterMs).toBe(17_000);
  });
});

describe("sources named in an answer", () => {
  it("finds links and bare domains, and ignores e-mail addresses and file names", () => {
    const s = sourcesNamedIn("Compare on G2 (https://www.g2.com/categories/crm), capterra.com or reddit.com/r/sales. Email sales@acme.com. Built with Node.js, see readme.md.");
    expect(s.map((c) => c.url)).toEqual(["https://www.g2.com/categories/crm", "https://capterra.com/", "https://reddit.com/"]);
  });
});

describe("cost estimates", () => {
  it("uses Flash-Lite list prices and prices unknown models high on purpose", () => {
    expect(costUsd("gemini-3.1-flash-lite", { inputTokens: 1_000_000, outputTokens: 1_000_000 })).toBe(1.75);
    expect(costUsd("some-bigger-model", { inputTokens: 1_000_000, outputTokens: 0 })).toBe(2);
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
  it("a budget stop is not swallowed by the analysis fallbacks", async () => {
    const { aiExtraQuestions, rulesProfile } = await import("@/lib/research/questions");
    const { BudgetExceededError } = await import("@/lib/cost");
    const llm = { complete: async () => { throw new BudgetExceededError("daily", new Date()); } } as unknown as Parameters<typeof aiExtraQuestions>[0];
    await expect(aiExtraQuestions(llm, { businessName: "Acme", country: "US", profile: rulesProfile("Other", "x".repeat(30)), count: 5 })).rejects.toBeInstanceOf(BudgetExceededError);
  });
});
