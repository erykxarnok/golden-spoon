import { z } from "zod";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { setAutoRecheck } from "@/lib/investigations";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken } from "@/lib/tokens";

const schema = z.object({ auto: z.boolean() });

// Turns automatic re-checks on or off for a paid report.
export const POST = route("api.i.schedule", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  if (!(await rateLimit(`schedule:${hashIp(clientIp(req.headers))}`, 30, 3600))) return errorJson("Too many requests. Try again later.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errorJson("Invalid request.", 400);
  const r = await setAutoRecheck(id, parsed.data.auto);
  return r.ok ? json(r) : errorJson(r.error, 409);
});
