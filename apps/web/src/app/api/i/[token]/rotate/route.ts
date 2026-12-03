import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken, rotateToken } from "@/lib/tokens";

// Replaces the customer's private link: every existing link stops working, the new one keeps the
// same expiry (including paid re-check entitlements). For links that may have been shared.
export const POST = route("api.i.rotate", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  if (!(await rateLimit(`rotate:${hashIp(clientIp(req.headers))}`, 5, 3600))) return errorJson("Too many link changes. Try again later.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const fresh = await rotateToken(id);
  if (!fresh) return errorJson("Could not create a new link.", 409);
  return json({ token: fresh });
});
