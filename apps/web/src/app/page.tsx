import Link from "next/link";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, KindBadge, SectionHeading } from "@/components/ui";
import { AnswerMock, ReportPreview } from "@/components/product-preview";
import { AskAiBubbles, EngagementSteps, Pillars, SeoComparison, ServiceCards } from "@/components/marketing";
import { FaqList } from "@/components/faq-list";
import { CheckForm } from "@/components/check-form";
import { freeCheckOpen } from "@/lib/free-check";

const PLATFORMS = ["ChatGPT", "Claude", "Gemini", "Perplexity"];

const SHIFT = [
  { n: "01", t: "You can’t see it", d: "AI recommendations don’t show up in Search Console or web analytics. Lost buyers leave no trace." },
  { n: "02", t: "It isn’t random", d: "AI leans on specific review sites, lists and forums. Your competitors are already on them." },
  { n: "03", t: "It can be changed", d: "Once you know which sources and questions matter, you can earn your way into the answer." },
];

const DELIVERABLES = [
  { t: "Your biggest gap, first", d: "The question where a competitor is named instead of you, the source behind it, and the first fix.", k: "calculated" as const },
  { t: "Brand visibility", d: "How often each AI platform mentions you when buyers ask for recommendations, and where you rank.", k: "calculated" as const },
  { t: "Competitor comparison", d: "Who is recommended instead of you, on which platforms, how often and how high.", k: "calculated" as const },
  { t: "Every answer, as evidence", d: "The full text each platform returned, with model, timestamp and cited links.", k: "observed" as const },
  { t: "Citation sources", d: "The review sites, communities and articles AI relies on, and whether you appear on them.", k: "observed" as const },
  { t: "Plans and re-checks", d: "A transparent priority score, 7-day and 30-day plans, a PDF, and a re-check that shows what changed.", k: "recommendation" as const },
];

export default function Home() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      {/* Hero: the promise on the left, what a report shows on the right. */}
      <section className="relative overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:pb-24 lg:pt-24">
          <div>
            <p className="text-[13px] font-medium text-accent">AI visibility & brand intelligence</p>
            <h1 className="mt-5 text-[2.65rem] font-medium leading-[1.02] tracking-[-0.042em] text-fg sm:text-[3.6rem] lg:text-[4.1rem]">
              We help brands become visible <span className="serif-accent pr-1 text-[1.08em]">in the age of AI.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-pretty text-[17px] leading-relaxed text-muted sm:text-lg">
              Buyers now ask ChatGPT, Claude, Gemini and Perplexity who to choose. We show whether AI recommends you, who it recommends instead, and what to change.
            </p>
            {open ? (
              <CheckForm id="hero-url" className="mt-9" />
            ) : (
              <div className="mt-9 flex flex-wrap gap-2.5">
                <ButtonLink href="/services?service=audit#enquire" size="lg">
                  Request an audit <Arrow />
                </ButtonLink>
                <ButtonLink href="#how-it-works" variant="secondary" size="lg">
                  How it works
                </ButtonLink>
              </div>
            )}
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-subtle">
              {(open ? ["Free preview, no signup", "Audits from $149, one-time", "Every claim labelled"] : ["Audits from $149, one-time", "Answers from official APIs", "Every claim labelled"]).map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 12 12" className="size-3 text-accent" aria-hidden>
                    <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ReportPreview />
        </div>
        <div className="relative border-y border-line bg-surface/70">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-5 sm:flex-row sm:justify-between sm:px-6">
            <p className="text-[13px] text-subtle">Answers collected through the official APIs of</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[15px] font-medium tracking-tight text-muted">
              {PLATFORMS.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The shift */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16" data-reveal>
          <SectionHeading
            eyebrow="What is changing"
            title="People used to search. Now they ask AI."
            sub="When AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about. It never shows up in your analytics."
          />
          <AskAiBubbles />
        </div>
        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-3 md:gap-8" data-reveal>
          {SHIFT.map((s) => (
            <div key={s.n}>
              <p className="font-mono text-[11px] text-subtle">{s.n}</p>
              <h3 className="mt-3 text-lg font-medium tracking-tight">{s.t}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we do */}
      <section id="what-we-do" className="scroll-mt-20 border-t border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between" data-reveal>
            <SectionHeading eyebrow="What we do" title="Visible, understood, trusted, recommended." sub="Four capabilities, from measuring where you stand to growing what AI says about you." />
            <ButtonLink href="/services" variant="secondary" className="flex-none">
              Explore services
            </ButtonLink>
          </div>
          <div className="mt-12" data-reveal>
            <Pillars />
          </div>
        </div>
      </section>

      {/* Inside the audit */}
      <section id="what-you-get" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16" data-reveal>
            <div>
              <SectionHeading
                eyebrow="Inside the audit"
                title="A report built on evidence, not guesses."
                sub="Every number comes from answers we actually collected. Every claim is labelled, so you know what was observed, what was calculated, and what is interpretation."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                <KindBadge kind="observed" />
                <KindBadge kind="calculated" />
                <KindBadge kind="interpretation" />
                <KindBadge kind="recommendation" />
              </div>
              <Link href="/methodology" className="group/link mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-fg underline-offset-4 hover:underline">
                Read the methodology <Arrow />
              </Link>
            </div>
            <AnswerMock />
          </div>
          <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" data-reveal>
            {DELIVERABLES.map((d, i) => (
              <div key={d.t} className="flex flex-col bg-surface p-6">
                <span className="font-mono text-[11px] text-subtle">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-[17px] font-medium tracking-tight">{d.t}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{d.d}</p>
                <div className="mt-5">
                  <KindBadge kind={d.k} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-t border-line bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:py-28">
          <div className="md:sticky md:top-24 md:self-start" data-reveal>
            <SectionHeading eyebrow="How it works" title="Measure, fix, measure again." sub="The same buyer questions before and after, so progress is something you can check, not something we claim." />
            <div className="mt-8 flex flex-wrap gap-2">
              {open ? (
                <ButtonLink href="/investigate">
                  Start with a free check <Arrow />
                </ButtonLink>
              ) : (
                <ButtonLink href="/services?service=audit#enquire">
                  Request an audit <Arrow />
                </ButtonLink>
              )}
              <ButtonLink href="/services#enquire" variant="secondary">
                Talk to us
              </ButtonLink>
            </div>
          </div>
          <div data-reveal>
            <EngagementSteps />
          </div>
        </div>
      </section>

      {/* Different */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
          <div data-reveal>
            <SectionHeading
              eyebrow="What makes us different"
              title="Not another SEO agency."
              sub="We help businesses understand and improve how they are discovered, represented, cited and recommended across AI-powered discovery platforms."
            />
          </div>
          <div className="mt-12" data-reveal>
            <SeoComparison />
          </div>
        </div>
      </section>

      {/* Services & pricing */}
      <section id="pricing" className="scroll-mt-20 border-t border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 md:py-28">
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
          <p className="mt-6 text-center text-xs text-subtle">Prices in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts.</p>
          <p className="mt-2 text-center text-[11px] text-subtle">Not affiliated with or endorsed by OpenAI, Anthropic, Google or Perplexity.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:py-28">
          <div data-reveal>
            <SectionHeading eyebrow="FAQ" title="Questions, answered." />
            <Link href="/faq" className="group/link mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-fg underline-offset-4 hover:underline">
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
