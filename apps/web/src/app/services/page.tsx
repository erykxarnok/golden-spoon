import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site";
import { SectionHeading } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { Medal, Sparkle } from "@/components/art";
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
        art={<Medal id="sv-medal" className="mx-auto w-[64%] rotate-[10deg]" />}
      />
      <section className="mx-auto max-w-[1240px] px-4 pb-20 sm:px-6">
        <ServiceCards detailed />
        <p className="mt-6 text-xs text-subtle">Prices are starting ranges in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts.</p>
      </section>

      <section id="process" className="scroll-mt-20 px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-surface-3">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-20 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:py-28">
            <div className="md:sticky md:top-28 md:self-start">
              <SectionHeading
                eyebrow="How an engagement works"
                dot="mint"
                title="Measure, fix, measure again."
                sub="Every engagement uses the same buyer questions before and after, so progress is something you can check, not something we claim."
              />
            </div>
            <EngagementSteps />
          </div>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-20 px-2 pb-4 pt-3 sm:px-3">
        <div className="space dark-panel relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] sm:rounded-[var(--radius-panel)]">
          <div className="relative mx-auto grid max-w-[1240px] gap-10 px-4 py-16 sm:px-10 md:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div className="text-white">
              <p data-eyebrow className="mb-5 inline-flex h-8 items-center gap-2 rounded-full bg-white/10 px-3.5 font-display text-[13px] font-semibold tracking-[-0.01em] text-white">
                <span className="size-2 rounded-full bg-sun" aria-hidden />
                Talk to us
              </p>
              <h2 className="font-display text-[2.3rem] font-medium leading-[0.98] tracking-[-0.02em] sm:text-[3.25rem]">
                Tell us where you want <span className="text-sun">to be recommended.</span>
              </h2>
              <ol className="mt-10 space-y-5 text-[15px] text-white/75">
                {[
                  ["We reply by email", "with a few questions about your market and goals."],
                  ["A short call", "to agree what success looks like and which questions matter."],
                  ["A written proposal", "with fixed scope, price and timeline. Nothing starts before you approve it."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className={`grid size-9 flex-none place-items-center rounded-full font-display text-[15px] font-medium text-ink ${["bg-sun", "bg-bubble", "bg-mint"][i]}`}>{i + 1}</span>
                    <p className="pt-1.5">
                      <span className="font-display font-medium text-white">{t}</span> {d}
                    </p>
                  </li>
                ))}
              </ol>
              <Sparkle id="sv-sparkle" className="pointer-events-none mt-12 hidden w-20 -rotate-12 lg:block" />
            </div>
            <div className="rounded-[var(--radius-card)] bg-surface p-5 text-fg shadow-[var(--shadow-float)] sm:p-8">
              <Suspense fallback={<EnquiryForm checkOpen={checkOpen} />}>
                <EnquiryFormFromUrl checkOpen={checkOpen} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
