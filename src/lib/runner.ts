import { claimJob, hasRunnableJobs } from "./jobs";
import { logError } from "./log";
import { runJob } from "./pipeline";

/**
 * Serverless job processing (Vercel and similar). There is no long-running worker, so work is
 * done in time-boxed chunks inside requests, after the response is sent (Next.js `after()`).
 * Each chunk stops starting new steps at the deadline; progress is stored and the next chunk resumes.
 *
 * Triggers: investigation creation, the customer's status polling, the payment webhook, re-checks,
 * admin actions, the cron endpoint, and a self-chained call to /api/jobs/run while work remains.
 */

/** Must stay below the routes' `maxDuration` (300s) with room for in-flight API calls to finish. */
export const CHUNK_BUDGET_MS = Number(process.env.JOB_CHUNK_BUDGET_MS ?? 110_000);

/** Serverless hosts (Vercel) can't keep a worker alive, so they always process jobs inside requests. */
export const usesInlineRunner = () => process.env.VERCEL === "1" || process.env.RUN_WORKER_IN_PROCESS !== "true";

/** Processes runnable jobs until none are left or the budget is spent. Returns true if work remains. */
export async function drainJobs(budgetMs = CHUNK_BUDGET_MS): Promise<boolean> {
  const deadline = Date.now() + budgetMs;
  try {
    while (Date.now() < deadline) {
      const job = await claimJob();
      if (!job) return false;
      await runJob(job, deadline);
    }
  } catch (e) {
    await logError("runner", e);
  }
  return hasRunnableJobs();
}

/** Starts another chunk in a fresh function invocation (needs CRON_SECRET and APP_URL). */
async function chainNextChunk(): Promise<void> {
  const secret = process.env.CRON_SECRET;
  const base = process.env.APP_URL;
  if (!secret || !base) return; // polling and cron still pick the work up
  try {
    await fetch(`${base.replace(/\/$/, "")}/api/jobs/run`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (e) {
    await logError("runner.chain", e);
  }
}

/** Call inside `after()`: runs a chunk, then hands remaining work to a new invocation. */
export async function processInBackground(): Promise<void> {
  if (!usesInlineRunner()) return; // a dedicated worker process handles jobs
  const more = await drainJobs();
  if (more) await chainNextChunk();
}
