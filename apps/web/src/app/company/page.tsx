import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { ButtonLink, SectionHeading } from "@/components/ui";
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
  { t: "Official sources only", d: "We query AI platforms through their official APIs and read public pages with a clearly identified crawler. No scraping behind logins." },
];

export default function CompanyPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">AI visibility · Brand intelligence · Growth</p>
        <h1 className="mt-5 max-w-4xl text-balance text-[2.6rem] font-medium leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
          We help brands become visible <span className="serif-accent text-violet">in the age of AI.</span>
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div className="space-y-5 text-[17px] leading-relaxed text-muted">
            <p className="text-xl leading-relaxed text-fg">
              Our mission is simple: help businesses become visible, recognised, trusted and recommended wherever people search for information, especially through AI.
            </p>
            <p>Earlier, people searched Google, opened websites and compared businesses themselves. Now they increasingly ask AI, and AI tools such as ChatGPT, Claude, Gemini and Perplexity recommend businesses directly.</p>
            <p>When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It doesn’t show up in your analytics. Fifty Worlds exists to make that visible, and to fix it.</p>
          </div>
          <AskAiBubbles />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <SectionHeading
            eyebrow="What makes us different"
            title={
              <>
                Not another <span className="serif-accent text-violet">SEO agency.</span>
              </>
            }
            sub="We help businesses understand and improve how they are discovered, represented, cited and recommended across AI-powered discovery platforms."
          />
          <div className="mt-12">
            <SeoComparison />
          </div>
        </div>
      </section>

      <section className="px-3 sm:px-4">
        <div className="space mx-auto max-w-[1400px] overflow-hidden rounded-[28px] text-white">
          <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 md:py-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand">The bigger vision</p>
            <h2 className="mt-4 max-w-3xl text-balance text-[2.1rem] font-medium leading-[1.05] tracking-tight sm:text-5xl">
              From agency to <span className="serif-accent text-aurora">intelligence company.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-white/65">A long-term direction, built in order. Each stage earns the next: client work produces the data, and repeatable work becomes software.</p>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {VISION.map((v, i) => (
                <li key={v.k} className={`relative rounded-2xl border p-6 ${v.now ? "border-brand/40 bg-brand/[0.08]" : "border-white/10 bg-white/[0.04]"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-white/50">Stage {i + 1}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${v.now ? "bg-brand text-brand-ink" : "border border-white/15 text-white/55"}`}>{v.now ? "Now" : "Later"}</span>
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

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <SectionHeading eyebrow="How we work" title="Principles" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.t} className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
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
        <div className="mt-16 flex flex-col items-start gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">See where you stand today, then decide what to do about it.</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/investigate" variant="brand">
              Free AI visibility check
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
