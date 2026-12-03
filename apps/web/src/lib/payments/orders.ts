import { q, q1, tx } from "../db";
import { env } from "../env";
import { enqueue } from "../jobs";
import { logError } from "../log";
import { PACKAGES, RECHECK_ADDON, type OrderPackage, type PackageId } from "../packages";
import { paidAccessDays } from "../tokens";
import { checkoutStatus, providerFor, type PayMethod, type OrderStatus, type PaymentEvent, type PaymentProvider } from "./provider";

export interface OrderRow {
  id: string;
  investigation_id: string;
  package: OrderPackage;
  price_usd: string;
  pay_currency: string;
  provider: "nowpayments" | "test";
  test_mode: boolean;
  provider_invoice_id: string | null;
  provider_payment_id: string | null;
  invoice_url: string | null;
  status: OrderStatus;
  refund_status: string;
  duplicate_of: string | null;
  created_at: string;
  paid_at: string | null;
  expires_at: string;
}

export class CheckoutError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/**
 * Creates (or reuses) an invoice for an investigation. One open invoice per package is reused so
 * double-clicks and refreshes never create several payable invoices.
 */
export async function createCheckout(investigationId: string, pkgId: PackageId, preparedBy: string | null, method: PayMethod = "card"): Promise<OrderRow> {
  const pkg = PACKAGES[pkgId];
  const inv = await q1<{ status: string; package: string | null; simulated: boolean }>(`SELECT status, package, simulated FROM investigations WHERE id = $1`, [investigationId]);
  if (!inv) throw new CheckoutError("Investigation not found.", 404);
  if (inv.package) throw new CheckoutError("This report is already unlocked.", 409);
  if (inv.status !== "preview_ready") throw new CheckoutError("Your free preview must finish before checkout.", 409);
  return createOrder(investigationId, inv.simulated, pkgId, pkg.priceUsd, `Fifty Worlds ${pkg.name}`, pkg.limits.preparedBy ? preparedBy : null, method);
}

/** Checkout for one extra re-check on an unlocked report. */
export async function createRecheckCheckout(investigationId: string, method: PayMethod = "card"): Promise<OrderRow> {
  const inv = await q1<{ package: string | null; simulated: boolean }>(`SELECT package, simulated FROM investigations WHERE id = $1`, [investigationId]);
  if (!inv) throw new CheckoutError("Investigation not found.", 404);
  if (!inv.package) throw new CheckoutError("Re-checks are for unlocked reports. Unlock the full report first.", 409);
  return createOrder(investigationId, inv.simulated, RECHECK_ADDON.id, RECHECK_ADDON.priceUsd, `Fifty Worlds ${RECHECK_ADDON.name}`, null, method);
}

async function createOrder(investigationId: string, simulated: boolean, pkgId: OrderPackage, priceUsd: number, description: string, preparedBy: string | null, method: PayMethod): Promise<OrderRow> {
  const inv = { simulated };
  const status = checkoutStatus();
  if (!status.open) throw new CheckoutError("Paid reports are not available yet. Your free preview stays available.", 503);
  if (!status.methods.includes(method)) throw new CheckoutError(method === "card" ? "Card payment is not available right now. Please pay with crypto." : "Crypto payment is not available right now. Please pay by card.", 409);
  const provider = providerFor(method);
  const payCurrency = method === "card" ? "usd" : env.payCurrency;
  // Never take real money for a report built on synthetic development data.
  if (inv.simulated && !provider.testMode) throw new CheckoutError("This investigation used simulated development data and cannot be purchased.", 409);
  const reusable = await q1<OrderRow>(
    `SELECT * FROM orders WHERE investigation_id = $1 AND package = $2 AND provider = $3 AND pay_currency = $4 AND status IN ('pending','waiting') AND expires_at > now() AND invoice_url IS NOT NULL ORDER BY created_at DESC LIMIT 1`,
    [investigationId, pkgId, provider.id, payCurrency],
  );
  if (reusable) return reusable;

  const order = await q1<OrderRow>(
    `INSERT INTO orders (investigation_id, package, price_usd, pay_currency, provider, test_mode, prepared_by, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7, now() + interval '24 hours') RETURNING *`,
    [investigationId, pkgId, priceUsd, payCurrency, provider.id, provider.testMode, preparedBy],
  );
  if (!order) throw new Error("Order insert failed");
  try {
    const inv2 = await provider.createInvoice({ orderId: order.id, priceUsd, description, payCurrency });
    const updated = await q1<OrderRow>(`UPDATE orders SET provider_invoice_id = $2, invoice_url = $3, updated_at = now() WHERE id = $1 RETURNING *`, [order.id, inv2.invoiceId, inv2.invoiceUrl]);
    return updated!;
  } catch (e) {
    await q(`UPDATE orders SET status = 'failed', admin_note = $2, updated_at = now() WHERE id = $1`, [order.id, `Invoice creation failed: ${e instanceof Error ? e.message : e}`]);
    await logError("checkout", e, { orderId: order.id });
    throw new CheckoutError("We could not create a payment invoice. Please try again in a minute.", 502);
  }
}

const RANK: Record<OrderStatus, number> = { pending: 0, waiting: 1, confirming: 2, partially_paid: 3, failed: 4, expired: 4, paid: 5, refunded: 6 };

/** Whether a status change is allowed. Prevents out-of-order webhooks from moving an order backwards. */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  if (to === "refunded") return true;
  if (from === "paid" || from === "refunded") return false;
  if (to === "paid") return true; // includes late payment after expiry/failure
  return RANK[to] > RANK[from];
}

export type WebhookResult = "processed" | "duplicate" | "invalid_signature" | "unknown_order" | "mismatch" | "ignored";

/**
 * Single entry point for every payment notification (real and test).
 * Idempotent: the same (payment, status) pair is processed once. Unlocks only after the provider
 * confirms the payment server-side and the amount/currency match the order.
 */
export async function handlePaymentNotification(provider: PaymentProvider, rawBody: string, headers: Headers): Promise<WebhookResult> {
  const event = provider.verifyWebhook(rawBody, headers);
  let payload: unknown = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    payload = { unparseable: rawBody.slice(0, 2000) };
  }
  if (!event) {
    await q(`INSERT INTO payment_events (provider, event_key, signature_valid, payload, result) VALUES ($1, $2, false, $3, 'invalid_signature') ON CONFLICT DO NOTHING`, [
      provider.id,
      `invalid:${Date.now()}:${Math.random()}`,
      payload,
    ]);
    return "invalid_signature";
  }

  const inserted = await q1<{ id: string }>(
    `INSERT INTO payment_events (provider, event_key, signature_valid, payload) VALUES ($1, $2, true, $3) ON CONFLICT (provider, event_key) DO NOTHING RETURNING id`,
    [provider.id, `${event.paymentId}:${event.status}`, payload],
  );
  if (!inserted) return "duplicate";

  const setResult = (result: WebhookResult, orderId: string | null = null) =>
    q(`UPDATE payment_events SET result = $2, order_id = $3 WHERE id = $1`, [inserted.id, result, orderId]);

  let confirmed: PaymentEvent;
  try {
    confirmed = await provider.confirm(event);
  } catch (e) {
    // Let the provider retry: remove the event so the next delivery is processed again.
    await q(`DELETE FROM payment_events WHERE id = $1`, [inserted.id]);
    throw e;
  }

  const result = await tx(async (c) => {
    const { rows } = await c.query<OrderRow & { prepared_by: string | null }>(`SELECT * FROM orders WHERE id::text = $1 FOR UPDATE`, [confirmed.orderId]);
    const order = rows[0];
    if (!order || order.provider !== provider.id) return { r: "unknown_order" as const, id: null };
    if (confirmed.invoiceId && order.provider_invoice_id && confirmed.invoiceId !== order.provider_invoice_id) {
      await c.query(`UPDATE orders SET admin_note = $2, updated_at = now() WHERE id = $1`, [order.id, `Invoice mismatch: payment for invoice ${confirmed.invoiceId}`]);
      return { r: "mismatch" as const, id: order.id };
    }
    if (Math.abs(Number(order.price_usd) - confirmed.priceAmount) > 0.009 || confirmed.priceCurrency !== "usd") {
      await c.query(`UPDATE orders SET admin_note = $2, updated_at = now() WHERE id = $1`, [order.id, `Amount mismatch: ${confirmed.priceAmount} ${confirmed.priceCurrency}`]);
      return { r: "mismatch" as const, id: order.id };
    }
    if (!canTransition(order.status, confirmed.status)) return { r: "ignored" as const, id: order.id };

    await c.query(
      `UPDATE orders SET status = $2, provider_payment_id = $3, amount_paid = COALESCE($4, amount_paid), paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE paid_at END,
        refund_status = CASE WHEN $2 = 'refunded' THEN 'refunded' ELSE refund_status END, updated_at = now() WHERE id = $1`,
      [order.id, confirmed.status, confirmed.paymentId, confirmed.amountPaid],
    );

    if (confirmed.status === "paid" && order.package === "recheck") {
      // Extra re-check: one more run, and links stay valid for a year after purchase (+30 days).
      await c.query(`UPDATE investigations SET rechecks_left = rechecks_left + 1, updated_at = now() WHERE id = $1`, [order.investigation_id]);
      await c.query(
        `UPDATE access_tokens SET expires_at = GREATEST(expires_at, now() + ($2 || ' days')::interval) WHERE investigation_id = $1 AND revoked_at IS NULL`,
        [order.investigation_id, String(paidAccessDays(RECHECK_ADDON.validDays))],
      );
    } else if (confirmed.status === "paid") {
      const { rows: inv } = await c.query<{ package: string | null }>(`SELECT package FROM investigations WHERE id = $1 FOR UPDATE`, [order.investigation_id]);
      if (inv[0]?.package) {
        // Already unlocked by another order: flag this one for a refund instead of charging twice.
        const { rows: first } = await c.query<{ id: string }>(`SELECT id FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package <> 'recheck' AND id <> $2 ORDER BY paid_at LIMIT 1`, [order.investigation_id, order.id]);
        await c.query(`UPDATE orders SET duplicate_of = $2, refund_status = 'requested', admin_note = 'Duplicate payment: refund required' WHERE id = $1`, [order.id, first[0]?.id ?? null]);
      } else {
        const pkg = PACKAGES[order.package as PackageId];
        await c.query(`UPDATE investigations SET package = $2, prepared_by = $3, rechecks_left = $4, updated_at = now() WHERE id = $1`, [
          order.investigation_id,
          order.package,
          order.prepared_by,
          pkg.limits.rechecks,
        ]);
        await enqueue(order.investigation_id, "full", c);
        // Keep the customer's links valid for the whole re-check entitlement (plus 30 days).
        await c.query(
          `UPDATE access_tokens SET expires_at = GREATEST(expires_at, now() + ($2 || ' days')::interval) WHERE investigation_id = $1 AND revoked_at IS NULL`,
          [order.investigation_id, String(paidAccessDays(pkg.limits.recheckWindowDays))],
        );
      }
    }
    if (confirmed.status === "refunded" && order.package === "recheck") {
      await c.query(`UPDATE investigations SET rechecks_left = GREATEST(rechecks_left - 1, 0), updated_at = now() WHERE id = $1`, [order.investigation_id]);
    } else if (confirmed.status === "refunded") {
      // A refunded order no longer grants access unless another paid report order exists.
      const { rows: other } = await c.query(`SELECT 1 FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package <> 'recheck' AND id <> $2`, [order.investigation_id, order.id]);
      if (other.length === 0) {
        await c.query(`UPDATE investigations SET package = NULL, next_recheck_at = NULL, updated_at = now() WHERE id = $1 AND package IS NOT NULL`, [order.investigation_id]);
        // Refund ends the paid entitlement: links fall back to the standard 180-day lifetime.
        await c.query(`UPDATE access_tokens SET expires_at = LEAST(expires_at, created_at + interval '180 days') WHERE investigation_id = $1`, [order.investigation_id]);
      }
    }
    return { r: "processed" as const, id: order.id };
  });
  await setResult(result.r, result.id);
  return result.r;
}
