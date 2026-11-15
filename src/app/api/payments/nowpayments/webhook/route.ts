import { after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { errorJson, json, route } from "@/lib/api";
import { handlePaymentNotification } from "@/lib/payments/orders";
import { nowpayments } from "@/lib/payments/provider";

export const runtime = "nodejs";
export const maxDuration = 300;

// NOWPayments IPN endpoint. Signature is verified on the raw body; the payment is then re-read from
// the NOWPayments API before anything is unlocked. Non-2xx responses make NOWPayments retry.
export const POST = route("webhook.nowpayments", async (req: Request) => {
  const raw = await req.text();
  if (raw.length > 64_000) return errorJson("Payload too large", 413);
  const result = await handlePaymentNotification(nowpayments(), raw, req.headers);
  if (result === "invalid_signature") return errorJson("Invalid signature", 401);
  if (result === "processed") after(processInBackground);
  return json({ result });
});
