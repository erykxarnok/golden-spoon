import { beforeAll, describe, expect, it } from "vitest";
import { execSync } from "node:child_process";
import { canTransition, handlePaymentNotification } from "@/lib/payments/orders";
import { hmacHex, nowpayments, sortKeys, testProvider, testSecret, type PaymentEvent } from "@/lib/payments/provider";
import { hashToken, issueToken, resolveToken, revokeTokens } from "@/lib/tokens";

// Integration tests against a real Postgres. Set TEST_DATABASE_URL to enable.
const DB = process.env.TEST_DATABASE_URL;

describe("status transitions", () => {
  it("never moves backwards and allows late payment", () => {
    expect(canTransition("waiting", "confirming")).toBe(true);
    expect(canTransition("paid", "waiting")).toBe(false);
    expect(canTransition("paid", "failed")).toBe(false);
    expect(canTransition("expired", "paid")).toBe(true);
    expect(canTransition("paid", "refunded")).toBe(true);
    expect(canTransition("paid", "paid")).toBe(false);
  });
});

describe("NOWPayments signature", () => {
  it("accepts the HMAC-SHA512 of the key-sorted body and rejects anything else", async () => {
    const { env } = await import("@/lib/env");
    (env as { nowpaymentsIpnSecret: string }).nowpaymentsIpnSecret = "ipn-secret";
    const body = { payment_status: "finished", order_id: "o1", payment_id: 5, price_amount: 149, price_currency: "usd", nested: { b: 1, a: 2 } };
    const raw = JSON.stringify(body);
    const sig = hmacHex("sha512", "ipn-secret", JSON.stringify(sortKeys(body)));
    const ok = nowpayments().verifyWebhook(raw, new Headers({ "x-nowpayments-sig": sig }));
    expect(ok).toMatchObject({ orderId: "o1", status: "paid", priceAmount: 149 });
    expect(nowpayments().verifyWebhook(raw, new Headers({ "x-nowpayments-sig": sig.replace(/^./, "0") }))).toBeNull();
    expect(nowpayments().verifyWebhook(raw.replace("149", "1"), new Headers({ "x-nowpayments-sig": sig }))).toBeNull();
  });
});

describe.skipIf(!DB)("payment processing (database)", () => {
  let q: typeof import("@/lib/db").q;
  beforeAll(async () => {
    process.env.DATABASE_URL = DB;
    process.env.PAYMENT_PROVIDER = "test";
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
    ({ q } = await import("@/lib/db"));
  });

  async function setup(price = 149) {
    const [inv] = await q<{ id: string }>(`INSERT INTO investigations (website_url, business_name, industry, country, description, status) VALUES ('https://a.io','A','Other','US','A description that is long enough.','preview_ready') RETURNING id`);
    const [o] = await q<{ id: string }>(`INSERT INTO orders (investigation_id, package, price_usd, pay_currency, provider, test_mode, expires_at) VALUES ($1,'agency',$2,'usdc','test',true, now() + interval '1 day') RETURNING id`, [inv.id, price]);
    return { inv: inv.id, order: o.id };
  }
  const send = (e: Partial<PaymentEvent> & { orderId: string; status: PaymentEvent["status"] }, sigOverride?: string) => {
    const ev: PaymentEvent = { paymentId: `p-${e.orderId}`, invoiceId: null, priceAmount: 499, priceCurrency: "usd", amountPaid: null, ...e };
    const raw = JSON.stringify(ev);
    return handlePaymentNotification(testProvider(), raw, new Headers({ "x-test-signature": sigOverride ?? hmacHex("sha256", testSecret(), raw) }));
  };

  it("unlocks once, idempotently, and queues exactly one full job", async () => {
    const { inv, order } = await setup(499);
    expect(await send({ orderId: order, status: "paid" })).toBe("processed");
    expect(await send({ orderId: order, status: "paid" })).toBe("duplicate");
    const [i] = await q<{ package: string; rechecks_left: number }>(`SELECT package, rechecks_left FROM investigations WHERE id = $1`, [inv]);
    expect(i).toEqual({ package: "agency", rechecks_left: 2 });
    const jobs = await q(`SELECT 1 FROM jobs WHERE investigation_id = $1 AND kind = 'full'`, [inv]);
    expect(jobs).toHaveLength(1);
  });

  it("rejects bad signatures and amount mismatches without unlocking", async () => {
    const { inv, order } = await setup(499);
    expect(await send({ orderId: order, status: "paid" }, "00".repeat(32))).toBe("invalid_signature");
    expect(await send({ orderId: order, status: "paid", priceAmount: 1 })).toBe("mismatch");
    const [i] = await q<{ package: string | null }>(`SELECT package FROM investigations WHERE id = $1`, [inv]);
    expect(i.package).toBeNull();
  });

  it("flags a second paid order on the same investigation for refund", async () => {
    const { inv, order } = await setup(499);
    await send({ orderId: order, status: "paid" });
    const [o2] = await q<{ id: string }>(`INSERT INTO orders (investigation_id, package, price_usd, pay_currency, provider, test_mode, expires_at) VALUES ($1,'agency',499,'usdc','test',true, now() + interval '1 day') RETURNING id`, [inv]);
    expect(await send({ orderId: o2.id, status: "paid" })).toBe("processed");
    const [dup] = await q<{ refund_status: string; duplicate_of: string }>(`SELECT refund_status, duplicate_of FROM orders WHERE id = $1`, [o2.id]);
    expect(dup).toEqual({ refund_status: "requested", duplicate_of: order });
  });

  it("issues, resolves, and revokes hashed access tokens", async () => {
    const { inv } = await setup();
    const t = await issueToken(inv);
    expect(await resolveToken(t)).toBe(inv);
    expect(await resolveToken(t.slice(0, -1) + (t.endsWith("A") ? "B" : "A"))).toBeNull();
    const stored = await q(`SELECT 1 FROM access_tokens WHERE token_hash = $1`, [hashToken(t)]);
    expect(stored).toHaveLength(1);
    await revokeTokens(inv);
    expect(await resolveToken(t)).toBeNull();
  });
});
