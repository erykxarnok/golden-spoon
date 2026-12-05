import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, CtaBand, SectionHeading } from "@/components/ui";
import { primaryCta } from "@/lib/free-check";
import { AskAiBubbles, Segments, SeoComparison } from "@/components/marketing";
import { PageHero } from "@/components/page-hero";
import { Mascot, MiniPlanet } from "@/components/art";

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
        art={<Mascot id="co-orbi" className="w-full" />}
      />

      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div className="space-y-5 text-[17px] leading-relaxed text-muted">
            <p className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.01em] text-fg">
              Our mission is simple: help businesses become visible, recognised, trusted and recommended wherever people search for information, especially through AI.
            </p>
            <p>Earlier, people searched Google, opened websites and compared businesses themselves. Now they increasingly ask AI, and AI tools such as ChatGPT, Claude, Gemini and Perplexity recommend businesses directly. Our measurement starts with Google Gemini.</p>
            <p>When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It doesn’t show up in your analytics. Fifty Worlds exists to make that visible, and to fix it.</p>
          </div>
          <AskAiBubbles />
        </div>
      </section>

      <section className="px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-surface-3">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
            <SectionHeading
              eyebrow="What makes us different"
              dot="bubble"
              title="Not another SEO agency."
              sub="We help businesses understand and improve how AI assistants find, describe and recommend them, starting with Google Gemini."
            />
            <SeoComparison />
          </div>
        </div>
      </section>

      <section className="px-2 pt-3 sm:px-3">
        <div className="space dark-panel relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] text-white sm:rounded-[var(--radius-panel)]">
          <MiniPlanet id="co-planet" tone="tangerine" className="pointer-events-none absolute right-6 top-10 w-24 rotate-6 sm:right-12 sm:w-36" />
          <div className="relative mx-auto max-w-[1240px] px-6 py-20 sm:px-10 md:py-24">
            <p data-eyebrow className="mb-5 inline-flex h-8 items-center gap-2 rounded-full bg-white/10 px-3.5 font-display text-[13px] font-semibold tracking-[-0.01em] text-white">
              <span className="size-2 rounded-full bg-sun" aria-hidden />
              The bigger vision
            </p>
            <h2 className="max-w-3xl font-display text-[2.3rem] font-medium leading-[0.98] tracking-[-0.02em] sm:text-[3.25rem]">
              From agency to <span className="text-sun">intelligence company.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-white/75">A long-term direction, built in order. Each stage earns the next: client work produces the data, and repeatable work becomes software.</p>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {VISION.map((v, i) => (
                <li key={v.k} className={`relative rounded-[24px] p-6 ${v.now ? "bg-sun text-ink" : "bg-white/[0.07] text-white ring-1 ring-white/10"}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs ${v.now ? "text-ink" : "text-white/65"}`}>Stage {i + 1}</span>
                    <span className={`inline-flex h-7 items-center rounded-full px-3 font-display text-[12.5px] font-medium ${v.now ? "-rotate-3 bg-fg text-ink" : "bg-white/10 text-white/75"}`}>{v.now ? "Now" : "Later"}</span>
                  </div>
                  <h3 className="mt-8 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em]">{v.k}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${v.now ? "text-ink" : "text-white/70"}`}>{v.d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-2xl text-sm leading-relaxed text-white/70">
              <span className="font-display font-medium text-white">Why “Fifty Worlds”?</span> Every AI assistant is its own world, with its own shortlist, and the answers change with each question and country. You can win one world and be invisible in the next. We map them one by one.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 md:py-32">
        <SectionHeading eyebrow="How we work" dot="mint" title="Principles" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <div key={p.t} className={`rounded-[var(--radius-card)] p-7 text-ink ${["bg-tangerine", "bg-mint", "bg-sun"][i % 3]}`}>
              <p className="font-display text-[2.6rem] font-medium leading-none tracking-[-0.02em]">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-8 font-display text-[1.4rem] font-medium leading-tight tracking-[-0.01em]">{p.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-24">
          <SectionHeading eyebrow="Who we work with" dot="sky" title="Businesses where being recommended matters" />
          <div className="mt-10">
            <Segments />
          </div>
        </div>
        <CtaBand text="See where you stand today, then decide what to do about it.">
          <ButtonLink href={cta.href} size="lg">
            {cta.label} <Arrow />
          </ButtonLink>
          <ButtonLink href="/services#enquire" variant="outline" size="lg">
            Talk to us
          </ButtonLink>
        </CtaBand>
      </section>
    </PageShell>
  );
}
