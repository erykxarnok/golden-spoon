"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card } from "@/components/ui";

export function TestCheckout({ orderId, packageName, price, currency, status }: { orderId: string; packageName: string; price: number; currency: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function simulate(outcome: string) {
    setBusy(outcome);
    const res = await fetch("/api/payments/test/simulate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, outcome }) });
    const d = await res.json().catch(() => ({}));
    setBusy(null);
    setResult(res.ok ? `Webhook result: ${d.result}` : d.error ?? "Failed");
    if (res.ok && outcome === "paid") router.push(`/order/${orderId}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-[20px] border-2 border-dashed border-warn/60 bg-warn/[0.06] px-4 py-3 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-warn">Test mode: no real payment</p>
        <p className="mt-1 text-xs text-muted">This is a simulated invoice. Real deployments use the configured card (Stripe) or crypto (NOWPayments) checkout.</p>
      </div>
      <Card className="mt-6 p-8">
        <p className="text-sm text-subtle">Invoice for</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.025em]">Fifty Worlds {packageName}</h1>
        <p className="mt-4 font-display text-5xl font-black tracking-[-0.03em] tabular-nums">${price.toFixed(2)}</p>
        <p className="mt-1 text-sm text-subtle">Payable in {currency.toUpperCase()} · current status: {status}</p>
        <div className="mt-8 grid gap-2">
          <Button size="lg" onClick={() => simulate("paid")} disabled={!!busy}>
            {busy === "paid" ? "Sending signed test webhook…" : "Simulate successful payment"}
          </Button>
          <div className="grid grid-cols-3 gap-2">
            {["confirming", "partially_paid", "failed"].map((o) => (
              <Button key={o} variant="secondary" size="sm" onClick={() => simulate(o)} disabled={!!busy}>
                {o.replace("_", " ")}
              </Button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={() => simulate("expired")} disabled={!!busy}>
            Simulate expiry
          </Button>
        </div>
        {result && <p className="mt-4 text-sm text-muted" role="status">{result}</p>}
        <p className="mt-6 text-xs text-subtle">Each button sends an HMAC-signed event through the same webhook handler as real payments, including idempotency and status-transition checks.</p>
      </Card>
    </div>
  );
}
