import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { FaqList } from "@/components/faq-list";
import { ButtonLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = { title: "FAQ", description: "How Fifty Worlds measures AI recommendations, what the reports contain, and how payment works." };

export default function FaqPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading eyebrow="FAQ" title={<>Frequently asked <span className="serif-accent text-violet">questions</span></>} />
        <div className="mt-10">
          <FaqList />
        </div>
        <div className="mt-12 flex flex-col items-start gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">The fastest way to understand it is to see your own results.</p>
          <ButtonLink href="/investigate">Start free preview</ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
