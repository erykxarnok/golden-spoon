import { errorJson, json, route } from "@/lib/api";
import { getState } from "@/lib/investigations";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken } from "@/lib/tokens";

export const GET = route("api.i.state", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!(await rateLimit(`state:${hashIp(clientIp(req.headers))}`, 240, 60))) return errorJson("Too many requests.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const state = await getState(id);
  if (!state) return errorJson("Not found.", 404);
  return json(state);
});
