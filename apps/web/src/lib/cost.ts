// Gemini API spend: estimates from reported token usage, recorded per call, enforced by hard caps.
// Estimates use list prices from the environment (defaults: Gemini 3.1 Flash-Lite). The invoice from
// Google is the source of truth; caps are set below what you are willing to spend.
import { q, q1 } from "./db";
import { env } from "./env";

export interface Usage {
  inputTokens: number;
  outputTokens: number;
}

// Unknown models (for example a fallback alias that resolves to a bigger model) are priced high on
// purpose, so the caps keep protecting the budget even when the estimate is wrong.
const UNKNOWN_MODEL_PRICE = { input: 2.0, output: 12.0 };

export function pricePerM(model: string): { input: number; output: number } {
  if (/flash-lite/i.test(model)) return { input: env.geminiInputUsdPerM, output: env.geminiOutputUsdPerM };
  return UNKNOWN_MODEL_PRICE;
}

export function costUsd(model: string, usage: Usage): number {
  const p = pricePerM(model);
  return Math.round(((usage.inputTokens * p.input + usage.outputTokens * p.output) / 1_000_000) * 1e6) / 1e6;
}

/** Assumed cost of the next call when checking caps (a long answer with some thinking). */
export function nextCallEstimate(): number {
  return costUsd(env.geminiModel, { inputTokens: 2_000, outputTokens: 2_500 });
}

/** A cap was reached. Jobs pause until `resumeAt` instead of failing. */
export class BudgetExceededError extends Error {
  constructor(
    public readonly scope: "daily" | "monthly",
    public readonly resumeAt: Date,
  ) {
    super(`The ${scope} Gemini API budget is reached. Work resumes automatically at ${resumeAt.toISOString()}.`);
    this.name = "BudgetExceededError";
  }
}

export function nextUtcDay(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 5));
}
export function nextUtcMonth(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 5));
}

export async function spend(): Promise<{ today: number; month: number; callsToday: number }> {
  const row = await q1<{ today: string; month: string; calls_today: string }>(
    `SELECT COALESCE(sum(cost_usd) FILTER (WHERE created_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0) AS today,
            COALESCE(sum(cost_usd), 0) AS month,
            count(*) FILTER (WHERE created_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') AS calls_today
       FROM api_calls WHERE created_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`,
  );
  return { today: Number(row?.today ?? 0), month: Number(row?.month ?? 0), callsToday: Number(row?.calls_today ?? 0) };
}

/** Throws BudgetExceededError when the next call could take spend over a hard cap. */
export async function assertBudget(): Promise<void> {
  const s = await spend();
  const next = nextCallEstimate();
  if (env.geminiMonthlyBudgetUsd > 0 && s.month + next > env.geminiMonthlyBudgetUsd) throw new BudgetExceededError("monthly", nextUtcMonth());
  if (env.geminiDailyBudgetUsd > 0 && s.today + next > env.geminiDailyBudgetUsd) throw new BudgetExceededError("daily", nextUtcDay());
}

/**
 * Whether a new free check may start. Free checks only use the first share of the daily cap, so
 * paid reports and re-checks still have room the same day.
 */
export async function freeCheckCapacity(): Promise<boolean> {
  const s = await spend();
  if (env.geminiMonthlyBudgetUsd > 0 && s.month + nextCallEstimate() * 6 > env.geminiMonthlyBudgetUsd) return false;
  if (env.geminiDailyBudgetUsd > 0 && s.today >= env.geminiDailyBudgetUsd * env.freeCheckBudgetShare) return false;
  return true;
}

/** Stops a runaway job: no single run may make more calls than its plan allows. */
export async function assertRunCeiling(jobId: string, maxCalls: number): Promise<void> {
  const row = await q1<{ n: string }>(`SELECT count(*) AS n FROM api_calls WHERE job_id = $1`, [jobId]);
  if (Number(row?.n ?? 0) >= maxCalls) throw new Error(`Safety stop: this run reached its limit of ${maxCalls} Gemini calls.`);
}

export async function recordCall(c: {
  investigationId?: string | null;
  jobId?: string | null;
  purpose: string;
  model: string;
  status: "ok" | "error";
  httpStatus?: number;
  usage?: Usage;
  latencyMs: number;
  error?: string;
}): Promise<number> {
  const usage = c.usage ?? { inputTokens: 0, outputTokens: 0 };
  const cost = costUsd(c.model, usage);
  await q(
    `INSERT INTO api_calls (investigation_id, job_id, purpose, model, status, http_status, input_tokens, output_tokens, cost_usd, latency_ms, error)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [c.investigationId ?? null, c.jobId ?? null, c.purpose, c.model, c.status, c.httpStatus ?? null, usage.inputTokens, usage.outputTokens, cost, c.latencyMs, c.error?.slice(0, 500) ?? null],
  );
  return cost;
}
