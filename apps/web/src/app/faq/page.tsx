import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { FaqList } from "@/components/faq-list";
import { Arrow, ButtonLink, SectionHeading } from "@/components/ui";
import { freeCheckOpen } from "@/lib/free-check";

export const metadata: Metadata = { title: "FAQ", description: "How Fifty Worlds measures AI recommendations, what the reports contain, and how payment works." };

export default function FaqPage() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
        <SectionHeading as="h1" eyebrow="FAQ" title="Frequently asked questions" />
        <div className="mt-10">
          <FaqList />
        </div>
        <div className="mt-12 flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">{open ? "The fastest way to understand it is to see your own results." : "Still have a question? Tell us about your business and we’ll answer it."}</p>
          {open ? (
            <ButtonLink href="/investigate" className="flex-none">
              Start free preview <Arrow />
            </ButtonLink>
          ) : (
            <ButtonLink href="/services#enquire" className="flex-none">
              Talk to us <Arrow />
            </ButtonLink>
          )}
        </div>
      </div>
    </PageShell>
  );
}
