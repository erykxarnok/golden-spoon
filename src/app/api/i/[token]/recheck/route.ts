import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { requestRecheck } from "@/lib/investigations";
import { resolveToken } from "@/lib/tokens";

export const maxDuration = 300;

export const POST = route("api.i.recheck", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const r = await requestRecheck(id);
  if (r.ok) after(processInBackground);
  return r.ok ? json({ ok: true }, 202) : errorJson(r.error, 409);
});
