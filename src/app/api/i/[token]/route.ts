import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { hasRunnableJobs } from "@/lib/jobs";
import { errorJson, json, route } from "@/lib/api";
import { getState } from "@/lib/investigations";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken } from "@/lib/tokens";

export const maxDuration = 300;

// Status polling also drives serverless job processing while the customer waits.
export const GET = route("api.i.state", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!(await rateLimit(`state:${hashIp(clientIp(req.headers))}`, 240, 60))) return errorJson("Too many requests.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const state = await getState(id);
  if (state && (await hasRunnableJobs(id))) after(processInBackground);
  if (!state) return errorJson("Not found.", 404);
  return json(state);
});
