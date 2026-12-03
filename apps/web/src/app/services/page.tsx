import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { SectionHeading } from "@/components/ui";
import { EngagementSteps, ServiceCards } from "@/components/marketing";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = {
  title: "Services",
  description: "AI visibility audits, improvement projects, monthly visibility management and enterprise strategy, from Fifty Worlds.",
};

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <SectionHeading
          eyebrow="Services"
          title={
            <>
              From first audit to <span className="serif-accent text-violet">ongoing growth.</span>
            </>
          }
          sub="Start with evidence: a self-serve AI visibility audit with a free preview. When you want the work done for you, we scope an improvement project or monthly management in a written proposal."
        />
        <div className="mt-12">
          <ServiceCards detailed />
        </div>
        <p className="mt-6 text-xs text-subtle">Prices are starting ranges in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts.</p>
      </section>

      <section id="process" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-[0.85fr_1.4fr] md:py-28">
          <div className="md:sticky md:top-28 md:self-start">
            <SectionHeading
              eyebrow="How an engagement works"
              title={
                <>
                  Measure, fix, <span className="serif-accent text-violet">measure again.</span>
                </>
              }
              sub="Every engagement uses the same buyer questions before and after, so progress is something you can check, not something we claim."
            />
          </div>
          <EngagementSteps />
        </div>
      </section>

      <section id="enquire" className="scroll-mt-24 px-3 pb-16 sm:px-4">
        <div className="space mx-auto max-w-[1400px] overflow-hidden rounded-[28px]">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-10 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="text-white">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand">Talk to us</p>
              <h2 className="mt-4 text-balance text-[2.1rem] font-medium leading-[1.05] tracking-tight sm:text-5xl">
                Tell us where you want <span className="serif-accent text-aurora">to be recommended.</span>
              </h2>
              <ol className="mt-8 space-y-4 text-sm text-white/70">
                {[
                  ["We reply by email", "with a few questions about your market and goals."],
                  ["A short call", "to agree what success looks like and which questions matter."],
                  ["A written proposal", "with fixed scope, price and timeline. Nothing starts before you approve it."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid size-6 flex-none place-items-center rounded-full border border-white/20 font-mono text-[10px] text-white/80">{i + 1}</span>
                    <p>
                      <span className="font-medium text-white">{t}</span> {d}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[24px] bg-surface p-5 shadow-[var(--shadow-float)] sm:p-8">
              <EnquiryForm initialService={typeof service === "string" ? service : ""} />
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
