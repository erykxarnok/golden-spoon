import { env } from "../env";
import { assertBudget, assertRunCeiling, recordCall } from "../cost";
import { GeminiError, generate, type GeminiUsage } from "./gemini";

// V1 measures one platform: Google Gemini through the Gemini API, without live web search.
// "simulated" exists for local development and automated tests only (see env.simulatedResearch).
export type Platform = "gemini" | "simulated";

export interface Citation {
  url: string;
  title?: string;
}

export interface AnswerResult {
  text: string;
  /** Sources written in the answer text. Gemini answers without web search, so these are not pages it read. */
  citations: Citation[];
  model: string;
  finishReason: string | null;
  usage: GeminiUsage;
  costUsd: number;
  raw: unknown;
}

export interface CompleteOptions {
  /** Recorded with the call's cost: profile, questions, competitors, insights. */
  purpose?: string;
  json?: boolean;
}

export interface Connector {
  platform: Platform;
  label: string;
  model: string;
  /** Asks the question exactly as a buyer would type it. */
  ask(prompt: string): Promise<AnswerResult>;
  /** Analysis completion (no buyer question). Returns the reply text. */
  complete(system: string, user: string, opts?: CompleteOptions): Promise<string>;
}

/** Who a call is made for: used for cost records and the per-run call ceiling. */
export interface CallContext {
  investigationId?: string;
  jobId?: string;
  /** Most Gemini calls this job may make in total (a safety stop, never reached in normal runs). */
  maxCalls?: number;
}

export const PLATFORM_LABELS: Record<string, string> = {
  gemini: "Gemini",
  simulated: "Simulated",
};

export const GEMINI_LABEL = "Gemini (Gemini API, no web search)";

// ---- Sources named in an answer ---------------------------------------------------------------
const TLDS =
  "com|org|net|io|co|ai|app|dev|uk|de|fr|es|it|nl|ca|au|in|us|eu|info|biz|me|tv|so|gg|xyz|tech|cloud|site|online|store|shop|agency|digital|marketing|software|tools|ch|se|no|dk|fi|pl|br|mx|jp|sg|nz|ie|be|at|pt|za|ae|hk|kr|cn|ru|tr|il|ar|cl|id|my|ph|vn|th|ng|ke";
const URL_RE = /https?:\/\/[^\s<>()[\]"'`]+/gi;
const DOMAIN_RE = new RegExp(`(?<![@\\w.-])((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:${TLDS}))(?![\\w-]|\\.[a-z0-9])`, "gi");

/**
 * Websites written in an answer: full links and bare domains ("g2.com"). These are sources the
 * model named, not pages it fetched, and the report labels them that way.
 */
export function sourcesNamedIn(text: string): Citation[] {
  const out = new Map<string, Citation>();
  for (const m of text.matchAll(URL_RE)) {
    const url = m[0].replace(/[.,;:!?)\]]+$/, "");
    try {
      const u = new URL(url);
      if (!out.has(u.toString())) out.set(u.toString(), { url: u.toString(), title: u.hostname.replace(/^www\./, "") });
    } catch {
      /* not a URL */
    }
  }
  const linked = new Set([...out.values()].map((c) => c.title));
  for (const m of text.replace(URL_RE, " ").matchAll(DOMAIN_RE)) {
    const domain = m[1].toLowerCase().replace(/^www\./, "");
    if (linked.has(domain) || out.has(`https://${domain}/`)) continue;
    out.set(`https://${domain}/`, { url: `https://${domain}/`, title: domain });
  }
  return [...out.values()].slice(0, 25);
}

// ---- Gemini ----------------------------------------------------------------------------------
async function tracked<T extends { usage: GeminiUsage; model: string }>(ctx: CallContext, purpose: string, run: () => Promise<T>): Promise<T & { costUsd: number }> {
  await assertBudget();
  if (ctx.jobId && ctx.maxCalls) await assertRunCeiling(ctx.jobId, ctx.maxCalls);
  const started = Date.now();
  try {
    const r = await run();
    const cost = await recordCall({ investigationId: ctx.investigationId, jobId: ctx.jobId, purpose, model: r.model, status: "ok", usage: r.usage, latencyMs: Date.now() - started });
    return { ...r, costUsd: cost };
  } catch (e) {
    const err = e instanceof GeminiError ? e : null;
    await recordCall({
      investigationId: ctx.investigationId,
      jobId: ctx.jobId,
      purpose,
      model: env.geminiModel,
      status: "error",
      httpStatus: err?.status,
      usage: err?.usage,
      latencyMs: Date.now() - started,
      error: e instanceof Error ? e.message : String(e),
    });
    throw e;
  }
}

export const geminiConnector = (ctx: CallContext = {}): Connector => ({
  platform: "gemini",
  label: GEMINI_LABEL,
  model: env.geminiModel,
  async ask(prompt) {
    // The question goes in as typed, with no system instruction, so the answer is Gemini's own.
    const r = await tracked(ctx, "answer", () => generate(prompt, { maxOutputTokens: 4096 }));
    return {
      text: r.text,
      citations: sourcesNamedIn(r.text),
      model: r.model,
      finishReason: r.finishReason,
      usage: r.usage,
      costUsd: r.costUsd,
      raw: { responseId: r.responseId, model: r.model, finishReason: r.finishReason, usage: r.usage, webSearch: false },
    };
  },
  async complete(system, user, opts = {}) {
    const r = await tracked(ctx, opts.purpose ?? "analysis", () => generate(user, { system, json: opts.json, maxOutputTokens: 4096 }));
    return r.text;
  },
});

// ---- Simulated (local development and tests only) ----------------------------------------------
// Deterministic synthetic answers so the whole pipeline can run without an API key. Every row it
// produces is stamped simulated=true and labelled in the UI and PDF. Disabled on Vercel production.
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
    const text = `SIMULATED ANSWER (synthetic test data).\n\nHere are some options:\n\n${lines.join("\n")}\n\nReview sites such as reviews.example.org compare them.`;
    return { text, citations: sourcesNamedIn(text), model: "simulated-v1", finishReason: "STOP", usage: { inputTokens: 0, outputTokens: 0 }, costUsd: 0, raw: { simulated: true } };
  },
  async complete() {
    throw new Error("The simulated connector does not provide analysis completions.");
  },
});

/** The platforms questions are asked on: Gemini, or the simulator in development. */
export function researchConnectors(ctx: CallContext = {}): Connector[] {
  if (env.simulatedResearch) return [simulatedConnector()];
  return env.geminiKey ? [geminiConnector(ctx)] : [];
}

/** The model used for analysis steps (profile, extra questions, competitor check, insights). Null = rules only. */
export function analysisConnector(ctx: CallContext = {}): Connector | null {
  if (env.simulatedResearch || !env.geminiKey) return null;
  return geminiConnector(ctx);
}

export function platformStatus(): { platform: Platform; label: string; model: string; configured: boolean }[] {
  return [
    { platform: "gemini", label: GEMINI_LABEL, model: [env.geminiModel, ...env.geminiFallbackModels].join(" → "), configured: Boolean(env.geminiKey) },
    { platform: "simulated", label: "Simulated (development only)", model: "simulated-v1", configured: env.simulatedResearch },
  ];
}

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
