import Link from "next/link";
import { PageShell } from "@/components/site";
import { ButtonLink, Card, Eyebrow, KindBadge, SectionHeading } from "@/components/ui";
import { ProductPreview } from "@/components/product-preview";
import { PricingCards, PricingNotes } from "@/components/pricing";
import { FaqList } from "@/components/faq-list";

const STEPS = [
  { n: "01", t: "Enter your business", d: "Your website, market and the competitors you already know about. Two minutes, no account." },
  { n: "02", t: "Discover your competitors’ AI visibility", d: "We ask OpenAI, Gemini and Perplexity the questions your buyers ask, and record who gets recommended and which sources they cite." },
  { n: "03", t: "Get your competitor takeover strategy", d: "A ranked list of opportunities, the exact sources to win, and a 7-day and 30-day plan your team can start on Monday." },
];

const DELIVERABLES = [
  { t: "Brand visibility", d: "How often each AI platform mentions you when buyers ask for recommendations, and where you rank in the answer." },
  { t: "Competitor comparison", d: "Who is recommended instead of you, on which platforms, how often and how high." },
  { t: "Every answer, as evidence", d: "The full text each platform returned, with model, timestamp and cited links." },
  { t: "Citation source analysis", d: "The review sites, communities and articles AI relies on, and whether you appear on them." },
  { t: "Content gaps & weaknesses", d: "What competitors publish that you don’t, and the limitations AI says out loud about them." },
  { t: "Ranked opportunities & plans", d: "A transparent priority score, concrete actions, and 7-day and 30-day execution plans, plus a PDF." },
];

export default function Home() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="animate-fade-up mx-auto max-w-3xl text-center">
            <Link href="/methodology" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted hover:text-fg">
              <span className="size-1.5 rounded-full bg-lime" /> AI search visibility & competitive intelligence
            </Link>
            <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Your competitors own the answers. <span className="text-lime">Take your spot.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
              Find out why AI recommends your competitors, discover the sources behind their visibility, and get a practical strategy to compete.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/investigate" size="lg" className="w-full sm:w-auto">
                Find My Competitors
                <span aria-hidden>→</span>
              </ButtonLink>
              <ButtonLink href="#how-it-works" variant="secondary" size="lg" className="w-full sm:w-auto">
                See How It Works
              </ButtonLink>
            </div>
            <p className="mt-4 text-xs text-subtle">Free preview · No signup · One-time reports from $149</p>
          </div>
          <div className="animate-fade-up mx-auto mt-16 max-w-4xl [animation-delay:120ms]">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <SectionHeading
            eyebrow="The problem"
            title="Buyers ask AI who to choose. AI is naming someone else."
            sub="More people now ask ChatGPT, Gemini or Perplexity for a shortlist before they ever visit a website. If you are not in that answer, you are not in the deal, and you will never see it in your analytics."
          />
          <div className="grid gap-3">
            {[
              ["You can’t see it", "AI recommendations don’t show up in Google Search Console or your web analytics."],
              ["It isn’t random", "AI answers lean on specific review sites, lists, forums and comparison pages. Your competitors are on them."],
              ["It can be changed", "Once you know which sources and questions matter, you can earn your way into the answer."],
            ].map(([t, d]) => (
              <Card key={t} className="p-5">
                <p className="text-[15px] font-medium">{t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <SectionHeading eyebrow="How it works" title="Three steps from invisible to on the shortlist" center />
          <ol className="mt-14 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n}>
                <Card className="h-full p-6">
                  <span className="font-mono text-xs text-lime">{s.n}</span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.d}</p>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What you get */}
      <section id="what-you-get" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <SectionHeading eyebrow="What you get" title="A report built on evidence, not guesses" sub="Every number comes from answers we actually collected. Every claim is labelled so you know what was observed, what was calculated, and what is interpretation." />
          <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {DELIVERABLES.map((d) => (
              <div key={d.t} className="bg-surface p-6">
                <h3 className="text-[15px] font-semibold">{d.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-subtle">
            <span>Every statement is tagged:</span>
            <KindBadge kind="observed" />
            <KindBadge kind="calculated" />
            <KindBadge kind="interpretation" />
            <KindBadge kind="recommendation" />
            <Link href="/methodology" className="ml-1 text-muted underline-offset-4 hover:text-fg hover:underline">
              Read the methodology
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <SectionHeading eyebrow="Pricing" title="One-time reports. No subscription." sub="See your free preview first. Pay once for the full report when you are convinced." center />
          <div className="mt-14">
            <PricingCards />
            <PricingNotes />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1fr_1.6fr] md:py-28">
          <div>
            <SectionHeading eyebrow="FAQ" title="Questions, answered" />
            <Link href="/faq" className="mt-6 inline-block text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
              All questions →
            </Link>
          </div>
          <FaqList limit={6} />
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-24">
          <div className="rounded-[20px] border border-line-strong bg-surface-2 px-6 py-14 text-center sm:px-12">
            <Eyebrow>Free preview in minutes</Eyebrow>
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">See who AI recommends instead of you.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Enter your website. We’ll show you which competitors are taking your spot, and why.</p>
            <ButtonLink href="/investigate" size="lg" className="mt-8">
              Find My Competitors <span aria-hidden>→</span>
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
