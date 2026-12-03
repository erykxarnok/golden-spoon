"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, Notice, btnClass } from "@/components/ui";

const LABEL: Record<string, string> = {
  pending: "Waiting for payment",
  waiting: "Waiting for payment",
  confirming: "Payment detected, confirming on the blockchain",
  partially_paid: "Partial payment received",
  paid: "Payment confirmed",
  failed: "Payment failed",
  expired: "Invoice expired",
  refunded: "Refunded",
};

// Provider return page. The private report link never goes to the payment processor; we look it up
// in this browser's storage (written at checkout) instead.
export function OrderReturn({ orderId, cancelled }: { orderId: string; cancelled: boolean }) {
  const [status, setStatus] = useState<string | null>(null);
  const [testMode, setTestMode] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    try {
      const map = JSON.parse(localStorage.getItem("sms:orders") ?? "{}");
      if (typeof map[orderId] === "string") setToken(map[orderId]);
    } catch {
      /* storage unavailable */
    }
    let stop = false;
    const tick = async () => {
      const res = await fetch(`/api/order/${orderId}`, { cache: "no-store" }).catch(() => null);
      if (!res) return;
      if (res.status === 404) return setNotFound(true);
      const d = await res.json();
      setStatus(d.status);
      setTestMode(d.testMode);
      if (!stop && !["paid", "failed", "expired", "refunded"].includes(d.status)) setTimeout(tick, 5000);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [orderId]);

  if (notFound)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <Notice tone="danger" title="Order not found">Check the link from your payment confirmation.</Notice>
      </div>
    );

  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <Card className="p-8">
        <p className="text-sm text-subtle">Order {orderId.slice(0, 8)}{testMode ? " · TEST MODE" : ""}</p>
        <h1 className="mt-2 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.03em]">{cancelled && status !== "paid" ? "Payment not completed" : status ? LABEL[status] ?? status : "Checking payment…"}</h1>
        <p className="mt-3 text-sm text-muted">
          {status === "paid"
            ? "Your full report is being generated. It usually takes 5 to 20 minutes."
            : status === "partially_paid"
              ? "The amount received is lower than the invoice. Complete the payment from the invoice page or contact support with your order ID."
              : status === "failed" || status === "expired"
                ? "No report was unlocked. You can start a new checkout from your investigation page."
                : "This page updates automatically. Blockchain confirmations can take a few minutes."}
        </p>
        <div className="mt-6">
          {token ? (
            <Link href={`/i/${token}`} className={btnClass({ size: "lg" })}>
              Go to my investigation
            </Link>
          ) : (
            <p className="text-sm text-subtle">Open your private investigation link (the one you saved before checkout) to see your report. Lost it? Contact support with your order ID: <span className="font-mono">{orderId}</span></p>
          )}
        </div>
      </Card>
    </div>
  );
}
