import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, StatusPill, Td, Th, requireAdmin } from "@/components/admin";
import { Card } from "@/components/ui";
import { q } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; refund?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.status && /^[a-z_]+$/.test(sp.status) ? sp.status : null;
  const orders = await q<{
    id: string;
    investigation_id: string;
    business_name: string;
    package: string;
    price_usd: string;
    pay_currency: string;
    provider: string;
    test_mode: boolean;
    status: string;
    refund_status: string;
    provider_payment_id: string | null;
    amount_paid: string | null;
    duplicate_of: string | null;
    admin_note: string | null;
    created_at: Date;
    paid_at: Date | null;
  }>(
    `SELECT o.*, i.business_name FROM orders o JOIN investigations i ON i.id = o.investigation_id
     WHERE ($1::text IS NULL OR o.status = $1) AND ($2::boolean IS NOT TRUE OR o.refund_status IN ('requested','processing'))
     ORDER BY o.created_at DESC LIMIT 200`,
    [status, sp.refund === "open"],
  );
  const events = await q<{ id: string; provider: string; event_key: string; signature_valid: boolean; result: string | null; received_at: Date }>(
    `SELECT id, provider, event_key, signature_valid, result, received_at FROM payment_events ORDER BY received_at DESC LIMIT 30`,
  );
  const back = `/admin/orders${status ? `?status=${status}` : ""}`;
  const filters = ["all", "pending", "waiting", "confirming", "partially_paid", "paid", "failed", "expired", "refunded"];

  return (
    <AdminShell active="/admin/orders" msg={sp.msg}>
      <h1 className="font-display text-[2rem] font-extrabold leading-tight tracking-[-0.03em]">Orders & payments</h1>
      <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
        {filters.map((f) => (
          <Link key={f} href={f === "all" ? "/admin/orders" : `/admin/orders?status=${f}`} className={`rounded-full border px-2.5 py-1 ${(status ?? "all") === f ? "border-ink bg-ink text-white" : "border-line-strong text-muted hover:text-fg"}`}>
            {f}
          </Link>
        ))}
        <Link href="/admin/orders?refund=open" className={`rounded-full border px-2.5 py-1 ${sp.refund === "open" ? "border-warn text-warn" : "border-line-strong text-muted"}`}>
          open refunds
        </Link>
      </div>

      <Card className="mt-4 overflow-x-auto p-2">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <Th>Created</Th>
              <Th>Business</Th>
              <Th>Package</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Payment ref</Th>
              <Th>Refund</Th>
              <Th>Note</Th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <Td className="text-subtle">
                  {o.created_at.toISOString().slice(0, 16).replace("T", " ")}
                  <span className="block font-mono text-[10px]">{o.id}</span>
                </Td>
                <Td>
                  <Link href={`/admin/investigations/${o.investigation_id}`} className="underline underline-offset-2">
                    {o.business_name}
                  </Link>
                </Td>
                <Td>{o.package}</Td>
                <Td>
                  ${Number(o.price_usd)} <span className="text-subtle">{o.pay_currency}</span>
                  {o.test_mode && <span className="ml-1 text-xs text-warn">TEST</span>}
                  {o.amount_paid && <span className="block text-xs text-subtle">paid {o.amount_paid}</span>}
                </Td>
                <Td>
                  <StatusPill s={o.status} />
                  {o.duplicate_of && <span className="block text-xs text-warn">duplicate</span>}
                </Td>
                <Td className="font-mono text-xs text-subtle">{o.provider_payment_id ?? "–"}</Td>
                <Td>
                  <form method="post" action="/api/admin/actions" className="flex items-center gap-1.5">
                    <input type="hidden" name="action" value="refund_status" />
                    <input type="hidden" name="orderId" value={o.id} />
                    <input type="hidden" name="back" value={back} />
                    <select name="refundStatus" defaultValue={o.refund_status} className="rounded-full border border-field bg-surface px-2 py-1 text-xs" aria-label="Refund status">
                      {["none", "requested", "processing", "refunded", "denied"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <button className="rounded-full border border-line-strong px-2.5 py-1 text-xs hover:bg-surface-2">Save</button>
                  </form>
                </Td>
                <Td className="max-w-xs text-xs text-subtle">
                  <span className="block truncate">{o.admin_note ?? ""}</span>
                  {o.provider === "stripe" && o.status === "paid" && !["processing", "refunded"].includes(o.refund_status) && (
                    <form method="post" action="/api/admin/actions" className="mt-1">
                      <input type="hidden" name="action" value="stripe_refund" />
                      <input type="hidden" name="orderId" value={o.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="rounded border border-danger/40 px-2 py-0.5 text-[11px] text-danger hover:bg-surface-2">Refund via Stripe</button>
                    </form>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-4 text-sm text-subtle">No orders.</p>}
      </Card>
      <p className="mt-2 text-xs text-subtle">Setting a refund to “refunded” marks the order refunded and removes report access unless another paid order exists. Send the actual crypto refund from your payment provider or wallet first.</p>

      <Card className="mt-8 overflow-x-auto p-2">
        <h2 className="px-3 pt-3 font-display text-[17px] font-bold tracking-[-0.015em]">Webhook deliveries</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr>
              <Th>Received</Th>
              <Th>Provider</Th>
              <Th>Event</Th>
              <Th>Signature</Th>
              <Th>Result</Th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <Td className="text-subtle">{e.received_at.toISOString().slice(0, 19).replace("T", " ")}</Td>
                <Td>{e.provider}</Td>
                <Td className="font-mono text-xs">{e.event_key.slice(0, 60)}</Td>
                <Td>{e.signature_valid ? <StatusPill s="ok" /> : <StatusPill s="error" />}</Td>
                <Td>{e.result ?? "–"}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AdminShell>
  );
}
