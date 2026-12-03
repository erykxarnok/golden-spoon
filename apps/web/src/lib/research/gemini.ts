// Minimal client for the Gemini API generateContent endpoint (REST, v1beta).
// Reference: https://ai.google.dev/api/generate-content
//
// V1 asks questions WITHOUT the Google Search tool. Google's Gemini API Additional Terms restrict
// caching and analysing "Grounded Results", and this product stores and analyses every answer as
// evidence. See docs/architecture/0008-gemini-only-v1.md before adding grounding.
import { env } from "../env";

export interface GeminiUsage {
  inputTokens: number;
  /** Visible answer tokens plus thinking tokens: both are billed at the output rate. */
  outputTokens: number;
}

export interface GeminiResult {
  text: string;
  /** The model version Google reports for this response (falls back to the requested model id). */
  model: string;
  finishReason: string | null;
  usage: GeminiUsage;
  responseId: string | null;
}

export interface GenerateOptions {
  system?: string;
  /** Ask for a JSON reply (analysis steps). Parsed and validated by the caller. */
  json?: boolean;
  maxOutputTokens?: number;
}

/** What went wrong, in a form the job runner can act on. */
export type GeminiErrorCode =
  | "network" // timeout or connection failure
  | "rate_limited" // 429: per-minute or daily quota
  | "server" // 5xx
  | "model_unavailable" // 404 for every configured model
  | "auth" // invalid key, API not enabled, permission denied
  | "blocked" // the prompt or answer was blocked by Google's safety filters
  | "bad_request" // other 4xx
  | "empty"; // a 200 response without any answer text

export class GeminiError extends Error {
  /** Tokens Google reported for a request that still failed (a blocked answer is billed). */
  usage?: GeminiUsage;
  constructor(
    message: string,
    public readonly code: GeminiErrorCode,
    public readonly status = 0,
    public readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "GeminiError";
  }
  /** Worth trying again later (the job queue retries with backoff). */
  get retryable(): boolean {
    return this.code === "network" || this.code === "rate_limited" || this.code === "server" || this.code === "empty";
  }
}

const API = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS ?? 45_000);
const ATTEMPTS = 3;
const MAX_RETRY_WAIT_MS = 20_000;

type GeminiPart = { text?: string; thought?: boolean };
type GeminiResponse = {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  modelVersion?: string;
  responseId?: string;
};
type GeminiErrorBody = { error?: { code?: number; message?: string; status?: string; details?: { "@type"?: string; retryDelay?: string; reason?: string }[] } };

const BLOCKING_FINISH = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION", "IMAGE_SAFETY"]);

/** Turns a 200 response into a result, or a GeminiError when it carries no usable answer. */
export function parseResponse(data: GeminiResponse, requestedModel: string): GeminiResult {
  const usage: GeminiUsage = {
    inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: (data.usageMetadata?.candidatesTokenCount ?? 0) + (data.usageMetadata?.thoughtsTokenCount ?? 0),
  };
  const fail = (message: string, code: GeminiErrorCode) => Object.assign(new GeminiError(message, code, 200), { usage });
  if (data.promptFeedback?.blockReason) throw fail(`Gemini blocked the question (${data.promptFeedback.blockReason}).`, "blocked");
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  const finishReason = cand?.finishReason ?? null;
  if (!text) {
    if (finishReason && BLOCKING_FINISH.has(finishReason)) throw fail(`Gemini returned no answer (${finishReason}).`, "blocked");
    throw fail(`Gemini returned an empty answer${finishReason ? ` (${finishReason})` : ""}.`, "empty");
  }
  return { text, model: data.modelVersion || requestedModel, finishReason, usage, responseId: data.responseId ?? null };
}

/** Maps an HTTP error response to a GeminiError (message never includes the API key). */
export function errorFromResponse(status: number, body: string): GeminiError {
  let parsed: GeminiErrorBody = {};
  try {
    parsed = JSON.parse(body) as GeminiErrorBody;
  } catch {
    /* not JSON */
  }
  const msg = (parsed.error?.message ?? body).replace(/\s+/g, " ").slice(0, 300);
  const details = parsed.error?.details ?? [];
  if (status === 429) {
    const delay = details.find((d) => d["@type"]?.endsWith("RetryInfo"))?.retryDelay;
    const seconds = delay ? Number.parseFloat(delay) : NaN;
    return new GeminiError(`Gemini rate limit or quota reached: ${msg}`, "rate_limited", status, Number.isFinite(seconds) ? seconds * 1000 : undefined);
  }
  if (status >= 500) return new GeminiError(`Gemini server error (HTTP ${status}): ${msg}`, "server", status);
  if (status === 404) return new GeminiError(`Gemini model not available: ${msg}`, "model_unavailable", status);
  const keyProblem = details.some((d) => /API_KEY|SERVICE_DISABLED|ACCESS_TOKEN/i.test(d.reason ?? "")) || /api key/i.test(msg);
  if (status === 401 || status === 403 || keyProblem) return new GeminiError(`Gemini API key or project problem (HTTP ${status}): ${msg}`, "auth", status);
  return new GeminiError(`Gemini rejected the request (HTTP ${status}): ${msg}`, "bad_request", status);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Models that answered 404 for this key are skipped for a while instead of being asked every time.
const unavailable = new Map<string, number>();
const UNAVAILABLE_FOR_MS = 10 * 60_000;

export function modelChain(): string[] {
  return [...new Set([env.geminiModel, ...env.geminiFallbackModels].filter(Boolean))];
}

function requestBody(prompt: string, opts: GenerateOptions, withThinking: boolean) {
  const generationConfig: Record<string, unknown> = { maxOutputTokens: opts.maxOutputTokens ?? 4096 };
  if (withThinking && env.geminiThinkingLevel) generationConfig.thinkingConfig = { thinkingLevel: env.geminiThinkingLevel };
  if (opts.json) generationConfig.responseMimeType = "application/json";
  return {
    ...(opts.system ? { systemInstruction: { parts: [{ text: opts.system }] } } : {}),
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig,
  };
}

/** One HTTP call, no retries. */
async function callOnce(model: string, body: unknown): Promise<GeminiResult> {
  let res: Response;
  try {
    res = await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.geminiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const reason = e instanceof Error && e.name === "TimeoutError" ? `timed out after ${Math.round(TIMEOUT_MS / 1000)}s` : e instanceof Error ? e.message : String(e);
    throw new GeminiError(`Could not reach the Gemini API: ${reason}`, "network");
  }
  const text = await res.text();
  if (!res.ok) throw errorFromResponse(res.status, text);
  let data: GeminiResponse;
  try {
    data = JSON.parse(text) as GeminiResponse;
  } catch {
    throw new GeminiError("Gemini returned a response that is not JSON.", "server", res.status);
  }
  return parseResponse(data, model);
}

/**
 * Generates a reply with the preferred model, falling back to the next configured model only when
 * a model is not available to this key. Retries transient errors (429, 5xx, network) with backoff.
 */
export async function generate(prompt: string, opts: GenerateOptions = {}): Promise<GeminiResult> {
  if (!env.geminiKey) throw new GeminiError("GEMINI_API_KEY is not set.", "auth");
  const now = Date.now();
  const models = modelChain().filter((m) => (unavailable.get(m) ?? 0) < now);
  if (models.length === 0) throw new GeminiError(`None of the configured Gemini models is available: ${modelChain().join(", ")}.`, "model_unavailable", 404);
  let last: GeminiError | null = null;
  for (const model of models) {
    let withThinking = true;
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      try {
        return await callOnce(model, requestBody(prompt, opts, withThinking));
      } catch (e) {
        const err = e instanceof GeminiError ? e : new GeminiError(String(e), "network");
        last = err;
        // Some models reject a thinking level they do not support: ask again with the model default.
        if (err.code === "bad_request" && withThinking && /thinking/i.test(err.message)) {
          withThinking = false;
          attempt--;
          continue;
        }
        if (err.code === "model_unavailable") {
          unavailable.set(model, Date.now() + UNAVAILABLE_FOR_MS);
          break; // next model
        }
        if (!err.retryable || attempt === ATTEMPTS) throw err;
        await sleep(Math.min(err.retryAfterMs ?? 1500 * 2 ** (attempt - 1), MAX_RETRY_WAIT_MS));
      }
    }
  }
  throw last ?? new GeminiError("No Gemini model answered.", "model_unavailable", 404);
}

/** Lists the models this key can call (admin diagnostics). */
export async function listModels(): Promise<string[]> {
  if (!env.geminiKey) return [];
  const res = await fetch(`${API}/models?pageSize=200`, { headers: { "x-goog-api-key": env.geminiKey }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw errorFromResponse(res.status, await res.text());
  const data = (await res.json()) as { models?: { name?: string; supportedGenerationMethods?: string[] }[] };
  return (data.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent")).map((m) => (m.name ?? "").replace(/^models\//, ""));
}

/** For tests: forget which models were unavailable. */
export function resetModelAvailability(): void {
  unavailable.clear();
}
