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
  id: "nowpayments" | "test";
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

/**
 * Whether customers can start a checkout right now. Real-money checkout stays closed until the
 * operator confirms the legal documents are complete and reviewed (LEGAL_DOCS_APPROVED=true).
 * Test mode and the NOWPayments sandbox move no real money, so they are not gated.
 */
export function checkoutStatus(): { open: boolean; testMode: boolean; reason?: string } {
  if (env.paymentProvider === "nowpayments") {
    if (!env.nowpaymentsKey || !env.nowpaymentsIpnSecret) return { open: false, testMode: env.nowpaymentsSandbox, reason: "payments_not_configured" };
    if (!env.nowpaymentsSandbox && process.env.LEGAL_DOCS_APPROVED !== "true") return { open: false, testMode: false, reason: "legal_review_pending" };
    return { open: true, testMode: env.nowpaymentsSandbox };
  }
  return testPaymentsAllowed() ? { open: true, testMode: true } : { open: false, testMode: true, reason: "payments_not_configured" };
}

export function activeProvider(): PaymentProvider {
  return env.paymentProvider === "nowpayments" ? nowpayments() : testProvider();
}

export function providerById(id: string): PaymentProvider | null {
  if (id === "nowpayments") return nowpayments();
  if (id === "test") return testProvider();
  return null;
}
