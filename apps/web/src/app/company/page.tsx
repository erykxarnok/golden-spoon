import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, SectionHeading } from "@/components/ui";
import { primaryCta } from "@/lib/free-check";
import { AskAiBubbles, Segments, SeoComparison } from "@/components/marketing";

export const metadata: Metadata = {
  title: "Company",
  description: "Fifty Worlds is an AI visibility and brand intelligence company. We help brands become visible, trusted and recommended in the age of AI.",
};

const VISION = [
  { k: "Fifty Worlds Agency", d: "Client services and execution: audits, improvement projects and ongoing management.", now: true },
  { k: "Fifty Worlds Intelligence", d: "AI visibility data, research and competitive intelligence, built from the answers we measure over time." },
  { k: "Fifty Worlds Technology", d: "A proprietary monitoring and optimisation platform, built from the workflows that prove repeatable." },
];

const PRINCIPLES = [
  { t: "Evidence before opinion", d: "Every answer we report is stored with its platform, model, date and sources. Every claim is labelled as observed, calculated, interpretation or recommendation." },
  { t: "Honest about limits", d: "No one can guarantee what an AI platform will say. We improve the signals AI relies on and measure the result with the same questions." },
  { t: "Official sources only", d: "We ask Google Gemini through its official API and read public pages with a clearly identified crawler that follows robots.txt. No scraping behind logins." },
];

export default function CompanyPage() {
  const cta = primaryCta();
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-6 sm:pt-20">
        <p className="text-[13px] font-medium text-accent">About Fifty Worlds</p>
        <h1 className="mt-5 max-w-4xl text-[2.6rem] font-medium leading-[1.02] tracking-[-0.04em] sm:text-6xl">We help brands become visible in the age of AI.</h1>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div className="space-y-5 text-[17px] leading-relaxed text-muted">
            <p className="text-xl leading-relaxed text-fg">
              Our mission is simple: help businesses become visible, recognised, trusted and recommended wherever people search for information, especially through AI.
            </p>
            <p>Earlier, people searched Google, opened websites and compared businesses themselves. Now they increasingly ask AI, and AI tools such as ChatGPT, Claude, Gemini and Perplexity recommend businesses directly. Our measurement starts with Google Gemini.</p>
            <p>When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It doesn’t show up in your analytics. Fifty Worlds exists to make that visible, and to fix it.</p>
          </div>
          <AskAiBubbles />
        </div>
      </section>

      <section className="border-t border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
          <SectionHeading
            eyebrow="What makes us different"
            title="Not another SEO agency."
            sub="We help businesses understand and improve how AI assistants find, describe and recommend them, starting with Google Gemini."
          />
          <div className="mt-12">
            <SeoComparison />
          </div>
        </div>
      </section>

      <section className="px-3 pt-3 sm:px-4">
        <div className="space dark-panel mx-auto max-w-[1400px] overflow-hidden rounded-[24px] text-white">
          <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 md:py-24">
            <p className="text-[13px] font-medium text-brand">The bigger vision</p>
            <h2 className="mt-4 max-w-3xl text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] sm:text-[2.75rem]">
              From agency to <span className="text-white/45">intelligence company.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-white/65">A long-term direction, built in order. Each stage earns the next: client work produces the data, and repeatable work becomes software.</p>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {VISION.map((v, i) => (
                <li key={v.k} className={`relative rounded-2xl border p-6 ${v.now ? "border-brand/30 bg-white/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-white/50">Stage {i + 1}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${v.now ? "border border-brand/40 text-brand" : "border border-white/15 text-white/55"}`}>{v.now ? "Now" : "Later"}</span>
                  </div>
                  <p className="mt-6 text-lg font-medium tracking-tight">{v.k}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{v.d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-2xl text-sm leading-relaxed text-white/55">
              <span className="text-white">Why “Fifty Worlds”?</span> Every AI assistant is its own world, with its own shortlist, and the answers change with each question and country. You can win one world and be invisible in the next. We map them one by one.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
        <SectionHeading eyebrow="How we work" title="Principles" />
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.t} className="bg-surface p-6">
              <p className="text-lg font-medium tracking-tight">{p.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-20">
          <SectionHeading eyebrow="Who we work with" title="Businesses where being recommended matters" />
          <div className="mt-10">
            <Segments />
          </div>
        </div>
        <div className="mt-16 flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">See where you stand today, then decide what to do about it.</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={cta.href}>
              {cta.label} <Arrow />
            </ButtonLink>
            <ButtonLink href="/services#enquire" variant="secondary">
              Talk to us
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
