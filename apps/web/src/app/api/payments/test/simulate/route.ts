import { z } from "zod";
import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { q1 } from "@/lib/db";
import { handlePaymentNotification } from "@/lib/payments/orders";
import { hmacHex, testPaymentsAllowed, testProvider, testSecret, type PaymentEvent } from "@/lib/payments/provider";

const schema = z.object({ orderId: z.uuid(), outcome: z.enum(["paid", "failed", "expired", "partially_paid", "confirming"]) });

export const maxDuration = 300;

// TEST MODE ONLY. Produces a signed test event and sends it through the real webhook handler.
export const POST = route("payments.test.simulate", async (req: Request) => {
  if (!testPaymentsAllowed()) return errorJson("Test payments are disabled.", 404);
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errorJson("Invalid request.", 400);
  const order = await q1<{ id: string; price_usd: string; provider: string }>(`SELECT id, price_usd, provider FROM orders WHERE id = $1`, [parsed.data.orderId]);
  if (!order || order.provider !== "test") return errorJson("Test order not found.", 404);

  const event: PaymentEvent = {
    paymentId: `testpay_${order.id}`,
    invoiceId: `test_${order.id}`,
    orderId: order.id,
    status: parsed.data.outcome,
    priceAmount: Number(order.price_usd),
    priceCurrency: "usd",
    amountPaid: parsed.data.outcome === "paid" ? Number(order.price_usd) : null,
  };
  const raw = JSON.stringify(event);
  const headers = new Headers({ "x-test-signature": hmacHex("sha256", testSecret(), raw) });
  const result = await handlePaymentNotification(testProvider(), raw, headers);
  if (result === "processed") after(processInBackground);
  return json({ result, testMode: true });
});
