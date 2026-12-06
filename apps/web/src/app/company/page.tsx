import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, CtaBand, Frame, SectionHeading } from "@/components/ui";
import { primaryCta } from "@/lib/free-check";
import { AskAiBubbles, Segments, SeoComparison } from "@/components/marketing";
import { PageHero } from "@/components/page-hero";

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
      <PageHero
        eyebrow="About Fifty Worlds"
        dot="sky"
        title="We help brands become visible in the age of AI."
      />

      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div className="space-y-5 text-[17px] leading-relaxed text-muted">
            <p className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.005em] text-fg">
              Our mission is simple: help businesses become visible, recognised, trusted and recommended wherever people search for information, especially through AI.
            </p>
            <p>Earlier, people searched Google, opened websites and compared businesses themselves. Now they increasingly ask AI, and AI tools such as ChatGPT, Claude, Gemini and Perplexity recommend businesses directly. Our measurement starts with Google Gemini.</p>
            <p>When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It doesn’t show up in your analytics. Fifty Worlds exists to make that visible, and to fix it.</p>
          </div>
          <Frame className="grid place-items-center p-5 sm:p-10">
            <AskAiBubbles />
          </Frame>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
          <SectionHeading
            eyebrow="What makes us different"
            title="Not another SEO agency."
            sub="We help businesses understand and improve how AI assistants find, describe and recommend them, starting with Google Gemini."
          />
          <Frame>
            <SeoComparison />
          </Frame>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
        <SectionHeading
          eyebrow="The bigger vision"
          title={
            <>
              From agency to
              <br className="hidden sm:block" /> intelligence company.
            </>
          }
          aside={<p className="max-w-lg">A long-term direction, built in order. Each stage earns the next: client work produces the data, and repeatable work becomes software.</p>}
        />
        <Frame className="mt-12">
          <ol className="grid gap-3 md:grid-cols-3">
            {VISION.map((v, i) => (
              <li key={v.k} className={`relative rounded-[16px] bg-surface p-6 ${v.now ? "shadow-[var(--shadow-float)] ring-2 ring-ink" : "ring-1 ring-line"}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-subtle">Stage {i + 1}</span>
                  <span className={`inline-flex h-6 items-center rounded-[7px] px-2.5 text-[12px] font-medium ${v.now ? "bg-ink text-white" : "bg-pill text-muted"}`}>{v.now ? "Now" : "Later"}</span>
                </div>
                <h3 className="mt-8 font-display text-[1.3rem] leading-tight tracking-[-0.005em]">{v.k}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.d}</p>
              </li>
            ))}
          </ol>
        </Frame>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          <span className="font-display text-fg">Why “Fifty Worlds”?</span> Every AI assistant is its own world, with its own shortlist, and the answers change with each question and country. You can win one world and be invisible in the next. We map them one by one.
        </p>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
        <SectionHeading eyebrow="How we work" title="Principles." />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <div key={p.t} className="rounded-[var(--radius-card)] bg-surface-2 p-7 text-fg">
              <span className="grid size-8 place-items-center rounded-[8px] bg-white font-display text-[14px] ring-1 ring-line">{i + 1}</span>
              <h3 className="mt-8 font-display text-[1.25rem] leading-tight tracking-[-0.005em]">{p.t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-24">
          <SectionHeading eyebrow="Who we work with" title="Businesses where being recommended matters." />
          <div className="mt-10">
            <Segments />
          </div>
        </div>
        <CtaBand text="See where you stand today, then decide what to do about it.">
          <ButtonLink href={cta.href} size="lg">
            {cta.label} <Arrow />
          </ButtonLink>
          <ButtonLink href="/services#enquire" variant="outline" size="lg">
            Talk to us <Arrow />
          </ButtonLink>
        </CtaBand>
      </section>
    </PageShell>
  );
}
