import { startWorker } from "../src/lib/worker";

startWorker({ concurrency: Number(process.env.WORKER_CONCURRENCY ?? 2) });
