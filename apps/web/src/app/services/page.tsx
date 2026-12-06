import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site";
import { Frame, SectionHeading } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { EngagementSteps, ServiceCards } from "@/components/marketing";
import { EnquiryForm, EnquiryFormFromUrl } from "@/components/enquiry-form";
import { freeCheckOpen } from "@/lib/free-check";

export const metadata: Metadata = {
  title: "Services",
  description: "AI visibility audits, improvement projects, monthly visibility management and enterprise strategy, from Fifty Worlds.",
};

// Static: served from the CDN and prefetched by links. The `?service=` preselection is read in the browser.
export default function ServicesPage() {
  const checkOpen = freeCheckOpen();
  return (
    <PageShell>
      <PageHero
        eyebrow="Services"
        dot="sun"
        title="From first audit to ongoing growth."
        sub="Start with evidence: a self-serve AI visibility audit with a free preview. When you want the work done for you, we scope an improvement project or monthly management in a written proposal."
      />
      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
        <Frame>
          <ServiceCards detailed />
        </Frame>
        <p className="mt-6 text-[12.5px] text-subtle">Prices are starting ranges in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts.</p>
      </section>

      <section id="process" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-4 pb-24 sm:px-6 md:pb-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="How an engagement works"
              title="Measure, fix, measure again."
              sub="Every engagement uses the same buyer questions before and after, so progress is something you can check, not something we claim."
            />
          </div>
          <Frame>
            <EngagementSteps />
          </Frame>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-4 pb-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow="Talk to us" title="Tell us where you want to be recommended." />
            <ol className="mt-8 max-w-md space-y-2">
              {[
                ["We reply by email", "with a few questions about your market and goals."],
                ["A short call", "to agree what success looks like and which questions matter."],
                ["A written proposal", "with fixed scope, price and timeline. Nothing starts before you approve it."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3 rounded-[12px] bg-surface-2 px-4 py-3 text-[14px] leading-relaxed text-muted">
                  <span className="grid size-6 flex-none place-items-center rounded-[7px] bg-white font-display text-[12.5px] text-fg ring-1 ring-line">{i + 1}</span>
                  <p>
                    <span className="font-display text-fg">{t}</span> {d}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <Frame>
            <div className="rounded-[var(--radius-card)] bg-surface p-5 text-fg ring-1 ring-line sm:p-8">
              <Suspense fallback={<EnquiryForm checkOpen={checkOpen} />}>
                <EnquiryFormFromUrl checkOpen={checkOpen} />
              </Suspense>
            </div>
          </Frame>
        </div>
      </section>
    </PageShell>
  );
}
