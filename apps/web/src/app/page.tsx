import Link from "next/link";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, KindBadge, SectionHeading, cx } from "@/components/ui";
import { AnswerMock, ReportPreview } from "@/components/product-preview";
import { AskAiBubbles, EngagementSteps, Pillars, SeoComparison, ServiceCards } from "@/components/marketing";
import { FaqList } from "@/components/faq-list";
import { CheckForm } from "@/components/check-form";
import { ChatBubble, Mascot } from "@/components/art";
import { freeCheckOpen } from "@/lib/free-check";

const SHIFT = [
  { n: "01", t: "You can’t see it", d: "AI recommendations don’t show up in Search Console or web analytics. Lost buyers leave no trace." },
  { n: "02", t: "It isn’t random", d: "AI models learn from what is published about businesses: review sites, lists and forums. Who appears there shapes who gets named." },
  { n: "03", t: "It can be changed", d: "Once you know which sources and questions matter, you can earn your way into the answer." },
];

const DELIVERABLES = [
  { t: "Your biggest gap, first", d: "The question where a competitor is named instead of you, the source behind it, and the first fix.", k: "calculated" as const },
  { t: "Brand visibility", d: "How often Gemini mentions you when buyers ask for recommendations, and where in the answer you appear.", k: "calculated" as const },
  { t: "Competitor comparison", d: "Who Gemini recommends instead of you, for which questions, how often and how high.", k: "calculated" as const },
  { t: "Every answer, as evidence", d: "The full text Gemini returned for each question, with the model and timestamp.", k: "observed" as const },
  { t: "Sources named", d: "The review sites, communities and articles Gemini names in its answers, and whether you appear alongside them.", k: "observed" as const },
  { t: "Plans and re-checks", d: "A transparent priority score, 7-day and 30-day plans, a PDF, and automatic re-checks that show what changed.", k: "recommendation" as const },
];



export default function Home() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      {/* Hero: one centred promise with Orbi set into the words, the answer, then the product itself. */}
      <section className="relative">
        <div className="mx-auto max-w-[1240px] px-4 pt-12 text-center sm:px-6 sm:pt-20 lg:pt-24">
          <Link
            href="/methodology#scope"
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-[13px] text-muted shadow-[var(--shadow-soft)] transition-colors hover:text-fg"
          >
            <span className="flex-none rounded-full bg-pill px-2 py-0.5 text-[12px] font-medium text-fg">Today</span>
            <span className="truncate"><span className="sm:hidden">Gemini, via the official API</span><span className="hidden sm:inline">Measuring Google Gemini through the official API</span></span>
            <Arrow className="size-3.5 flex-none" />
          </Link>

          <h1 className="relative mx-auto mt-7 max-w-[12.5em] font-display text-[clamp(2.6rem,10.4vw,5.4rem)] leading-[1.02] tracking-[-0.02em] text-fg">
            Be the{" "}
            <span aria-hidden className="relative inline-grid h-[0.84em] w-[1.24em] translate-y-[0.08em] place-items-center overflow-hidden rounded-[0.2em] bg-surface-2 align-baseline ring-1 ring-line">
              <Mascot id="hero-orbi" className="animate-pop absolute top-[0.04em] w-[1.05em]" />
            </span>{" "}
            answer AI{" "}
            <span aria-hidden className="relative inline-grid h-[0.84em] w-[1.06em] translate-y-[0.08em] place-items-center rounded-[0.2em] bg-surface-2 align-baseline ring-1 ring-line">
              <ChatBubble id="hero-bubble" className="animate-pop w-[0.62em] [--pop-delay:160ms]" />
            </span>{" "}
            gives your buyers
            {/* A small card beside the headline, like a notification: what the product does, not a result. */}
            <span aria-hidden className="absolute -right-[1.7em] -top-[0.75em] hidden rotate-[3deg] rounded-[12px] border border-line bg-white px-3 py-2 text-left font-sans text-[12px] leading-tight tracking-normal [word-spacing:normal] shadow-[var(--shadow-float)] xl:block">
              <span className="block font-medium text-fg">Buyer question</span>
              <span className="mt-1 flex items-center gap-1.5 text-subtle">
                <span className="size-1.5 rounded-full bg-accent-fill" />
                Answer saved as evidence
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-pretty text-[16px] leading-relaxed text-muted sm:text-[18px]">
            Buyers now ask AI assistants who to choose. We ask Google’s Gemini your buyers’ questions and show whether it recommends you, who it recommends instead, and what to change.
          </p>

          <div className="mt-8 flex flex-col items-center">
            {open ? (
              <CheckForm id="hero-url" className="max-w-lg" />
            ) : (
              <div className="flex flex-wrap justify-center gap-2.5">
                <ButtonLink href="/services?service=audit#enquire" size="lg">
                  Request an audit <Arrow className="size-4" />
                </ButtonLink>
                <ButtonLink href="#how-it-works" variant="outline" size="lg">
                  How it works
                </ButtonLink>
              </div>
            )}
            <p className="mt-4 text-[13px] text-subtle">{open ? "Free preview, no signup · Audits from $149, one-time" : "Audits from $149, one-time · Every claim labelled"}</p>
          </div>
        </div>

        {/* The product, in a big grey frame, the way the audit actually looks. */}
        <div className="mx-auto mt-14 max-w-[1240px] px-4 sm:mt-16 sm:px-6">
          <div className="orbits-light relative overflow-hidden rounded-[var(--radius-panel)] bg-surface-2 px-3 py-6 ring-1 ring-line sm:px-10 sm:py-12 lg:px-14">
            <div className="relative grid items-start gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
              <ReportPreview />
              <div className="lg:mt-16">
                <AnswerMock />
              </div>
            </div>
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[14px] leading-relaxed text-muted">
            <span className="font-medium text-fg">Measured today: Google Gemini, through the official Gemini API.</span> Not the consumer Gemini app, and not ChatGPT, Claude or Perplexity. More platforms will be added
            later.{" "}
            <Link href="/methodology#scope" className="font-medium text-fg underline underline-offset-2">
              What this means
            </Link>
          </p>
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
            <div key={s.n} className="flex flex-col rounded-[var(--radius-card)] bg-surface-2 p-7 text-fg sm:p-8">
              <p className="font-display text-[3.5rem] leading-none tracking-[-0.02em] text-subtle">{s.n}</p>
              <h3 className="mt-10 font-display text-[1.6rem] leading-[1.05] tracking-[-0.01em]">{s.t}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we do */}
      <section id="what-we-do" className="scroll-mt-20 px-2 sm:px-3">
        <div className="mx-auto max-w-[1440px] rounded-[24px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-white">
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
              <Link href="/methodology" className="group/link mt-6 inline-flex items-center gap-1.5 rounded-full font-display text-[15px] font-medium text-fg underline decoration-line-strong decoration-[1.5px] underline-offset-[5px]">
                Read the methodology <Arrow />
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
            {DELIVERABLES.map((d, i) => (
              <div key={d.t} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-7">
                <span className="grid size-10 place-items-center rounded-[10px] bg-surface-2 font-display text-[15px] text-fg ring-1 ring-line">{i + 1}</span>
                <h3 className="mt-7 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.005em]">{d.t}</h3>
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
        <div className="mx-auto max-w-[1440px] rounded-[24px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-white">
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
        <div className="mx-auto max-w-[1440px] rounded-[24px] bg-surface-2 sm:rounded-[var(--radius-panel)] [&_[data-eyebrow]]:bg-white">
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
            <Link href="/faq" className="group/link mt-6 inline-flex items-center gap-1.5 rounded-full font-display text-[15px] font-medium text-fg underline decoration-line-strong decoration-[1.5px] underline-offset-[5px]">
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
