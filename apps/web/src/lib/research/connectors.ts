import Anthropic from "@anthropic-ai/sdk";
import { env } from "../env";

export type Platform = "openai" | "claude" | "gemini" | "perplexity" | "simulated";

export interface Citation {
  url: string;
  title?: string;
}

export interface AnswerResult {
  text: string;
  citations: Citation[];
  model: string;
  raw: unknown;
}

export interface Connector {
  platform: Platform;
  label: string;
  model: string;
  /** Ask the question the way a buyer would, with the platform's own web search/grounding. */
  ask(prompt: string): Promise<AnswerResult>;
  /** Plain completion without web search, used by the analysis engine. Returns raw text. */
  complete(system: string, user: string): Promise<string>;
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// 2 attempts × 75s + backoff, started before the 110s chunk deadline, stays under the 300s function limit.
const TIMEOUT_MS = 75_000;

async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      const textBody = await res.text();
      if (res.ok) return JSON.parse(textBody);
      lastErr = new ApiError(`HTTP ${res.status}: ${textBody.slice(0, 300)}`, res.status);
      if (res.status !== 429 && res.status < 500) throw lastErr; // not retryable
    } catch (e) {
      if (e instanceof ApiError && e.status !== 429 && e.status < 500) throw e;
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

function dedupeCitations(list: Citation[]): Citation[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    if (!c.url || !/^https?:\/\//.test(c.url) || seen.has(c.url)) return false;
    seen.add(c.url);
    return true;
  });
}

// ---- OpenAI Responses API with the web_search tool -------------------------------------------
type OpenAIOutput = {
  output?: { type: string; content?: { type: string; text?: string; annotations?: { type: string; url?: string; title?: string }[] }[] }[];
};
function openaiText(data: OpenAIOutput): { text: string; citations: Citation[] } {
  let text = "";
  const citations: Citation[] = [];
  for (const item of data.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type !== "output_text") continue;
      text += c.text ?? "";
      for (const a of c.annotations ?? []) if (a.type === "url_citation" && a.url) citations.push({ url: a.url, title: a.title });
    }
  }
  return { text, citations: dedupeCitations(citations) };
}

export const openaiConnector = (): Connector => ({
  platform: "openai",
  label: "OpenAI (web search)",
  model: env.openaiModel,
  async ask(prompt) {
    const raw = (await postJson(
      "https://api.openai.com/v1/responses",
      { Authorization: `Bearer ${env.openaiKey}` },
      { model: env.openaiModel, tools: [{ type: "web_search" }], input: prompt },
    )) as OpenAIOutput;
    return { ...openaiText(raw), model: env.openaiModel, raw };
  },
  async complete(system, user) {
    const raw = (await postJson(
      "https://api.openai.com/v1/responses",
      { Authorization: `Bearer ${env.openaiKey}` },
      { model: env.openaiModel, instructions: system, input: user },
    )) as OpenAIOutput;
    return openaiText(raw).text;
  },
});

// ---- Google Gemini with Google Search grounding ----------------------------------------------
type GeminiOutput = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  }[];
};
function geminiText(data: GeminiOutput): { text: string; citations: Citation[] } {
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  // Gemini returns redirect URLs (vertexaisearch...) with the source domain as title. Stored as returned.
  const citations = (cand?.groundingMetadata?.groundingChunks ?? [])
    .map((g) => ({ url: g.web?.uri ?? "", title: g.web?.title }))
    .filter((c) => c.url);
  return { text, citations: dedupeCitations(citations) };
}

const geminiUrl = () => `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent`;

export const geminiConnector = (): Connector => ({
  platform: "gemini",
  label: "Google Gemini (Search grounding)",
  model: env.geminiModel,
  async ask(prompt) {
    const raw = (await postJson(geminiUrl(), { "x-goog-api-key": env.geminiKey }, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
    })) as GeminiOutput;
    return { ...geminiText(raw), model: env.geminiModel, raw };
  },
  async complete(system, user) {
    const raw = (await postJson(geminiUrl(), { "x-goog-api-key": env.geminiKey }, {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
    })) as GeminiOutput;
    return geminiText(raw).text;
  },
});

// ---- Perplexity Sonar ------------------------------------------------------------------------
type PerplexityOutput = {
  choices?: { message?: { content?: string } }[];
  citations?: string[];
  search_results?: { url?: string; title?: string }[];
};
function perplexityText(data: PerplexityOutput): { text: string; citations: Citation[] } {
  const text = data.choices?.[0]?.message?.content ?? "";
  const fromResults = (data.search_results ?? []).map((r) => ({ url: r.url ?? "", title: r.title }));
  const fromCitations = (data.citations ?? []).map((url) => ({ url }));
  return { text, citations: dedupeCitations([...fromResults, ...fromCitations]) };
}

export const perplexityConnector = (): Connector => ({
  platform: "perplexity",
  label: "Perplexity (Sonar)",
  model: env.perplexityModel,
  async ask(prompt) {
    const raw = (await postJson("https://api.perplexity.ai/chat/completions", { Authorization: `Bearer ${env.perplexityKey}` }, {
      model: env.perplexityModel,
      messages: [{ role: "user", content: prompt }],
    })) as PerplexityOutput;
    return { ...perplexityText(raw), model: env.perplexityModel, raw };
  },
  async complete(system, user) {
    const raw = (await postJson("https://api.perplexity.ai/chat/completions", { Authorization: `Bearer ${env.perplexityKey}` }, {
      model: env.perplexityModel,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    })) as PerplexityOutput;
    return perplexityText(raw).text;
  },
});

// ---- Simulated (local development only) ------------------------------------------------------
// Deterministic synthetic answers so the whole pipeline can be exercised without API keys.
// Every row produced from it is stamped simulated=true and labelled in the UI and PDF.
export const simulatedConnector = (): Connector => ({
  platform: "simulated",
  label: "Simulated platform (synthetic data)",
  model: "simulated-v1",
  async ask(prompt) {
    // Optional artificial latency for testing time-boxed (serverless) job chunks.
    const delay = Number(process.env.SIMULATED_LATENCY_MS ?? 0);
    if (delay > 0) await new Promise((r) => setTimeout(r, delay));
    const seed = [...prompt].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const names = ["Northwind Labs", "Contoso Cloud", "Fabrikam Suite", "Tailspin Digital", "Litware Pro"];
    const pick = names.filter((_, i) => (seed >> i) & 1).slice(0, 3);
    if (pick.length === 0) pick.push(names[seed % names.length]);
    const lines = pick.map((n, i) => `${i + 1}. **${n}** — ${i === 0 ? "widely recommended, although some users find it expensive" : "a solid option with good reviews"}.`);
    return {
      text: `SIMULATED ANSWER (synthetic test data).\n\nHere are some options:\n\n${lines.join("\n")}`,
      citations: pick.map((n) => ({ url: `https://reviews.example.org/${n.toLowerCase().replace(/\s+/g, "-")}`, title: `${n} review (synthetic)` })),
      model: "simulated-v1",
      raw: { simulated: true },
    };
  },
  async complete() {
    throw new Error("The simulated connector does not provide analysis completions.");
  },
});

// ---- Anthropic Claude with the server-side web search tool -------------------------------------
// Uses the official SDK. Server-side refusal fallbacks are enabled ("default" routing), so a
// policy decline is retried on a fallback model inside the same call. Timeout and retries are
// sized to fit the serverless chunk budget (see runner.ts).
function claudeClient() {
  return new Anthropic({ apiKey: env.anthropicKey, timeout: 75_000, maxRetries: 1 });
}

function claudeText(content: Anthropic.Beta.BetaContentBlock[]): { text: string; citations: Citation[] } {
  let text = "";
  const citations: Citation[] = [];
  for (const block of content) {
    if (block.type === "text") {
      text += block.text;
      for (const c of block.citations ?? []) {
        if (c.type === "web_search_result_location") citations.push({ url: c.url, title: c.title ?? undefined });
      }
    } else if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
      // Search errors arrive as an object, results as a list: only lists are sources.
      for (const r of block.content) if (r.type === "web_search_result") citations.push({ url: r.url, title: r.title });
    }
  }
  return { text, citations: dedupeCitations(citations) };
}

async function claudeCall(params: { system?: string; prompt: string; webSearch: boolean }): Promise<{ text: string; citations: Citation[]; raw: unknown }> {
  const client = claudeClient();
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: params.prompt }];
  const content: Anthropic.Beta.BetaContentBlock[] = [];
  let last: Anthropic.Beta.BetaMessage | null = null;
  // A long server-tool turn can pause; send it back so the server continues (max 3 resumes).
  for (let i = 0; i < 4; i++) {
    last = await client.beta.messages.create({
      model: env.claudeModel,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      ...(params.system ? { system: params.system } : {}),
      ...(params.webSearch ? { tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 5 }] } : {}),
      messages,
    });
    content.push(...last.content);
    if (last.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: last.content });
  }
  if (last?.stop_reason === "refusal") throw new Error("Claude declined to answer this question (refusal).");
  return { ...claudeText(content), raw: { id: last?.id, model: last?.model, stop_reason: last?.stop_reason, usage: last?.usage } };
}

export const claudeConnector = (): Connector => ({
  platform: "claude",
  label: "Anthropic Claude (web search)",
  model: env.claudeModel,
  async ask(prompt) {
    const r = await claudeCall({ prompt, webSearch: true });
    return { text: r.text, citations: r.citations, model: env.claudeModel, raw: r.raw };
  },
  async complete(system, user) {
    return (await claudeCall({ system, prompt: user, webSearch: false })).text;
  },
});

/** Research platforms that are configured. Simulated replaces them all when SIMULATED_RESEARCH=true. */
export function researchConnectors(): Connector[] {
  if (env.simulatedResearch) return [simulatedConnector()];
  const list: Connector[] = [];
  if (env.openaiKey) list.push(openaiConnector());
  if (env.anthropicKey) list.push(claudeConnector());
  if (env.geminiKey) list.push(geminiConnector());
  if (env.perplexityKey) list.push(perplexityConnector());
  return list;
}

/** The connector used for AI interpretation steps (first configured). Null = deterministic analysis only. */
export function analysisConnector(): Connector | null {
  if (env.simulatedResearch) return null;
  if (env.openaiKey) return openaiConnector();
  if (env.anthropicKey) return claudeConnector();
  if (env.geminiKey) return geminiConnector();
  if (env.perplexityKey) return perplexityConnector();
  return null;
}

export function platformStatus(): { platform: Platform; label: string; model: string; configured: boolean }[] {
  return [
    { platform: "openai", label: "OpenAI (web search)", model: env.openaiModel, configured: Boolean(env.openaiKey) },
    { platform: "claude", label: "Anthropic Claude (web search)", model: env.claudeModel, configured: Boolean(env.anthropicKey) },
    { platform: "gemini", label: "Google Gemini (Search grounding)", model: env.geminiModel, configured: Boolean(env.geminiKey) },
    { platform: "perplexity", label: "Perplexity (Sonar)", model: env.perplexityModel, configured: Boolean(env.perplexityKey) },
    { platform: "simulated", label: "Simulated (dev only)", model: "simulated-v1", configured: env.simulatedResearch },
  ];
}

export const PLATFORM_LABELS: Record<string, string> = {
  openai: "OpenAI",
  claude: "Claude",
  gemini: "Gemini",
  perplexity: "Perplexity",
  simulated: "Simulated",
};

/** Parses the first JSON object/array in an LLM reply. Returns null when absent or invalid. */
export function parseJsonLoose(text: string): unknown {
  const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (m ? m[1] : text).trim();
  const start = candidate.search(/[[{]/);
  if (start < 0) return null;
  try {
    return JSON.parse(candidate.slice(start));
  } catch {
    const endObj = candidate.lastIndexOf("}");
    const endArr = candidate.lastIndexOf("]");
    try {
      return JSON.parse(candidate.slice(start, Math.max(endObj, endArr) + 1));
    } catch {
      return null;
    }
  }
}
