import { errorJson, json, route } from "@/lib/api";
import { q1 } from "@/lib/db";

// Public, minimal order status for the provider's return page. Reveals no report data or tokens.
export const GET = route("api.order", async (_req: Request, ctx: { params: Promise<{ orderId: string }> }) => {
  const { orderId } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return errorJson("Not found.", 404);
  const o = await q1<{ status: string; test_mode: boolean }>(`SELECT status, test_mode FROM orders WHERE id = $1`, [orderId]);
  if (!o) return errorJson("Not found.", 404);
  return json({ status: o.status, testMode: o.test_mode });
});
