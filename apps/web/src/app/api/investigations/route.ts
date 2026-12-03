import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { createInvestigation } from "@/lib/investigations";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { fieldErrors, investigationSchema } from "@/lib/validation";
import { researchConnectors } from "@/lib/research/connectors";
import { logError } from "@/lib/log";
import { q1 } from "@/lib/db";
import { freeCheckCapacity } from "@/lib/cost";

export const maxDuration = 300;

export const POST = route("api.investigations.create", async (req: Request) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  if (researchConnectors().length === 0) {
    await logError("api.investigations.create", "Refused: Gemini is not configured (GEMINI_API_KEY)");
    return errorJson("Investigations are temporarily unavailable. Please try again later.", 503);
  }
  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  if (!(await rateLimit(`inv:ip:${ipHash}`, 5, 3600))) return errorJson("You have started several investigations recently. Please try again in an hour.", 429);
  if (!(await rateLimit("inv:global", 300, 3600))) return errorJson("We are receiving unusually many requests. Please try again shortly.", 429);

  // Cost guard: free previews are the largest API cost per sale (founder/cfo.md). Cap them per day.
  const cap = Number(process.env.PREVIEW_DAILY_CAP ?? 200);
  const today = await q1<{ n: string }>(`SELECT count(*) AS n FROM investigations WHERE created_at > date_trunc('day', now())`);
  if (cap > 0 && Number(today?.n ?? 0) >= cap) {
    await logError("api.investigations.create", "Daily free-preview cap reached", { cap });
    return errorJson("We've reached today's limit for free previews. Please try again tomorrow.", 503);
  }
  // Cost guard: free checks may only use part of today's Gemini budget (the rest is kept for paid reports).
  if (!(await freeCheckCapacity())) {
    await logError("api.investigations.create", "Free-check share of the Gemini budget reached");
    return errorJson("We've reached today's capacity for free checks. Please try again tomorrow.", 503);
  }
  const body = await req.json().catch(() => null);
  const parsed = investigationSchema.safeParse(body);
  if (!parsed.success) return errorJson("Please fix the highlighted fields.", 400, { fields: fieldErrors(parsed.error) });
  if (parsed.data.ref_code) return json({ token: null }, 202); // honeypot hit: pretend success, create nothing

  const token = await createInvestigation(parsed.data, ipHash);
  after(processInBackground);
  return json({ token }, 201);
});
