import { claimJob } from "./jobs";
import { logError } from "./log";
import { runJob } from "./pipeline";
import { runScheduler } from "./schedule";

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
  // Scheduled re-checks, automatic retries of failed paid runs and housekeeping, every 10 minutes.
  const tick = () => void runScheduler().catch((e) => logError("worker.scheduler", e));
  tick();
  setInterval(tick, 600_000).unref();
  console.log(`[worker] started with ${opts.concurrency ?? 2} slot(s)`);
}
