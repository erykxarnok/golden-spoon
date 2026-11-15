import { claimJob } from "./jobs";
import { logError } from "./log";
import { runJob } from "./pipeline";
import { q } from "./db";

const g = globalThis as unknown as { __smsWorker?: boolean };

/** Polls the job table. Safe to run in many processes: jobs are claimed with FOR UPDATE SKIP LOCKED. */
export function startWorker(opts: { concurrency?: number; idleMs?: number } = {}): void {
  if (g.__smsWorker) return;
  g.__smsWorker = true;
  const idle = opts.idleMs ?? 2000;
  for (let i = 0; i < (opts.concurrency ?? 2); i++) {
    (async function loop() {
      for (;;) {
        try {
          const job = await claimJob();
          if (job) await runJob(job);
          else await new Promise((r) => setTimeout(r, idle));
        } catch (e) {
          await logError("worker", e);
          await new Promise((r) => setTimeout(r, idle * 3));
        }
      }
    })();
  }
  // Housekeeping: rate-limit windows older than a day are useless; delete them hourly.
  setInterval(() => {
    q(`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`).catch((e) => logError("worker.cleanup", e));
  }, 3600_000).unref();
  console.log(`[worker] started with ${opts.concurrency ?? 2} slot(s)`);
}
