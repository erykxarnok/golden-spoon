import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { SectionHeading } from "@/components/ui";
import { PACKAGE_LIST } from "@/lib/packages";

export const metadata: Metadata = { title: "Pricing", description: "One-time AI competitor reports from $149. No subscription, no account. Pay by card or crypto." };

export default function PricingPage() {
  const rows: [string, (p: (typeof PACKAGE_LIST)[number]) => string][] = [
    ["Buyer-intent questions per platform", (p) => String(p.limits.questions)],
    ["Competitors tracked", (p) => `Up to ${p.limits.competitors}`],
    ["Competitor pages analysed", (p) => `Up to ${p.limits.competitorPages}`],
    ["AI platforms", () => "All connected (ChatGPT, Claude, Gemini, Perplexity)"],
    ["Stored answers & citations as evidence", () => "Yes"],
    ["Opportunity ranking, actions, 7 & 30-day plans", () => "Yes"],
    ["PDF export", () => "Yes"],
    ["“Prepared by” name on PDF", (p) => (p.limits.preparedBy ? "Yes" : "No")],
    ["Re-check runs", (p) => (p.limits.rechecks ? `${p.limits.rechecks} within ${p.limits.recheckWindowDays} days` : "None")],
  ];
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading eyebrow="Pricing" title={<>Pay once. <span className="serif-accent text-violet">Keep the report.</span></>} sub="Every package starts with a free preview, so you see real results before you pay anything. Prices are in US dollars, paid by card or in crypto. Every report includes at least one re-check, and you get a refund if it finds no opportunities." center />
        <div className="mt-14">
          <PricingCards />
          <PricingNotes />
        </div>
        <div className="mt-20 overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-surface-2">
              <tr className="text-left">
                <th className="px-5 py-4 font-medium text-subtle">Compare packages</th>
                {PACKAGE_LIST.map((p) => (
                  <th key={p.id} className="px-5 py-4 font-semibold">
                    {p.name}
                    <span className="block font-normal text-subtle">${p.priceUsd}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, fn]) => (
                <tr key={label} className="border-t border-line">
                  <td className="px-5 py-3.5 text-muted">{label}</td>
                  {PACKAGE_LIST.map((p) => (
                    <td key={p.id} className="px-5 py-3.5">
                      {fn(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mx-auto mt-16 grid max-w-4xl gap-8 text-sm md:grid-cols-3">
          <div>
            <p className="font-medium">What is a “question”?</p>
            <p className="mt-2 text-muted">A buyer-style prompt such as “What is the best payroll software for startups in Canada?”, asked once on every connected AI platform.</p>
          </div>
          <div>
            <p className="font-medium">What is a re-check?</p>
            <p className="mt-2 text-muted">A full new research run on the same business, so you can see whether your work is changing what AI recommends. Started from your report page.</p>
          </div>
          <div>
            <p className="font-medium">Refunds</p>
            <p className="mt-2 text-muted">If we cannot deliver a paid report, or it finds no answer where a competitor is recommended instead of you, you are refunded. Duplicate payments are refunded automatically. See the refund policy.</p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
