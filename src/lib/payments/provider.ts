import { createHmac, timingSafeEqual } from "node:crypto";
import { env, requireTokenSecret } from "../env";

export type OrderStatus = "pending" | "waiting" | "confirming" | "partially_paid" | "paid" | "failed" | "expired" | "refunded";

export interface PaymentEvent {
  paymentId: string;
  invoiceId: string | null;
  orderId: string;
  status: OrderStatus;
  priceAmount: number;
  priceCurrency: string;
  amountPaid: number | null;
}

export interface PaymentProvider {
  id: "nowpayments" | "stripe" | "test";
  testMode: boolean;
  createInvoice(o: { orderId: string; priceUsd: number; description: string; payCurrency: string }): Promise<{ invoiceId: string; invoiceUrl: string }>;
  /** Verifies the webhook signature and parses it. Returns null when the signature is invalid. */
  verifyWebhook(rawBody: string, headers: Headers): PaymentEvent | null;
  /** Re-reads the payment from the provider's API, so a webhook body alone never unlocks anything. */
  confirm(event: PaymentEvent): Promise<PaymentEvent>;
}

/** Recursively sorts object keys — NOWPayments signs JSON.stringify of the key-sorted body. */
export function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  }
  return v;
}

export function hmacHex(algo: "sha512" | "sha256", secret: string, data: string): string {
  return createHmac(algo, secret).update(data).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

const NP_STATUS: Record<string, OrderStatus> = {
  waiting: "waiting",
  confirming: "confirming",
  confirmed: "confirming",
  sending: "confirming",
  partially_paid: "partially_paid",
  finished: "paid",
  failed: "failed",
  refunded: "refunded",
  expired: "expired",
};

type NpPayment = {
  payment_id?: number | string;
  invoice_id?: number | string | null;
  order_id?: string;
  payment_status?: string;
  price_amount?: number | string;
  price_currency?: string;
  actually_paid?: number | string;
};

function npEvent(p: NpPayment): PaymentEvent | null {
  const status = NP_STATUS[String(p.payment_status ?? "")];
  if (!status || !p.payment_id || !p.order_id) return null;
  return {
    paymentId: String(p.payment_id),
    invoiceId: p.invoice_id != null ? String(p.invoice_id) : null,
    orderId: String(p.order_id),
    status,
    priceAmount: Number(p.price_amount),
    priceCurrency: String(p.price_currency ?? "").toLowerCase(),
    amountPaid: p.actually_paid != null ? Number(p.actually_paid) : null,
  };
}

// NOWPayments: https://documenter.getpostman.com/view/7907941/2s93JusNJt
export function nowpayments(): PaymentProvider {
  const base = env.nowpaymentsSandbox ? "https://api-sandbox.nowpayments.io/v1" : "https://api.nowpayments.io/v1";
  const headers = { "x-api-key": env.nowpaymentsKey, "Content-Type": "application/json" };
  return {
    id: "nowpayments",
    testMode: env.nowpaymentsSandbox,
    async createInvoice(o) {
      if (!env.nowpaymentsKey) throw new Error("NOWPAYMENTS_API_KEY is not set.");
      const res = await fetch(`${base}/invoice`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          price_amount: o.priceUsd,
          price_currency: "usd",
          pay_currency: o.payCurrency,
          order_id: o.orderId,
          order_description: o.description,
          ipn_callback_url: `${env.appUrl}/api/payments/nowpayments/webhook`,
          success_url: `${env.appUrl}/order/${o.orderId}`,
          cancel_url: `${env.appUrl}/order/${o.orderId}?cancelled=1`,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string | number; invoice_url?: string; message?: string };
      if (!res.ok || !data.id || !data.invoice_url) throw new Error(`NOWPayments invoice failed (${res.status}): ${data.message ?? "unknown error"}`);
      return { invoiceId: String(data.id), invoiceUrl: data.invoice_url };
    },
    verifyWebhook(rawBody, h) {
      const sig = h.get("x-nowpayments-sig") ?? "";
      if (!env.nowpaymentsIpnSecret || !/^[0-9a-f]+$/i.test(sig)) return null;
      let body: unknown;
      try {
        body = JSON.parse(rawBody);
      } catch {
        return null;
      }
      const expected = hmacHex("sha512", env.nowpaymentsIpnSecret, JSON.stringify(sortKeys(body)));
      if (!safeEqualHex(expected, sig.toLowerCase())) return null;
      return npEvent(body as NpPayment);
    },
    async confirm(event) {
      const res = await fetch(`${base}/payment/${encodeURIComponent(event.paymentId)}`, { headers, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`NOWPayments status check failed (${res.status})`);
      const verified = npEvent((await res.json()) as NpPayment);
      if (!verified) throw new Error("NOWPayments status check returned an unknown payment.");
      return { ...verified, invoiceId: verified.invoiceId ?? event.invoiceId };
    },
  };
}

// ---- Test provider ----------------------------------------------------------------------------
// Clearly marked test payments for development and QA. No money moves. Events are HMAC-signed
// server-side and processed through exactly the same code path as real webhooks.
export function testSecret(): string {
  return hmacHex("sha256", requireTokenSecret(), "test-payment-provider");
}

export function testPaymentsAllowed(): boolean {
  return env.paymentProvider === "test" && (process.env.NODE_ENV !== "production" || process.env.ALLOW_TEST_PAYMENTS === "true");
}

export function testProvider(): PaymentProvider {
  return {
    id: "test",
    testMode: true,
    async createInvoice(o) {
      if (!testPaymentsAllowed()) throw new Error("Test payments are disabled. Configure a real payment provider.");
      return { invoiceId: `test_${o.orderId}`, invoiceUrl: `${env.appUrl}/pay/test/${o.orderId}` };
    },
    verifyWebhook(rawBody, h) {
      const sig = h.get("x-test-signature") ?? "";
      if (!safeEqualHex(hmacHex("sha256", testSecret(), rawBody), sig)) return null;
      try {
        const b = JSON.parse(rawBody) as PaymentEvent;
        return b.paymentId && b.orderId && b.status ? b : null;
      } catch {
        return null;
      }
    },
    async confirm(event) {
      return event; // the signed event was produced by this server
    },
  };
}

// ---- Stripe (card payments) --------------------------------------------------------------------
// Stripe Checkout in payment mode, with an invoice and receipt for the buyer's bookkeeping.
// Docs: https://docs.stripe.com/api/checkout/sessions, https://docs.stripe.com/webhooks
const STRIPE_API = "https://api.stripe.com/v1";
const STRIPE_TOLERANCE_S = 300;

async function stripeRequest<T>(method: "GET" | "POST", path: string, form?: Record<string, string>): Promise<T> {
  if (!env.stripeKey) throw new Error("STRIPE_SECRET_KEY is not set.");
  const res = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${env.stripeKey}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form ? new URLSearchParams(form).toString() : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(`Stripe ${path} failed (${res.status}): ${data.error?.message ?? "unknown error"}`);
  return data;
}

/** Verifies a Stripe-Signature header: HMAC-SHA256 of "<t>.<raw body>" with the endpoint secret. */
export function verifyStripeSignature(rawBody: string, header: string, secret: string, nowS = Math.floor(Date.now() / 1000)): boolean {
  if (!secret || !header) return false;
  const parts = header.split(",").map((p) => p.trim().split("="));
  const t = Number(parts.find(([k]) => k === "t")?.[1]);
  if (!Number.isFinite(t) || Math.abs(nowS - t) > STRIPE_TOLERANCE_S) return false;
  const expected = hmacHex("sha256", secret, `${t}.${rawBody}`);
  return parts.filter(([k]) => k === "v1").some(([, v]) => /^[0-9a-f]+$/i.test(v ?? "") && safeEqualHex(expected, v.toLowerCase()));
}

type StripeSession = { id: string; status?: string; payment_status?: string; amount_total?: number; currency?: string; metadata?: Record<string, string>; payment_intent?: string | null };
type StripeCharge = { id: string; refunded?: boolean; amount?: number; currency?: string; payment_intent?: string | null };
type StripePI = { id: string; metadata?: Record<string, string> };

function sessionStatus(s: StripeSession): OrderStatus | null {
  if (s.status === "expired") return "expired";
  if (s.status === "complete" && s.payment_status === "paid") return "paid";
  if (s.status === "complete") return "confirming"; // async payment methods settle later
  return null;
}

export function stripe(): PaymentProvider {
  return {
    id: "stripe",
    testMode: env.stripeKey.startsWith("sk_test_"),
    async createInvoice(o) {
      const cents = String(Math.round(o.priceUsd * 100));
      const session = await stripeRequest<{ id: string; url: string }>("POST", "/checkout/sessions", {
        mode: "payment",
        "line_items[0][quantity]": "1",
        "line_items[0][price_data][currency]": "usd",
        "line_items[0][price_data][unit_amount]": cents,
        "line_items[0][price_data][product_data][name]": o.description,
        client_reference_id: o.orderId,
        "metadata[order_id]": o.orderId,
        "payment_intent_data[metadata][order_id]": o.orderId,
        "invoice_creation[enabled]": "true",
        success_url: `${env.appUrl}/order/${o.orderId}`,
        cancel_url: `${env.appUrl}/order/${o.orderId}?cancelled=1`,
      });
      if (!session.id || !session.url) throw new Error("Stripe returned no checkout session.");
      return { invoiceId: session.id, invoiceUrl: session.url };
    },
    verifyWebhook(rawBody, h) {
      if (!verifyStripeSignature(rawBody, h.get("stripe-signature") ?? "", env.stripeWebhookSecret)) return null;
      let evt: { type?: string; data?: { object?: StripeSession & StripeCharge } };
      try {
        evt = JSON.parse(rawBody);
      } catch {
        return null;
      }
      const obj = evt.data?.object;
      if (!obj?.id) return null;
      const statusByType: Record<string, OrderStatus> = {
        "checkout.session.completed": "paid",
        "checkout.session.async_payment_succeeded": "paid",
        "checkout.session.async_payment_failed": "failed",
        "checkout.session.expired": "expired",
        "charge.refunded": "refunded",
      };
      const status = statusByType[evt.type ?? ""];
      if (!status) return null;
      const isCharge = evt.type === "charge.refunded";
      // Every field is re-read from Stripe in confirm(); the body only says what to look up.
      return {
        paymentId: obj.id,
        invoiceId: isCharge ? null : obj.id,
        orderId: isCharge ? "" : (obj.metadata?.order_id ?? ""),
        status,
        priceAmount: 0,
        priceCurrency: "",
        amountPaid: null,
      };
    },
    async confirm(event) {
      if (event.status === "refunded") {
        const charge = await stripeRequest<StripeCharge>("GET", `/charges/${encodeURIComponent(event.paymentId)}`);
        if (!charge.refunded || !charge.payment_intent) throw new Error("Stripe charge is not fully refunded.");
        const pi = await stripeRequest<StripePI>("GET", `/payment_intents/${encodeURIComponent(charge.payment_intent)}`);
        return { paymentId: pi.id, invoiceId: null, orderId: pi.metadata?.order_id ?? "", status: "refunded", priceAmount: (charge.amount ?? 0) / 100, priceCurrency: (charge.currency ?? "").toLowerCase(), amountPaid: null };
      }
      const s = await stripeRequest<StripeSession>("GET", `/checkout/sessions/${encodeURIComponent(event.paymentId)}`);
      const status = sessionStatus(s);
      if (!status) throw new Error("Stripe session is not in a final state yet.");
      return {
        paymentId: s.payment_intent ?? s.id,
        invoiceId: s.id,
        orderId: s.metadata?.order_id ?? "",
        status,
        priceAmount: (s.amount_total ?? 0) / 100,
        priceCurrency: (s.currency ?? "").toLowerCase(),
        amountPaid: status === "paid" ? (s.amount_total ?? 0) / 100 : null,
      };
    },
  };
}

/** Starts a full refund for a card order (admin action). The charge.refunded webhook finishes it. */
export async function stripeRefund(paymentIntentId: string): Promise<void> {
  await stripeRequest("POST", "/refunds", { payment_intent: paymentIntentId });
}

export type PayMethod = "card" | "crypto";

const stripeConfigured = () => Boolean(env.stripeKey && env.stripeWebhookSecret);
const nowpaymentsConfigured = () => Boolean(env.nowpaymentsKey && env.nowpaymentsIpnSecret);

/**
 * What customers can pay with right now. Real-money methods stay closed until the operator confirms
 * the legal documents are complete and reviewed (LEGAL_DOCS_APPROVED=true). Test mode, Stripe test
 * keys and the NOWPayments sandbox move no real money, so they are not gated.
 */
export function checkoutStatus(): { open: boolean; testMode: boolean; methods: PayMethod[]; reason?: string } {
  if (env.paymentProvider === "test") {
    return testPaymentsAllowed() ? { open: true, testMode: true, methods: ["card", "crypto"] } : { open: false, testMode: true, methods: [], reason: "payments_not_configured" };
  }
  const legal = process.env.LEGAL_DOCS_APPROVED === "true";
  const methods: PayMethod[] = [];
  let anyConfigured = false;
  let testMode = true;
  if (stripeConfigured()) {
    anyConfigured = true;
    const test = env.stripeKey.startsWith("sk_test_");
    if (test || legal) {
      methods.push("card");
      testMode &&= test;
    }
  }
  if (nowpaymentsConfigured()) {
    anyConfigured = true;
    if (env.nowpaymentsSandbox || legal) {
      methods.push("crypto");
      testMode &&= env.nowpaymentsSandbox;
    }
  }
  if (methods.length) return { open: true, testMode, methods };
  return { open: false, testMode: false, methods, reason: anyConfigured ? "legal_review_pending" : "payments_not_configured" };
}

/** The provider that handles a payment method in the current mode. */
export function providerFor(method: PayMethod): PaymentProvider {
  if (env.paymentProvider === "test") return testProvider();
  return method === "card" ? stripe() : nowpayments();
}

export function providerById(id: string): PaymentProvider | null {
  if (id === "nowpayments") return nowpayments();
  if (id === "stripe") return stripe();
  if (id === "test") return testProvider();
  return null;
}
