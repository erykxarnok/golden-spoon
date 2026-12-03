import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site";
import { q1 } from "@/lib/db";
import { testPaymentsAllowed } from "@/lib/payments/provider";
import { orderPackageName, type OrderPackage } from "@/lib/packages";
import { TestCheckout } from "./checkout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Test checkout", robots: { index: false, follow: false } };

// Test-mode invoice page. Only exists when PAYMENT_PROVIDER=test and test payments are allowed.
export default async function TestPayPage({ params }: { params: Promise<{ orderId: string }> }) {
  if (!testPaymentsAllowed()) notFound();
  const { orderId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) notFound();
  const order = await q1<{ id: string; package: OrderPackage; price_usd: string; pay_currency: string; status: string; provider: string }>(`SELECT id, package, price_usd, pay_currency, status, provider FROM orders WHERE id = $1`, [orderId]);
  if (!order || order.provider !== "test") notFound();
  return (
    <PageShell>
      <TestCheckout orderId={order.id} packageName={orderPackageName(order.package)} price={Number(order.price_usd)} currency={order.pay_currency} status={order.status} />
    </PageShell>
  );
}
