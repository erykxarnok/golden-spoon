import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { errorJson, json, route } from "@/lib/api";
import { env } from "@/lib/env";
import { handlePaymentNotification } from "@/lib/payments/orders";
import { stripe, verifyStripeSignature } from "@/lib/payments/provider";

export const runtime = "nodejs";
export const maxDuration = 300;

const HANDLED = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  "charge.refunded",
]);

// Stripe webhook. The Stripe-Signature header is verified on the raw body (5-minute tolerance); the
// session or charge is then re-read from the Stripe API before anything is unlocked or refunded.
// Subscribe the endpoint to exactly the event types in HANDLED.
export const POST = route("webhook.stripe", async (req: Request) => {
  const raw = await req.text();
  if (raw.length > 256_000) return errorJson("Payload too large", 413);
  if (!verifyStripeSignature(raw, req.headers.get("stripe-signature") ?? "", env.stripeWebhookSecret)) return errorJson("Invalid signature", 400);
  let type = "";
  try {
    type = String((JSON.parse(raw) as { type?: string }).type ?? "");
  } catch {
    return errorJson("Invalid payload", 400);
  }
  if (!HANDLED.has(type)) return json({ result: "ignored_event" }); // 2xx so Stripe does not retry
  const result = await handlePaymentNotification(stripe(), raw, req.headers);
  if (result === "processed") after(processInBackground);
  return json({ result });
});
