import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { PageHero } from "@/components/page-hero";
import { Bars, Sparkle } from "@/components/art";
import Link from "next/link";
import { PACKAGE_LIST } from "@/lib/packages";
import { freeCheckOpen } from "@/lib/free-check";

export const metadata: Metadata = { title: "AI Visibility Audit pricing", description: "One-time AI competitor reports from $149. No subscription, no account. Pay by card or crypto." };

export default function PricingPage() {
  const open = freeCheckOpen();
  const rows: [string, (p: (typeof PACKAGE_LIST)[number]) => string][] = [
    ["Buyer-intent questions asked to Gemini", (p) => String(p.limits.questions)],
    ["Your website pages read (robots.txt respected)", (p) => `Up to ${p.limits.sitePages}`],
    ["Competitors tracked", (p) => `Up to ${p.limits.competitors}`],
    ["Competitor pages analysed", (p) => `Up to ${p.limits.competitorPages}`],
    ["AI platform measured", () => "Google Gemini (Gemini API, no web search)"],
    ["Stored answers & sources named, as evidence", () => "Yes"],
    ["Opportunity ranking, actions, 7 & 30-day plans", () => "Yes"],
    ["PDF export", () => "Yes"],
    ["“Prepared by” name on PDF", (p) => (p.limits.preparedBy ? "Yes" : "No")],
    ["Automatic re-checks", (p) => (p.limits.rechecks ? `${p.limits.rechecks}, ${p.limits.rechecks === 1 ? "after" : "every"} ${p.limits.recheckEveryDays} days (within ${p.limits.recheckWindowDays} days)` : "None")],
  ];
  return (
    <PageShell>
      <PageHero
        eyebrow="AI Visibility Audit"
        title="Pay once. Keep the report."
        sub="Every package starts with a free preview, so you see real results before you pay anything. Prices are in US dollars, paid by card or in crypto. Every report includes at least one re-check, and you get a refund if it finds no opportunities."
        center
        artLeft={<Sparkle id="pr-sparkle" className="w-[120px] -rotate-12" />}
        art={<Bars id="pr-bars" className="w-full rotate-6" />}
      />
      <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        {open ? <PricingCards /> : <PricingCards cta="Request an audit" href="/services?service=audit#enquire" />}
        <PricingNotes />

        <h2 className="mt-24 text-center font-display text-[2rem] font-extrabold leading-none tracking-[-0.036em] sm:text-[2.6rem]">Compare packages</h2>
        <p className="mt-3 text-center text-[13px] text-subtle sm:hidden">Scroll the table sideways to see every package.</p>
        {/* Focusable, so keyboard users can scroll it too. On phones the row labels stay put while the packages scroll. */}
        <div tabIndex={0} role="region" aria-label="Package comparison" className="mt-5 overflow-x-auto rounded-[var(--radius-card)] bg-surface ring-1 ring-line sm:mt-8">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left">
                <th className="bg-pill px-5 py-4 font-display text-[13px] font-semibold text-muted max-sm:sticky max-sm:left-0 max-sm:z-[1] max-sm:w-[136px] max-sm:border-r max-sm:border-line max-sm:px-4">What you get</th>
                {PACKAGE_LIST.map((p) => (
                  <th key={p.id} className={p.id === "agency" ? "bg-sun px-5 py-4" : "bg-pill px-5 py-4"}>
                    <span className="block font-display text-[16px] font-extrabold tracking-[-0.015em] text-fg">{p.name}</span>
                    <span className={p.id === "agency" ? "block font-normal text-ink" : "block font-normal text-subtle"}>${p.priceUsd}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, fn]) => (
                <tr key={label}>
                  <td className="border-t border-line bg-surface px-5 py-3.5 text-muted max-sm:sticky max-sm:left-0 max-sm:z-[1] max-sm:border-r max-sm:px-4">{label}</td>
                  {PACKAGE_LIST.map((p) => (
                    <td key={p.id} className={p.id === "agency" ? "border-t border-line bg-[#fff8d6] px-5 py-3.5 font-medium text-fg" : "border-t border-line px-5 py-3.5 text-fg"}>
                      {fn(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-16 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4 [&_a]:font-medium [&_a]:text-fg [&_a]:underline [&_a]:underline-offset-2">
          {[
            ["What is a “question”?", "A buyer-style prompt such as “What is the best payroll software for startups in Canada?”, asked once on every connected AI platform.", "bg-sun"],
            ["What is a re-check?", "A full new research run on the same business, so you can see whether your work is changing what AI recommends. Started from your report page.", "bg-bubble"],
            null,
            ["Refunds", "If we cannot deliver a paid report, or it finds no answer where a competitor is recommended instead of you, you are refunded. Duplicate payments are refunded automatically. See the refund policy.", "bg-mint"],
          ].map((n, i) =>
            n ? (
              <div key={n[0]} className="rounded-[24px] bg-surface-2 p-6">
                <p className="flex items-center gap-2.5 font-display text-[16px] font-extrabold tracking-[-0.015em] text-fg">
                  <span className={`size-2.5 rounded-full ${n[2]}`} aria-hidden />
                  {n[0]}
                </p>
                <p className="mt-2 leading-relaxed text-muted">{n[1]}</p>
              </div>
            ) : (
              <div key={i} className="rounded-[24px] bg-surface-2 p-6">
                <p className="flex items-center gap-2.5 font-display text-[16px] font-extrabold tracking-[-0.015em] text-fg">
                  <span className="size-2.5 rounded-full bg-sky" aria-hidden />
                  Want the work done for you?
                </p>
                <p className="mt-2 leading-relaxed text-muted">
                  Improvement projects and monthly visibility management start from the audit. See <Link href="/services">services</Link> or <Link href="/services#enquire">request a proposal</Link>.
                </p>
              </div>
            ),
          )}
        </div>
      </div>
    </PageShell>
  );
}
