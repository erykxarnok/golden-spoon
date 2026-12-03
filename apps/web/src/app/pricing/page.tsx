import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { SectionHeading } from "@/components/ui";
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
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <SectionHeading as="h1" eyebrow="AI Visibility Audit" title="Pay once. Keep the report." sub="Every package starts with a free preview, so you see real results before you pay anything. Prices are in US dollars, paid by card or in crypto. Every report includes at least one re-check, and you get a refund if it finds no opportunities." center />
        <div className="mt-14">
          {open ? <PricingCards /> : <PricingCards cta="Request an audit" href="/services?service=audit#enquire" />}
          <PricingNotes />
        </div>
        <div className="mt-20 overflow-x-auto rounded-2xl border border-line bg-surface">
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
        <div className="mx-auto mt-16 grid max-w-5xl gap-8 text-sm sm:grid-cols-2 lg:grid-cols-4 [&_a]:underline [&_a]:underline-offset-2">
          <div>
            <p className="font-medium">What is a “question”?</p>
            <p className="mt-2 text-muted">A buyer-style prompt such as “What is the best payroll software for startups in Canada?”, asked once on every connected AI platform.</p>
          </div>
          <div>
            <p className="font-medium">What is a re-check?</p>
            <p className="mt-2 text-muted">A full new research run on the same business, so you can see whether your work is changing what AI recommends. Started from your report page.</p>
          </div>
          <div>
            <p className="font-medium">Want the work done for you?</p>
            <p className="mt-2 text-muted">
              Improvement projects and monthly visibility management start from the audit. See <Link href="/services">services</Link> or <Link href="/services#enquire">request a proposal</Link>.
            </p>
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
