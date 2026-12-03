import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { OrderReturn } from "./return";

export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ orderId: string }>; searchParams: Promise<{ cancelled?: string }> }) {
  const { orderId } = await params;
  const { cancelled } = await searchParams;
  return (
    <PageShell>
      <OrderReturn orderId={orderId} cancelled={cancelled === "1"} />
    </PageShell>
  );
}
