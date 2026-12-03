import { after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { errorJson, json } from "@/lib/api";
import { processInBackground } from "@/lib/runner";
import { runScheduler } from "@/lib/schedule";

export const runtime = "nodejs";
export const maxDuration = 300;

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (secret.length < 16 || got.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(secret));
}

// Processes queued jobs. Called by Vercel Cron (GET, Authorization: Bearer CRON_SECRET) and by the
// runner itself to continue long jobs in a fresh invocation. Responds immediately; work runs after.
// The cron call (GET) also starts scheduled re-checks and retries paid runs that failed.
async function handle(req: Request) {
  if (!authorized(req)) return errorJson("Not found", 404);
  const scheduled = req.method === "GET";
  after(async () => {
    if (scheduled) await runScheduler();
    await processInBackground();
  });
  return json({ accepted: true }, 202);
}

export const GET = handle;
export const POST = handle;
