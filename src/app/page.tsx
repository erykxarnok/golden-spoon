import Link from "next/link";
import { PageShell } from "@/components/site";
import { ButtonLink, Eyebrow, KindBadge, SectionHeading, btnClass } from "@/components/ui";
import { AnswerMock, HeroCards } from "@/components/product-preview";
import { OrbitHero } from "@/components/orbit";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { FaqList } from "@/components/faq-list";
import { ScrollFillText } from "@/components/reveal";

const PLATFORMS = ["OpenAI ChatGPT", "Anthropic Claude", "Google Gemini", "Perplexity"];

const STEPS = [
  {
    n: "01",
    t: "Enter your business",
    d: "Your website, market and the competitors you already know. Two minutes, no account.",
    art: (
      <div className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm shadow-[var(--shadow-soft)]">
        <span className="size-2 rounded-full bg-brand shadow-[0_0_8px_var(--color-brand)]" />
        <span className="text-muted">yourcompany.com</span>
        <span className="h-4 w-px animate-pulse bg-fg" />
      </div>
    ),
  },
  {
    n: "02",
    t: "We visit every AI world",
    d: "We ask ChatGPT’s, Claude’s, Gemini’s and Perplexity’s official APIs the questions your buyers ask, with web search on, and record who gets recommended and which sources they cite.",
    art: (
      <div className="flex items-center" aria-hidden>
        <span className="relative z-40 grid size-16 place-items-center rounded-full bg-violet text-sm font-medium text-white ring-4 ring-bg">42%</span>
        <span className="relative z-30 -ml-3 -mt-5 grid size-12 place-items-center rounded-full bg-ink text-xs font-medium text-white ring-4 ring-bg">31%</span>
        <span className="relative z-20 -ml-2 mt-4 grid size-10 place-items-center rounded-full bg-surface-3 text-[11px] font-medium ring-4 ring-bg">19%</span>
        <span className="relative z-10 -ml-1.5 -mt-3 grid size-8 place-items-center rounded-full bg-brand text-[10px] font-medium text-brand-ink ring-4 ring-bg">8%</span>
      </div>
    ),
  },
  {
    n: "03",
    t: "Get your plan to become the answer",
    d: "Your biggest gap first, then ranked opportunities, the exact sources to win, and 7-day and 30-day plans your team can start on Monday.",
    art: (
      <div className="w-48 rounded-2xl border border-line bg-surface p-3 text-[11px] shadow-[var(--shadow-soft)]" aria-hidden>
        <p className="text-subtle">7-day plan</p>
        {["Publish “alternatives” page", "Claim g2.com profile", "Pitch bestbi.example"].map((t, i) => (
          <p key={t} className="mt-1.5 flex items-center gap-1.5">
            <span className={`grid size-3.5 place-items-center rounded-full text-[8px] ${i === 0 ? "bg-brand text-brand-ink" : "border border-line-strong"}`}>{i === 0 && "✓"}</span>
            <span className="truncate">{t}</span>
          </p>
        ))}
      </div>
    ),
  },
];

const DELIVERABLES = [
  { t: "Your biggest gap, first", d: "The one question where a competitor is named instead of you, the source behind it, and the first fix.", k: "calculated" as const },
  { t: "Brand visibility", d: "How often each AI platform mentions you when buyers ask for recommendations, and where you rank in the answer.", k: "calculated" as const },
  { t: "Competitor comparison", d: "Who is recommended instead of you, on which platforms, how often and how high.", k: "calculated" as const },
  { t: "Every answer, as evidence", d: "The full text each platform returned, with model, timestamp and cited links.", k: "observed" as const },
  { t: "Citation source analysis", d: "The review sites, communities and articles AI relies on, and whether you appear on them.", k: "observed" as const },
  { t: "Plans and re-checks", d: "A transparent priority score, 7-day and 30-day plans, a PDF, and a re-check that shows what changed.", k: "recommendation" as const },
];

export default function Home() {
  return (
    <PageShell>
      {/* Hero: deep-space panel with the orbit visual */}
      <section className="px-3 sm:px-4">
        <div className="space relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] text-white">
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.2fr_1fr] lg:gap-4 lg:pb-20">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/75 backdrop-blur">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-brand" aria-hidden />
                AI search visibility for businesses and agencies
              </p>
              <h1 className="mt-6 text-[2.6rem] font-medium leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[3.45rem]">
                AI is recommending someone. <br className="hidden sm:block" />
                <span className="serif-accent text-aurora pr-1 text-[1.12em]">Make it you.</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-[17px] leading-relaxed text-white/65 sm:text-lg">
                Fifty Worlds asks ChatGPT, Claude, Gemini and Perplexity the questions your buyers ask. See who they recommend instead of you, which sources they trust, and exactly what to do to get into the answer.
              </p>
              <form action="/investigate" method="get" className="mt-8 flex max-w-xl flex-col gap-2 rounded-[22px] bg-white/[0.07] p-2 ring-1 ring-white/15 backdrop-blur sm:flex-row sm:rounded-full">
                <label htmlFor="hero-url" className="sr-only">
                  Your website
                </label>
                <input id="hero-url" name="url" inputMode="url" autoComplete="url" placeholder="yourcompany.com" className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-5 text-[15px] text-white placeholder:text-white/40 focus:outline-none" />
                <button className="h-12 flex-none rounded-full bg-brand px-6 text-[15px] font-medium text-brand-ink shadow-[var(--shadow-glow)] transition-colors hover:bg-brand-dim">Run my free check →</button>
              </form>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-white/55">
                {["Free preview", "No signup", "Card or crypto", "Reports from $149, one-time"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <svg viewBox="0 0 12 12" className="size-3 text-brand" aria-hidden>
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="animate-fade-up px-2 [animation-delay:150ms] sm:px-8 lg:px-0">
              <OrbitHero />
            </div>
          </div>
          <div className="relative border-t border-white/10">
            <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-5 sm:flex-row sm:justify-between sm:px-8">
              <p className="text-xs text-white/45">Asks the official APIs of</p>
              <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[15px] font-medium tracking-tight text-white/70">
                {PLATFORMS.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Inside a report */}
      <section className="relative pt-16 sm:pt-20">
        <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Inside a report · illustrative example</p>
        <HeroCards />
      </section>

      {/* Problem: bento */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div data-reveal>
          <SectionHeading
            center
            eyebrow="The problem"
            title={
              <>
                Buyers ask AI who to choose.
                <br className="hidden sm:block" /> <span className="serif-accent text-violet">AI is naming someone else.</span>
              </>
            }
            sub="More people ask ChatGPT, Claude, Gemini or Perplexity for a shortlist before they ever visit a website. If you’re not in that answer, you’re not in the deal, and it never shows up in your analytics."
          />
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <div data-reveal className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-6 md:min-h-[300px]">
            <div className="absolute right-5 top-5 rotate-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-float)]">
              <p className="text-[11px] text-subtle">Your analytics</p>
              <p className="mt-1 text-2xl font-medium">No data</p>
              <p className="text-[10px] text-subtle">on AI recommendations</p>
            </div>
            <div className="absolute left-6 top-16 -rotate-3 rounded-2xl border border-line bg-surface px-3 py-2 shadow-[var(--shadow-float)]">
              <svg viewBox="0 0 80 28" className="h-7 w-20 text-danger" aria-hidden>
                <path d="M2 6 C 18 4, 26 20, 40 16 S 64 24, 78 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="text-xl font-medium tracking-tight">You can’t see it</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">AI recommendations don’t show up in Search Console or web analytics.</p>
          </div>
          <div data-reveal="80" className="flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 md:min-h-[300px]">
            <h3 className="text-xl font-medium tracking-tight">It isn’t random</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">AI leans on specific review sites, lists and forums. Your competitors are on them.</p>
            <div className="mt-6 rounded-2xl bg-surface-2 p-4 pt-5 md:mt-auto">
              {/* Same illustrative example as the report cards: citations g2 9, reddit 6, list article 4, other 2. */}
              <div className="flex h-24 items-end gap-2.5" aria-hidden>
                {[9, 6, 4, 2].map((n, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1" style={{ height: "100%" }}>
                    <span className="text-[9px] tabular-nums text-subtle">{n}</span>
                    <div className={`w-full rounded-md ${i === 0 ? "bg-violet" : "bg-brand"}`} style={{ height: `${(n / 9) * 80}%` }} />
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
          <div data-reveal="160" className="space flex flex-col rounded-[var(--radius-card)] p-6 text-white md:min-h-[300px]">
            <h3 className="text-xl font-medium tracking-tight">It can be changed</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">Once you know which sources and questions matter, you can earn your way into the answer.</p>
            <div className="mt-6 flex items-end gap-3 md:mt-auto">
              <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                <p className="text-[11px] text-white/55">Opportunity index</p>
                <p className="text-aurora mt-1 text-5xl font-medium tabular-nums leading-none">86</p>
              </div>
              <div className="grid size-14 place-items-center rounded-2xl bg-brand text-xl text-brand-ink shadow-[var(--shadow-glow)]" aria-hidden>
                ↗
              </div>
            </div>
          </div>
          <div data-reveal className="rounded-[var(--radius-card)] border border-line bg-surface-2 p-4 sm:p-6 md:col-span-2">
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
          <div data-reveal="80" className="flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6">
            <h3 className="text-xl font-medium tracking-tight">Sources behind the answer</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">Where the cited links come from, so you know where to show up.</p>
            <div className="mt-6 space-y-3 rounded-2xl bg-surface-2 p-4 md:mt-auto">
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
                    <div className="h-full rounded-full bg-gradient-to-r from-violet to-brand" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works: numbered rows */}
      <section id="how-it-works" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.6fr]">
            <div data-reveal className="md:sticky md:top-28 md:self-start">
              <SectionHeading
                eyebrow="How it works"
                title={
                  <>
                    From invisible to <span className="serif-accent text-violet">on the shortlist</span>
                  </>
                }
                sub="Three steps. The free preview takes a few minutes."
              />
              <ButtonLink href="/investigate" className="mt-8">
                Start free preview →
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

      {/* The idea behind the name */}
      <section className="px-3 sm:px-4">
        <div data-reveal className="space mx-auto max-w-[1400px] overflow-hidden rounded-[28px] text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:px-10 md:grid-cols-[1.1fr_1fr] md:items-center md:py-24">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand">Why “Fifty Worlds”</p>
              <h2 className="mt-4 text-balance text-[2.1rem] font-medium leading-[1.05] tracking-tight sm:text-5xl">
                Every AI is its own world, <span className="serif-accent text-aurora">with its own shortlist.</span>
              </h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/65">
                ChatGPT, Claude, Gemini and Perplexity don’t agree. Each one answers differently, per question and per country, and cites different sources. You can win one world and be invisible in the next. We map them one by one, so you know exactly where you stand and where to go next.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {[
                ["4", "AI platforms, through their official APIs"],
                ["60", "buyer questions per platform, on the Growth Pack"],
                ["100%", "of answers stored as evidence, with sources"],
                ["4", "re-checks a year to track what changed"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur">
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <p className="text-aurora text-4xl font-medium tabular-nums tracking-tight">{v}</p>
                    <p className="mt-2 text-[13px] leading-snug text-white/60">{l}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section id="what-you-get" className="scroll-mt-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 md:grid-cols-[0.85fr_1.5fr] md:py-32">
          <div data-reveal className="md:sticky md:top-28 md:self-start">
            <SectionHeading
              eyebrow="What you get"
              title={
                <>
                  A report built on <span className="serif-accent text-violet">evidence,</span> not guesses
                </>
              }
              sub="Every number comes from answers we actually collected. Every claim is labelled, so you know what was observed, what was calculated, and what is interpretation."
            />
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
              <div
                key={d.t}
                data-reveal={String((i % 2) * 80)}
                className={`group flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] ${i % 2 === 1 ? "sm:translate-y-10 sm:hover:translate-y-9" : ""}`}
              >
                <span className="grid size-9 place-items-center rounded-xl bg-surface-2 font-mono text-xs text-muted transition-colors group-hover:bg-brand group-hover:text-brand-ink">{String(i + 1).padStart(2, "0")}</span>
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
      <section id="pricing" className="scroll-mt-24 border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div data-reveal>
            <SectionHeading
              eyebrow="Pricing"
              title={
                <>
                  One-time reports. <span className="serif-accent text-violet">No subscription.</span>
                </>
              }
              sub="See your free preview first. Pay once for the full report when you are convinced."
              center
            />
          </div>
          <div className="mt-14">
            <PricingCards />
            <PricingNotes />
          </div>
          <p className="mt-8 text-center text-[11px] text-subtle">Not affiliated with or endorsed by OpenAI, Anthropic, Google or Perplexity.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 md:py-32">
          <div data-reveal>
            <SectionHeading center eyebrow="FAQ" title="Your questions, answered" />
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
        <Eyebrow>Free preview · results in minutes</Eyebrow>
        <ScrollFillText text="See who AI recommends instead of you." className="mx-auto max-w-4xl text-balance text-[2.5rem] font-medium leading-[1.04] tracking-[-0.04em] sm:text-6xl lg:text-7xl" />
        <ButtonLink href="/investigate" size="lg" variant="brand" className="mt-10">
          Run my free AI check →
        </ButtonLink>
      </section>
    </PageShell>
  );
}
