// Starts the background worker inside the Next.js server when RUN_WORKER_IN_PROCESS=true
// (single-process deployments). Otherwise run `npm run worker` as a separate process.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.RUN_WORKER_IN_PROCESS === "true" && process.env.VERCEL !== "1") {
    const { startWorker } = await import("./lib/worker");
    startWorker({ concurrency: Number(process.env.WORKER_CONCURRENCY ?? 2) });
  }
}
