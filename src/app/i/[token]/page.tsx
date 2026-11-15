import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site";
import { getState } from "@/lib/investigations";
import { resolveToken } from "@/lib/tokens";
import { InvestigationView } from "./view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your investigation", robots: { index: false, follow: false } };

export default async function InvestigationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = await resolveToken(token);
  if (!id) notFound();
  const state = await getState(id);
  if (!state) notFound();
  return (
    <PageShell>
      <InvestigationView token={token} initial={state} />
    </PageShell>
  );
}
