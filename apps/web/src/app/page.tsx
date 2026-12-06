import Link from "next/link";
import { PageShell } from "@/components/site";
import { Arrow, ButtonLink, Cell, Frame, KindBadge, SectionHeading } from "@/components/ui";
import { AnswerMock, ReportPreview } from "@/components/product-preview";
import { AskAiBubbles, EngagementSteps, Pillars, SeoComparison, ServiceCards } from "@/components/marketing";
import { FaqList } from "@/components/faq-list";
import { CheckForm } from "@/components/check-form";
import { CompetitorMock, EvidenceMock, GapMock, RecheckMock, SourcesMock, VisibilityMock } from "@/components/mini-mocks";
import { freeCheckOpen } from "@/lib/free-check";

const SHIFT = [
  { n: "01", t: "You can’t see it", d: "AI recommendations don’t show up in Search Console or web analytics. Lost buyers leave no trace." },
  { n: "02", t: "It isn’t random", d: "AI models learn from what is published about businesses: review sites, lists and forums. Who appears there shapes who gets named." },
  { n: "03", t: "It can be changed", d: "Once you know which sources and questions matter, you can earn your way into the answer." },
];

// Laid out as a bento: wide, narrow / narrow, wide / wide, narrow.
const DELIVERABLES = [
  { t: "Your biggest gap, first", d: "The question where a competitor is named instead of you, the source behind it, and the first fix.", k: "calculated" as const, View: GapMock, wide: true },
  { t: "Brand visibility", d: "How often Gemini mentions you when buyers ask for recommendations, and where in the answer you appear.", k: "calculated" as const, View: VisibilityMock },
  { t: "Sources named", d: "The review sites, communities and articles Gemini names in its answers, and whether you appear alongside them.", k: "observed" as const, View: SourcesMock },
  { t: "Competitor comparison", d: "Who Gemini recommends instead of you, for which questions, how often and how high.", k: "calculated" as const, View: CompetitorMock, wide: true },
  { t: "Every answer, as evidence", d: "The full text Gemini returned for each question, with the model and timestamp.", k: "observed" as const, View: EvidenceMock, wide: true },
  { t: "Plans and re-checks", d: "A transparent priority score, 7-day and 30-day plans, a PDF, and automatic re-checks that show what changed.", k: "recommendation" as const, View: RecheckMock },
];

/** Small line icons set into the headline, like the reference's inline chips. */
function SearchChip() {
  return (
    <span aria-hidden className="inline-flex h-[0.84em] translate-y-[0.06em] items-center gap-[0.08em] rounded-[0.2em] bg-surface-2 px-[0.16em] align-baseline ring-1 ring-line">
      <svg viewBox="0 0 24 24" className="size-[0.42em]" aria-hidden>
        <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="m15 15 5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="font-sans text-[0.2em] font-medium tracking-normal">#1</span>
    </span>
  );
}

function AnswerChip() {
  return (
    <span aria-hidden className="inline-grid h-[0.84em] w-[1.1em] translate-y-[0.06em] place-items-center rounded-[0.2em] bg-ink align-baseline text-white">
      <svg viewBox="0 0 24 24" className="size-[0.44em]" aria-hidden>
        <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 8.5h6M9 11.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}



export default function Home() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      {/* Hero: one centred promise, the answer, then the product itself. */}
      <section className="relative">
        <div className="mx-auto max-w-[1240px] px-4 pt-12 text-center sm:px-6 sm:pt-20 lg:pt-24">
          <Link
            href="/methodology#scope"
            className="inline-flex max-w-full items-center gap-2 rounded-[8px] bg-white py-1 pl-1 pr-2.5 text-[12.5px] text-muted ring-1 ring-line transition-colors hover:text-fg"
          >
            <span className="flex-none rounded-[5px] bg-pill px-1.5 py-0.5 text-[11.5px] font-medium text-fg">Today</span>
            <span className="truncate"><span className="sm:hidden">Gemini, via the official API</span><span className="hidden sm:inline">Measuring Google Gemini through the official API</span></span>
            <Arrow className="size-3 flex-none" />
          </Link>

          <h1 className="relative mx-auto mt-6 max-w-[12.5em] font-display text-[clamp(2.6rem,10.4vw,5.4rem)] leading-[1.02] tracking-[-0.02em] text-fg">
            Be the <SearchChip /> answer AI <AnswerChip /> gives your buyers
            {/* A small card beside the headline, like a notification: what the product does, not a result. */}
            <span aria-hidden className="absolute -right-[1.7em] -top-[0.75em] hidden rounded-[10px] bg-white px-3 py-2 text-left font-sans text-[12px] leading-tight tracking-normal [word-spacing:normal] shadow-[var(--shadow-float)] ring-1 ring-line xl:block">
              <span className="flex items-center gap-2 font-medium text-fg">
                Buyer question <span className="rounded-[5px] bg-pill px-1.5 py-0.5 text-[10.5px] font-normal text-muted">Gemini</span>
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-subtle">
                <svg viewBox="0 0 12 12" className="size-3 text-accent" aria-hidden>
                  <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Answer saved
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-pretty text-[15.5px] leading-relaxed text-muted sm:text-[17px]">
            Buyers now ask AI assistants who to choose. We ask Google’s Gemini your buyers’ questions and show whether it recommends you, who it recommends instead, and what to change.
          </p>

          <div className="mt-8 flex flex-col items-center">
            {open ? (
              <CheckForm id="hero-url" className="max-w-lg" />
            ) : (
              <div className="flex flex-wrap justify-center gap-2.5">
                <ButtonLink href="/services?service=audit#enquire" size="lg">
                  Request an audit <Arrow />
                </ButtonLink>
                <ButtonLink href="#how-it-works" variant="outline" size="lg">
                  How it works <Arrow />
                </ButtonLink>
              </div>
            )}
            <p className="mt-4 text-[12.5px] text-subtle">{open ? "Free preview, no signup · Audits from $149, one-time" : "Audits from $149, one-time · Every claim labelled"}</p>
          </div>
        </div>

        {/* The product, in a big grey frame, the way the audit actually looks. */}
        <div className="mx-auto mt-14 max-w-[1240px] px-4 sm:mt-16 sm:px-6">
          <Frame className="px-3 py-6 sm:px-10 sm:py-12 lg:px-14">
            <div className="grid items-start gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
              <ReportPreview />
              <div className="lg:mt-16">
                <AnswerMock />
              </div>
            </div>
          </Frame>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[13.5px] leading-relaxed text-muted">
            <span className="font-medium text-fg">Measured today: Google Gemini, through the official Gemini API.</span> Not the consumer Gemini app, and not ChatGPT, Claude or Perplexity. More platforms will be added
            later.{" "}
            <Link href="/methodology#scope" className="font-medium text-fg underline underline-offset-2">
              What this means
            </Link>
          </p>
        </div>
      </section>

      {/* The shift: a short story on the left, the questions people ask on the right. */}
      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 md:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16" data-reveal>
          <div>
            <SectionHeading
              title={
                <>
                  People used to search.
                  <br />
                  Now they ask AI.
                </>
              }
            />
            <div className="mt-8 max-w-md">
              <div className="px-3">
                <p className="font-display text-[15.5px] tracking-normal text-fg">{SHIFT[0].t}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-muted">{SHIFT[0].d}</p>
              </div>
              <div className="mt-4 space-y-2">
                {SHIFT.slice(1).map((s) => (
                  <div key={s.n} className="rounded-[12px] bg-surface-2 px-4 py-3">
                    <p className="font-display text-[15px] tracking-normal text-fg">{s.t}</p>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{s.d}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 px-3 text-[13.5px] leading-relaxed text-muted">
                <span className="font-medium text-fg">The result:</span> when AI recommends a competitor and doesn’t mention you, you may be losing customers you never knew about.
              </p>
            </div>
          </div>
          <Frame className="grid min-h-[440px] place-items-center p-5 sm:p-10">
            <AskAiBubbles />
          </Frame>
        </div>
      </section>

      {/* What we do */}
      <section id="what-we-do" className="scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
          <div data-reveal>
            <SectionHeading
              eyebrow="What we do"
              title={
                <>
                  Visible, understood,
                  <br className="hidden sm:block" /> trusted, recommended.
                </>
              }
              aside={
                <>
                  <p className="max-w-lg">Four capabilities, from measuring where you stand in AI answers to growing what AI says about you. Our measurement covers Google Gemini today.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <ButtonLink href="/services" size="sm">
                      Explore services <Arrow />
                    </ButtonLink>
                    <ButtonLink href="/company" variant="outline" size="sm">
                      About us <Arrow />
                    </ButtonLink>
                  </div>
                </>
              }
            />
          </div>
          <div className="mt-12" data-reveal>
            <Pillars />
          </div>
        </div>
      </section>

      {/* Inside the audit */}
      <section id="what-you-get" className="scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
          <div data-reveal>
            <SectionHeading
              eyebrow="Inside the audit"
              title={
                <>
                  A report built on evidence,
                  <br className="hidden sm:block" /> not guesses.
                </>
              }
              aside={
                <>
                  <p className="max-w-lg">Every number comes from answers we actually collected. Every claim is labelled, so you know what was observed, what was calculated, and what is interpretation.</p>
                  <div className="mt-5">
                    <ButtonLink href="/methodology" variant="outline" size="sm">
                      Read the methodology <Arrow />
                    </ButtonLink>
                  </div>
                </>
              }
            />
          </div>

          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-10 md:grid-cols-3" data-reveal>
            {DELIVERABLES.map(({ t, d, k, View, wide }) => (
              <Cell key={t} title={t} text={d} extra={<KindBadge kind={k} />} className={wide ? "md:col-span-2" : undefined}>
                <View />
              </Cell>
            ))}
          </div>
          <p className="mt-8 text-[12.5px] text-subtle">Product views use fictional companies. They are not research results.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-4 pb-24 sm:px-6 md:pb-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28" data-reveal>
            <SectionHeading eyebrow="How it works" title="Measure, fix, measure again." sub="The same buyer questions before and after, so progress is something you can check, not something we claim." />
            <div className="mt-7 flex flex-wrap gap-2">
              {open ? (
                <ButtonLink href="/investigate" size="sm">
                  Start with a free check <Arrow />
                </ButtonLink>
              ) : (
                <ButtonLink href="/services?service=audit#enquire" size="sm">
                  Request an audit <Arrow />
                </ButtonLink>
              )}
              <ButtonLink href="/services#enquire" variant="outline" size="sm">
                Talk to us <Arrow />
              </ButtonLink>
            </div>
          </div>
          <Frame data-reveal>
            <EngagementSteps />
          </Frame>
        </div>
      </section>

      {/* Different */}
      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
          <div data-reveal>
            <SectionHeading
              eyebrow="What makes us different"
              title="Not another SEO agency."
              sub="We help businesses understand and improve how AI assistants find, describe and recommend them, starting with Google Gemini."
            />
          </div>
          <Frame data-reveal>
            <SeoComparison />
          </Frame>
        </div>
      </section>

      {/* Services & pricing */}
      <section id="pricing" className="scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 md:pb-32">
          <div data-reveal>
            <SectionHeading
              eyebrow="Services & pricing"
              title={
                <>
                  Start with evidence.
                  <br className="hidden sm:block" /> Grow from there.
                </>
              }
              aside={
                <>
                  <p className="max-w-lg">Every engagement begins with an AI Visibility Audit. When you want the work done for you, we scope it in a written proposal.</p>
                  <div className="mt-5">
                    <ButtonLink href="/pricing" variant="outline" size="sm">
                      Audit packages <Arrow />
                    </ButtonLink>
                  </div>
                </>
              }
            />
          </div>
          <Frame className="mt-12" data-reveal>
            <ServiceCards />
          </Frame>
          <p className="mt-6 text-[12.5px] text-subtle">Prices in US dollars, before tax. Project and monthly prices are fixed in your written proposal before any work starts. Not affiliated with or endorsed by Google or any other AI provider.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 pb-24 sm:px-6 md:grid-cols-[0.85fr_1.3fr] md:pb-32">
          <div data-reveal>
            <SectionHeading title="Frequently asked questions." sub="The short ones are here. For anything else, ask us." />
            <div className="mt-6 flex flex-wrap gap-2">
              <ButtonLink href="/services#enquire" size="sm">
                Talk to us <Arrow />
              </ButtonLink>
              <ButtonLink href="/faq" variant="outline" size="sm">
                All questions <Arrow />
              </ButtonLink>
            </div>
          </div>
          <div data-reveal>
            <FaqList limit={6} />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
