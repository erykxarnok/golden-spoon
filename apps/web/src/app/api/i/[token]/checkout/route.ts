import { z } from "zod";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { CheckoutError, createCheckout, createRecheckCheckout } from "@/lib/payments/orders";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken } from "@/lib/tokens";

const schema = z.object({
  // "recheck" buys one extra re-check for an already unlocked report.
  package: z.enum(["spot", "agency", "growth", "recheck"]),
  method: z.enum(["card", "crypto"]).default("card"),
  preparedBy: z.string().trim().max(80).refine((s) => !/[<>]/.test(s), "Invalid characters.").optional(),
});

export const POST = route("api.i.checkout", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  if (!(await rateLimit(`checkout:${hashIp(clientIp(req.headers))}`, 20, 3600))) return errorJson("Too many checkout attempts. Please wait a few minutes.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errorJson("Choose a valid package.", 400);
  try {
    const { package: pkg, method } = parsed.data;
    const order = pkg === "recheck" ? await createRecheckCheckout(id, method) : await createCheckout(id, pkg, parsed.data.preparedBy || null, method);
    return json({ orderId: order.id, invoiceUrl: order.invoice_url, testMode: order.test_mode });
  } catch (e) {
    if (e instanceof CheckoutError) return errorJson(e.message, e.status);
    throw e;
  }
});
