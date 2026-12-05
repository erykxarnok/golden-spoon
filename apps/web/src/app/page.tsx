import Link from "next/link";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, KindBadge, SectionHeading, cx } from "@/components/ui";
import { AnswerMock, ReportPreview } from "@/components/product-preview";
import { AskAiBubbles, EngagementSteps, Pillars, SeoComparison, ServiceCards } from "@/components/marketing";
import { FaqList } from "@/components/faq-list";
import { CheckForm } from "@/components/check-form";
import { HeroCards } from "@/components/hero-cards";
import { ChatBubble, Magnifier, Mascot, Medal, MiniPlanet, Orbits, Sparkle } from "@/components/art";
import { freeCheckOpen } from "@/lib/free-check";

const SHIFT = [
  { n: "01", t: "You can’t see it", d: "AI recommendations don’t show up in Search Console or web analytics. Lost buyers leave no trace.", bg: "bg-sun" },
  { n: "02", t: "It isn’t random", d: "AI models learn from what is published about businesses: review sites, lists and forums. Who appears there shapes who gets named.", bg: "bg-bubble" },
  { n: "03", t: "It can be changed", d: "Once you know which sources and questions matter, you can earn your way into the answer.", bg: "bg-mint" },
];

const DELIVERABLES = [
  { t: "Your biggest gap, first", d: "The question where a competitor is named instead of you, the source behind it, and the first fix.", k: "calculated" as const },
  { t: "Brand visibility", d: "How often Gemini mentions you when buyers ask for recommendations, and where in the answer you appear.", k: "calculated" as const },
  { t: "Competitor comparison", d: "Who Gemini recommends instead of you, for which questions, how often and how high.", k: "calculated" as const },
  { t: "Every answer, as evidence", d: "The full text Gemini returned for each question, with the model and timestamp.", k: "observed" as const },
  { t: "Sources named", d: "The review sites, communities and articles Gemini names in its answers, and whether you appear alongside them.", k: "observed" as const },
  { t: "Plans and re-checks", d: "A transparent priority score, 7-day and 30-day plans, a PDF, and automatic re-checks that show what changed.", k: "recommendation" as const },
];

const NUMBER_TONES = ["bg-sun", "bg-bubble", "bg-sky", "bg-tangerine", "bg-mint", "bg-fg"];

export default function Home() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      {/* Hero: a giant promise with Orbi in the middle of it, then what an audit shows, as a fan of cards. */}
      <section className="relative overflow-clip">
        <div className="mx-auto grid max-w-[1240px] gap-x-12 px-4 pt-6 sm:px-6 sm:pt-10 lg:grid-cols-[1fr_minmax(0,25rem)] lg:pt-10">
          <p className="relative z-10 font-display text-[19px] font-medium leading-[1.08] tracking-[-0.02em] text-fg sm:text-[24px] lg:col-start-1 lg:row-start-1">
            Does AI recommend you,
            <br />
            or your competitor?
          </p>

          <h1 className="relative z-0 mx-auto mt-[0.62em] w-fit font-display text-[clamp(4.25rem,20vw,13rem)] font-light leading-[0.84] tracking-[-0.035em] text-fg lg:col-span-2 lg:row-start-2 lg:mt-[0.3em]">
            <span className="sr-only">Be the answer AI gives your buyers</span>
            <span aria-hidden className="block">
              {/* Orbi stands in the gap between the words, with the orbits centred on it. */}
              <span className="grid grid-cols-[auto_minmax(1.45em,1fr)_auto]">
                <span>Be</span>
                <span className="relative">
                  <Orbits className="pointer-events-none absolute left-1/2 top-[0.3em] -z-10 w-[4.6em] -translate-x-1/2 -translate-y-1/2" />
                  <Mascot id="hero-orbi" className="animate-pop pointer-events-none absolute left-1/2 top-[-0.43em] w-[1.42em] -translate-x-1/2" />
                </span>
                <span>the</span>
              </span>
              <span className="block">answer!</span>
            </span>
            <Sparkle id="hero-sparkle" className="animate-pop pointer-events-none absolute -left-[0.3em] -top-[0.36em] w-[0.36em] -rotate-12 [--pop-delay:120ms] max-sm:-left-[0.08em] max-sm:-top-[0.46em]" />
            <ChatBubble id="hero-bubble" className="animate-pop pointer-events-none absolute -right-[0.36em] -top-[0.2em] w-[0.46em] rotate-[10deg] [--pop-delay:200ms] max-sm:-right-[0.06em] max-sm:-top-[0.5em] max-sm:w-[0.4em]" />
            <Magnifier id="hero-magnifier" className="animate-pop pointer-events-none absolute -bottom-[0.2em] -left-[0.42em] w-[0.44em] -rotate-[18deg] [--pop-delay:280ms] max-lg:hidden" />
            <Medal id="hero-medal" className="animate-pop pointer-events-none absolute -bottom-[0.14em] -right-[0.36em] w-[0.36em] rotate-[14deg] [--pop-delay:360ms] max-lg:hidden" />
          </h1>

          <div className="relative z-10 mt-10 max-w-md sm:mt-12 lg:col-start-2 lg:row-start-1 lg:mt-1">
            <p className="text-pretty text-[16px] leading-relaxed text-muted sm:text-[17px]">
              Buyers now ask AI assistants who to choose. We ask Google’s Gemini your buyers’ questions and show whether it recommends you, who it recommends instead, and what to change.
            </p>
            {open ? (
              <CheckForm id="hero-url" className="mt-6" />
            ) : (
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
                <ButtonLink href="/services?service=audit#enquire" size="xl" className="-rotate-[4deg] hover:rotate-0">
                  Request an audit <Arrow className="size-4" />
                </ButtonLink>
                <Link href="#how-it-works" className="group/link inline-flex items-center gap-1.5 rounded-full font-display text-[15px] font-medium text-fg underline decoration-sun-deep decoration-[3px] underline-offset-[6px]">
                  How it works
                </Link>
              </div>
            )}
            <p className="mt-5 text-[13px] text-subtle">{open ? "Free preview, no signup · Audits from $149, one-time" : "Audits from $149, one-time · Every claim labelled"}</p>
          </div>

          <div className="relative z-10 mt-12 sm:mt-14 lg:col-span-2 lg:row-start-3 lg:mt-6">
            <HeroCards />
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-2 rounded-[28px] bg-pill px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:rounded-full sm:px-8">
            <p className="font-display text-[15px] font-medium tracking-[-0.01em] text-fg">
              Measured today: <span className="marker">Google Gemini</span>, through the official Gemini API
            </p>
            <p className="text-[13px] leading-relaxed text-muted sm:max-w-md sm:text-right">
              Not the consumer Gemini app, and not ChatGPT, Claude or Perplexity. More platforms will be added later.{" "}
              <Link href="/methodology#scope" className="font-medium text-fg underline underline-offset-2">
                What this means
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* The shift */}
      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 md:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16" data-reveal>
          <SectionHeading
            eyebrow="What is changing"
            dot="bubble"
            title={
              <>
                People used to search. <span className="marker">Now they ask AI.</span>
              </>
            }
            sub="When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It never shows up in your analytics."
          />
          <AskAiBubbles />
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-3" data-reveal>
          {SHIFT.map((s) => (
            <div key={s.n} className={cx("flex flex-col rounded-[var(--radius-card)] p-7 text-ink sm:p-8", s.bg)}>
              <p className="font-display text-[4rem] font-extralight leading-none tracking-[-0.03em]">{s.n}</p>
              <h3 className="mt-10 font-display text-[1.6rem] font-medium leading-[1.05] tracking-[-0.01em]">{s.t}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we do */}
      <section id="what-we-do" className="scroll-mt-20 px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-surface-3">
          <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 md:py-28">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between" data-reveal>
              <SectionHeading eyebrow="What we do" dot="sky" title="Visible, understood, trusted, recommended." sub="Four capabilities, from measuring where you stand to growing what AI says about you." />
              <ButtonLink href="/services" className="flex-none self-start md:self-end">
                Explore services <Arrow />
              </ButtonLink>
            </div>
            <div className="mt-12" data-reveal>
              <Pillars />
            </div>
          </div>
        </div>
      </section>

      {/* Inside the audit */}
      <section id="what-you-get" className="scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 md:py-32">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16" data-reveal>
            <SectionHeading
              eyebrow="Inside the audit"
              title="A report built on evidence, not guesses."
              sub="Every number comes from answers we actually collected. Every claim is labelled, so you know what was observed, what was calculated, and what is interpretation."
            />
            <div className="lg:pb-1.5">
              <div className="flex flex-wrap gap-2">
                <KindBadge kind="observed" />
                <KindBadge kind="calculated" />
                <KindBadge kind="interpretation" />
                <KindBadge kind="recommendation" />
              </div>
              <Link href="/methodology" className="group/link mt-6 inline-flex items-center gap-1.5 rounded-full font-display text-[15px] font-medium text-fg underline decoration-sun-deep decoration-[3px] underline-offset-[6px]">
                Read the methodology <Arrow />
              </Link>
            </div>
          </div>

          <div className="orbits-light relative mt-14 rounded-[32px] bg-surface-2 ring-1 ring-line px-3 py-8 sm:rounded-[var(--radius-panel)] sm:px-10 sm:py-14 lg:px-14" data-reveal>
            <Sparkle id="aud-sparkle" className="pointer-events-none absolute -right-1 -top-8 w-16 rotate-12 sm:-right-5 sm:-top-10 sm:w-24" />
            <MiniPlanet id="aud-planet" tone="mint" className="pointer-events-none absolute -bottom-8 -left-3 w-24 -rotate-6 sm:-bottom-10 sm:-left-6 sm:w-36" />
            <div className="relative grid items-start gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
              <ReportPreview />
              <div className="lg:mt-20 lg:rotate-[2deg]">
                <AnswerMock />
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
            {DELIVERABLES.map((d, i) => (
              <div key={d.t} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-7">
                <span className={cx("grid size-11 place-items-center rounded-full font-display text-[15px] font-medium tabular-nums text-ink", NUMBER_TONES[i])}>{i + 1}</span>
                <h3 className="mt-7 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em]">{d.t}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{d.d}</p>
                <div className="mt-6">
                  <KindBadge kind={d.k} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-surface-3">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-20 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:py-28">
            <div className="md:sticky md:top-28 md:self-start" data-reveal>
              <SectionHeading eyebrow="How it works" dot="mint" title="Measure, fix, measure again." sub="The same buyer questions before and after, so progress is something you can check, not something we claim." />
              <div className="mt-8 flex flex-wrap gap-2.5">
                {open ? (
                  <ButtonLink href="/investigate" size="lg">
                    Start with a free check <Arrow />
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/services?service=audit#enquire" size="lg">
                    Request an audit <Arrow />
                  </ButtonLink>
                )}
                <ButtonLink href="/services#enquire" variant="outline" size="lg">
                  Talk to us
                </ButtonLink>
              </div>
            </div>
            <div data-reveal>
              <EngagementSteps />
            </div>
          </div>
        </div>
      </section>

      {/* Different */}
      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
          <div data-reveal>
            <SectionHeading
              eyebrow="What makes us different"
              dot="bubble"
              title="Not another SEO agency."
              sub="We help businesses understand and improve how AI assistants find, describe and recommend them, starting with Google Gemini."
            />
          </div>
          <div data-reveal>
            <SeoComparison />
          </div>
        </div>
      </section>

      {/* Services & pricing */}
      <section id="pricing" className="scroll-mt-20 px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-surface-3">
          <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 md:py-28">
            <div data-reveal>
              <SectionHeading
                eyebrow="Services & pricing"
                title="Start with evidence. Grow from there."
                sub="Every engagement begins with an AI Visibility Audit. When you want the work done for you, we scope it in a written proposal."
                center
              />
            </div>
            <div className="mt-14" data-reveal>
              <ServiceCards />
            </div>
            <p className="mt-8 text-center text-xs text-subtle">Prices in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts.</p>
            <p className="mt-2 text-center text-xs text-subtle">Not affiliated with or endorsed by Google or any other AI provider.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-24 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:py-32">
          <div data-reveal>
            <SectionHeading eyebrow="FAQ" dot="sky" title="Questions, answered." />
            <Link href="/faq" className="group/link mt-6 inline-flex items-center gap-1.5 rounded-full font-display text-[15px] font-medium text-fg underline decoration-sun-deep decoration-[3px] underline-offset-[6px]">
              See all questions <Arrow />
            </Link>
          </div>
          <div data-reveal>
            <FaqList limit={6} />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
