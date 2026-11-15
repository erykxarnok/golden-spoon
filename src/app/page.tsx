import Link from "next/link";
import { PageShell } from "@/components/site";
import { ButtonLink, Eyebrow, KindBadge, SectionHeading, btnClass } from "@/components/ui";
import { AnswerMock, HeroCards } from "@/components/product-preview";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { FaqList } from "@/components/faq-list";
import { ScrollFillText } from "@/components/reveal";

const STEPS = [
  {
    n: "01",
    t: "Enter your business",
    d: "Your website, market and the competitors you already know. Two minutes, no account.",
    art: (
      <div className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm shadow-[var(--shadow-soft)]">
        <span className="size-2 rounded-full bg-lime" />
        <span className="text-muted">yourcompany.com</span>
        <span className="h-4 w-px animate-pulse bg-fg" />
      </div>
    ),
  },
  {
    n: "02",
    t: "Discover their AI visibility",
    d: "We ask ChatGPT’s, Claude’s, Gemini’s and Perplexity’s official APIs the questions your buyers ask, and record who gets recommended and which sources they cite.",
    art: (
      <div className="flex items-center" aria-hidden>
        <span className="relative z-40 grid size-16 place-items-center rounded-full bg-lime text-sm font-medium text-lime-ink ring-4 ring-bg">42%</span>
        <span className="relative z-30 -ml-3 -mt-5 grid size-12 place-items-center rounded-full bg-ink text-xs font-medium text-white ring-4 ring-bg">31%</span>
        <span className="relative z-20 -ml-2 mt-4 grid size-10 place-items-center rounded-full bg-surface-3 text-[11px] font-medium ring-4 ring-bg">19%</span>
        <span className="relative z-10 -ml-1.5 -mt-3 grid size-8 place-items-center rounded-full bg-lime/50 text-[10px] font-medium ring-4 ring-bg">8%</span>
      </div>
    ),
  },
  {
    n: "03",
    t: "Get your takeover strategy",
    d: "Ranked opportunities, the exact sources to win, and 7-day and 30-day plans your team can start on Monday.",
    art: (
      <div className="w-48 rounded-2xl border border-line bg-surface p-3 text-[11px] shadow-[var(--shadow-soft)]" aria-hidden>
        <p className="text-subtle">7-day plan</p>
        {["Publish “alternatives” page", "Claim g2.com profile", "Pitch bestbi.example"].map((t, i) => (
          <p key={t} className="mt-1.5 flex items-center gap-1.5">
            <span className={`grid size-3.5 place-items-center rounded-full ${i === 0 ? "bg-lime" : "border border-line-strong"}`}>{i === 0 && "✓"}</span>
            <span className="truncate">{t}</span>
          </p>
        ))}
      </div>
    ),
  },
];

const DELIVERABLES = [
  { t: "Brand visibility", d: "How often each AI platform mentions you when buyers ask for recommendations, and where you rank in the answer.", k: "calculated" as const },
  { t: "Competitor comparison", d: "Who is recommended instead of you, on which platforms, how often and how high.", k: "calculated" as const },
  { t: "Every answer, as evidence", d: "The full text each platform returned, with model, timestamp and cited links.", k: "observed" as const },
  { t: "Citation source analysis", d: "The review sites, communities and articles AI relies on, and whether you appear on them.", k: "observed" as const },
  { t: "Content gaps & weaknesses", d: "What competitors publish that you don’t, and the limitations AI says out loud about them.", k: "observed" as const },
  { t: "Ranked opportunities & plans", d: "A transparent priority score, concrete actions, and 7-day and 30-day plans, plus a PDF.", k: "recommendation" as const },
];

export default function Home() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="dot-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
          <div className="animate-fade-up mx-auto max-w-4xl text-center">
            <Eyebrow>AI search visibility & competitive intelligence</Eyebrow>
            <h1 className="relative mx-auto text-balance text-[2.6rem] font-medium leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[5.25rem]">
              Your competitors own the answers.{" "}
              <span className="relative whitespace-nowrap">
                <span className="relative z-10">Take your spot.</span>
                <span className="absolute inset-x-[-0.08em] bottom-[0.06em] z-0 h-[0.32em] rounded-full bg-lime" aria-hidden />
              </span>
              <span className="absolute -left-2 top-2 hidden -rotate-6 flex-col items-start gap-1.5 lg:flex" aria-hidden>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-normal tracking-normal shadow-[var(--shadow-soft)]">
                  <span className="size-2 rounded-full bg-lime" /> OpenAI
                </span>
                <span className="ml-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-normal tracking-normal shadow-[var(--shadow-soft)]">
                  <span className="size-2 rounded-full bg-ink" /> Claude
                </span>
              </span>
              <span className="absolute -right-4 bottom-3 hidden rotate-6 lg:block" aria-hidden>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-normal tracking-normal shadow-[var(--shadow-soft)]">
                  <span className="size-2 rounded-full bg-line-strong" /> Gemini · Perplexity
                </span>
              </span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-pretty text-[17px] leading-relaxed text-muted sm:text-xl">
              Find out why AI recommends your competitors, discover the sources behind their visibility, and get a practical strategy to compete.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/investigate" size="lg" className="w-full sm:w-auto">
                Find My Competitors
                <span className="-mr-3 grid size-8 place-items-center rounded-full bg-lime text-lime-ink" aria-hidden>
                  →
                </span>
              </ButtonLink>
              <ButtonLink href="#how-it-works" variant="secondary" size="lg" className="w-full sm:w-auto">
                See How It Works
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-subtle">Free preview · No signup · One-time reports from $149</p>
          </div>
        </div>
        <div className="animate-fade-up relative mt-12 [animation-delay:150ms] sm:mt-16">
          <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Illustrative example</p>
          <HeroCards />
        </div>
      </section>

      {/* Problem — bento */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div data-reveal>
          <SectionHeading
            center
            title={
              <>
                Buyers ask AI who to choose.
                <br className="hidden sm:block" /> AI is naming someone else.
              </>
            }
            sub="More people ask ChatGPT, Gemini or Perplexity for a shortlist before they ever visit a website. If you’re not in that answer, you’re not in the deal, and it never shows up in your analytics."
          />
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <div data-reveal className="relative flex min-h-[260px] md:min-h-[300px] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-surface-2 p-6">
            <div className="absolute right-5 top-5 rotate-2 rounded-2xl bg-surface px-4 py-3 shadow-[var(--shadow-float)]">
              <p className="text-[11px] text-subtle">Your analytics</p>
              <p className="mt-1 text-2xl font-medium">No data</p>
              <p className="text-[10px] text-subtle">on AI recommendations</p>
            </div>
            <div className="absolute left-6 top-16 -rotate-3 rounded-2xl bg-surface px-3 py-2 shadow-[var(--shadow-float)]">
              <svg viewBox="0 0 80 28" className="h-7 w-20 text-danger" aria-hidden>
                <path d="M2 6 C 18 4, 26 20, 40 16 S 64 24, 78 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="text-xl font-medium tracking-tight">You can’t see it</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">AI recommendations don’t show up in Search Console or web analytics.</p>
          </div>
          <div data-reveal="80" className="flex gap-0 md:min-h-[300px] flex-col rounded-[var(--radius-card)] bg-surface-2 p-6">
            <h3 className="text-xl font-medium tracking-tight">It isn’t random</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">AI leans on specific review sites, lists and forums. Your competitors are on them.</p>
            <div className="mt-6 rounded-2xl bg-surface p-4 pt-5 md:mt-auto shadow-[var(--shadow-soft)]">
              {/* Same illustrative example as the hero: citations g2 9, reddit 6, list article 4, other 2. */}
              <div className="flex h-24 items-end gap-2.5" aria-hidden>
                {[9, 6, 4, 2].map((n, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1" style={{ height: "100%" }}>
                    <span className="text-[9px] tabular-nums text-subtle">{n}</span>
                    <div className={`hatch w-full rounded-md ${i === 0 ? "bg-ink" : "bg-lime"}`} style={{ height: `${(n / 9) * 80}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-4 text-center text-[10px] text-subtle">
                <span>Reviews</span>
                <span>Forums</span>
                <span>Lists</span>
                <span>Other</span>
              </div>
            </div>
          </div>
          <div data-reveal="160" className="flex gap-0 md:min-h-[300px] flex-col rounded-[var(--radius-card)] bg-surface-2 p-6">
            <h3 className="text-xl font-medium tracking-tight">It can be changed</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">Once you know which sources and questions matter, you can earn your way into the answer.</p>
            <div className="mt-6 flex items-end gap-3 md:mt-auto">
              <div className="flex-1 rounded-2xl bg-ink p-4 text-white shadow-[var(--shadow-float)]">
                <p className="text-[11px] text-white/60">Opportunity index</p>
                <p className="mt-1 text-5xl font-medium tabular-nums leading-none">86</p>
              </div>
              <div className="grid size-14 place-items-center rounded-2xl bg-lime text-xl text-lime-ink shadow-[var(--shadow-float)]" aria-hidden>
                ↗
              </div>
            </div>
          </div>
          <div data-reveal className="rounded-[var(--radius-card)] bg-surface-2 p-4 sm:p-6 md:col-span-2">
            <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
              <div className="px-2 lg:px-4">
                <h3 className="text-2xl font-medium tracking-tight">We read the answers, so you don’t have to guess</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Every answer is stored with the platform, model, time and cited links. We mark which businesses were named, and whether you were one of them.
                </p>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Illustrative example</p>
              </div>
              <AnswerMock />
            </div>
          </div>
          <div data-reveal="80" className="flex flex-col rounded-[var(--radius-card)] bg-surface-2 p-6">
            <h3 className="text-xl font-medium tracking-tight">Sources behind the answer</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">Where the cited links come from, so you know where to show up.</p>
            <div className="mt-6 space-y-3 rounded-2xl md:mt-auto bg-surface p-4 shadow-[var(--shadow-soft)]">
              {[
                ["Review platforms", 43],
                ["Community", 29],
                ["Editorial", 19],
              ].map(([l, v]) => (
                <div key={l as string}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted">{l}</span>
                    <span className="tabular-nums">{v}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-3">
                    <div className="h-full rounded-full bg-lime" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works — numbered rows */}
      <section id="how-it-works" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.6fr]">
            <div data-reveal className="md:sticky md:top-28 md:self-start">
              <SectionHeading title="From invisible to on the shortlist" sub="Three steps. The free preview takes a few minutes." />
              <ButtonLink href="/investigate" className="mt-8">
                Start free preview
              </ButtonLink>
            </div>
            <ol className="border-t border-line">
              {STEPS.map((s, i) => (
                <li key={s.n} data-reveal={String(i * 80)} className="grid gap-6 border-b border-line py-9 sm:grid-cols-[13rem_1fr] sm:items-center">
                  <div className="flex min-h-16 items-center">{s.art}</div>
                  <div>
                    <p className="font-mono text-sm text-subtle">{s.n}</p>
                    <h3 className="mt-1 text-[1.75rem] font-medium leading-tight tracking-tight sm:text-4xl">{s.t}</h3>
                    <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section id="what-you-get" className="scroll-mt-24 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 md:grid-cols-[0.85fr_1.5fr] md:py-32">
          <div data-reveal className="md:sticky md:top-28 md:self-start">
            <SectionHeading title="A report built on evidence, not guesses" sub="Every number comes from answers we actually collected. Every claim is labelled, so you know what was observed, what was calculated, and what is interpretation." />
            <div className="mt-6 flex flex-wrap gap-2">
              <KindBadge kind="observed" />
              <KindBadge kind="calculated" />
              <KindBadge kind="interpretation" />
              <KindBadge kind="recommendation" />
            </div>
            <Link href="/methodology" className={btnClass({ variant: "secondary", className: "mt-8" })}>
              Read the methodology
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {DELIVERABLES.map((d, i) => (
              <div key={d.t} data-reveal={String((i % 2) * 80)} className={`flex flex-col rounded-[var(--radius-card)] border border-line bg-bg p-6 ${i % 2 === 1 ? "sm:translate-y-10" : ""}`}>
                <span className="font-mono text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-lg font-medium tracking-tight">{d.t}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{d.d}</p>
                <div className="mt-5">
                  <KindBadge kind={d.k} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div data-reveal>
            <SectionHeading title="One-time reports. No subscription." sub="See your free preview first. Pay once for the full report when you are convinced." center />
          </div>
          <div className="mt-14">
            <PricingCards />
            <PricingNotes />
          </div>
          <div data-reveal className="mt-20 text-center">
            <p className="text-xs text-subtle">Research runs through the official APIs of</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-12 gap-y-3 text-2xl font-medium tracking-tight text-fg/35">
              <span>OpenAI</span>
              <span>Anthropic Claude</span>
              <span>Google Gemini</span>
              <span>Perplexity</span>
            </div>
            <p className="mt-3 text-[11px] text-subtle">Not affiliated with or endorsed by these companies.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 md:py-32">
          <div data-reveal>
            <SectionHeading center title="Your questions, answered" />
          </div>
          <div className="mt-12">
            <FaqList limit={6} />
          </div>
          <p className="mt-6 text-center">
            <Link href="/faq" className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
              See all questions →
            </Link>
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-28 pt-8 text-center sm:px-6">
        <ScrollFillText text="See who AI recommends instead of you." className="mx-auto max-w-4xl text-balance text-[2.5rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-7xl" />
        <ButtonLink href="/investigate" size="lg" className="mt-10">
          Get started — it’s free
        </ButtonLink>
      </section>
    </PageShell>
  );
}
