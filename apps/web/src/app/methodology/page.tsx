import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { KindBadge } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { Magnifier } from "@/components/art";
import { SCORING_CONFIG, SOURCE_TYPE_LABELS, type SourceType } from "@/lib/analysis/scoring";
import { INTENT_LABELS, INTENT_WEIGHTS, type Intent } from "@/lib/research/questions";
import { PACKAGES, PREVIEW_LIMITS } from "@/lib/packages";
import { BOT_TOKEN } from "@/lib/research/robots";

export const metadata: Metadata = { title: "Methodology", description: "How Fifty Worlds asks Google Gemini your buyers' questions, extracts mentions and named sources, and scores opportunities." };

export default function MethodologyPage() {
  const w = SCORING_CONFIG.weights;
  return (
    <PageShell>
      <PageHero eyebrow="Methodology" dot="sky" title="How we measure AI recommendations" sub="What we collect, what we calculate, and what we will not claim." art={<Magnifier id="me-magnifier" className="mx-auto w-[62%] -rotate-12" />} />
      <div className="mx-auto grid max-w-[1240px] gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-[minmax(0,48rem)_1fr]">
      <article className="prose-legal min-w-0">
        <h2 id="scope" className="!mt-0">What we measure, and what we don’t</h2>
        <ul>
          <li>
            <strong>One AI platform: Google Gemini, through the official Gemini API.</strong> We ask each question once, as a buyer would type it, with no instructions of our own, using Gemini 3.1 Flash-Lite when Google makes it available to us (otherwise Google’s latest Flash-Lite model). Every answer records the exact model version Google reports.
          </li>
          <li>
            <strong>No web search.</strong> Answers come from what the model learned in training. Gemini can also answer with Google Search, but Google’s terms restrict storing and analysing those search-based results, so this version does not use it.
          </li>
          <li>
            <strong>Not the consumer Gemini app, and not other assistants.</strong> The Gemini app, Google AI Overviews, ChatGPT, Claude and Perplexity can search the web, personalise answers and use different models. We do not measure them yet and do not claim our results match them.
          </li>
        </ul>

        <h2 id="research">1. Research process</h2>
        <ul>
          <li>
            We read your public website with a clearly identified crawler (user agent <code>{BOT_TOKEN}/1.0</code>): your homepage and the most relevant pages it links to, such as pricing, comparisons, FAQ and reviews. That is up to {PREVIEW_LIMITS.sitePages} pages for the free check and up to {PACKAGES.spot.limits.sitePages}–{PACKAGES.growth.limits.sitePages} for paid reports.
          </li>
          <li>
            We follow your <code>robots.txt</code>: rules for <code>{BOT_TOKEN}</code> if you have them, otherwise the rules for all crawlers. Pages it disallows are not fetched and are listed as skipped in the report. If <code>robots.txt</code> cannot be loaded because of a server error, we fetch nothing. We wait at least half a second between pages (longer if your <code>Crawl-delay</code> asks, up to five seconds). We never log in, bypass paywalls or ignore access restrictions.
          </li>
          <li>Gemini reads the pages we fetched to identify your category, offerings and audiences. If that step fails, we use rules based on the industry you chose, and the report says so.</li>
          <li>We build buyer-intent questions (best-of lists, alternatives, comparisons, use cases, pricing, reviews). Except for one clearly separated “brand knowledge” question, the questions never contain your brand name, so a mention has to be earned.</li>
          <li>For every answer we store the exact question, the model version, the time, the full response, the websites it names, the tokens used, and the brand and competitor mentions we extract.</li>
          <li>For paid reports we also read competitor websites that you listed or that Gemini named, under the same robots.txt rules, to compare content.</li>
          <li>Paid reports include automatic re-checks: the same questions are asked again after a set number of days, so you can see what changed.</li>
        </ul>

        <h2 id="statements">2. Four kinds of statements</h2>
        <p>Every statement in a report is labelled:</p>
        <ul>
          <li><KindBadge kind="observed" /> Literal data from stored answers or fetched pages: quotes, business names, websites named.</li>
          <li><KindBadge kind="calculated" /> Numbers computed from observed data with fixed formulas: rates, share of voice, scores.</li>
          <li><KindBadge kind="interpretation" /> Text written by an AI model from the report data. It must cite the answer IDs it relies on; insights citing unknown answers are discarded.</li>
          <li><KindBadge kind="recommendation" /> Actions we suggest, each tied to opportunities and evidence.</li>
        </ul>

        <h2 id="mentions">3. Mentions and competitors</h2>
        <p>Your brand counts as mentioned when your business name, domain, or a distinctive domain stem appears in the answer as a whole word. Competitors are the ones you list, plus names that AI answers present as recommendations (list items or bold names) in at least two answers in a paid run, or one answer in the free preview. Position is the order in which tracked businesses first appear in an answer. We do not add competitors from any other source.</p>

        <h2 id="sources">4. Sources named in answers</h2>
        <p>
          Because answers come without web search, Gemini does not cite pages it read. Instead, we collect the websites written in each answer: links and domain names such as g2.com. Each is grouped by domain and classified as your site, a competitor’s site, or a third-party type: {Object.values(SOURCE_TYPE_LABELS).slice(2).join(", ").toLowerCase()}. These are sources Gemini names, not pages it opened while answering, and we do not check that each page exists.
        </p>

        <h2 id="score">5. Opportunity score</h2>
        <p>
          Index = 100 × ({w.competitorVisibility} × competitor visibility + {w.sourceAccessibility} × source accessibility + {w.intent} × buyer intent + {w.contentGap} × content gap) ÷ {(w.competitorVisibility + w.sourceAccessibility + w.intent + w.contentGap).toFixed(2)}. Each factor is between 0 and 1:
        </p>
        <ul>
          <li><strong>Competitor visibility</strong>: the share of answers to that question (or naming that source) where a competitor was named and you were not.</li>
          <li><strong>Source accessibility</strong>: how realistic it is to earn a presence on the sources named, by type (below). If an answer names no website, we use {SCORING_CONFIG.unknownAccessibility}.</li>
          <li><strong>Buyer intent</strong>: a fixed weight per question type (below).</li>
          <li><strong>Content gap</strong>: whether your fetched pages already cover the topic (for example, an alternatives or pricing page, or the question’s key terms). If your site could not be fetched, we use {SCORING_CONFIG.unknownContentGap}.</li>
        </ul>
        <div className="not-prose mt-6 grid gap-4 rounded-[16px] bg-surface-2 p-5 sm:grid-cols-2 sm:p-6">
          <table className="w-full text-sm">
            <caption className="mb-2 text-left font-display text-[13px] font-medium text-fg">Source accessibility</caption>
            <tbody>
              {(Object.entries(SCORING_CONFIG.accessibility) as [SourceType, number][]).map(([k, v]) => (
                <tr key={k} className="border-t border-line">
                  <td className="py-2 text-muted">{SOURCE_TYPE_LABELS[k]}</td>
                  <td className="py-2 text-right tabular-nums">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="w-full text-sm">
            <caption className="mb-2 text-left font-display text-[13px] font-medium text-fg">Buyer intent weight</caption>
            <tbody>
              {(Object.entries(INTENT_WEIGHTS) as [Intent, number][]).map(([k, v]) => (
                <tr key={k} className="border-t border-line">
                  <td className="py-2 text-muted">{INTENT_LABELS[k]}</td>
                  <td className="py-2 text-right tabular-nums">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6">
          <strong>This score is a priority index, not a probability.</strong> It has not been validated against outcomes, and it does not predict whether an AI system will recommend you. It orders your work so the evidence-heavy, reachable, high-intent opportunities come first. Scoring model version {SCORING_CONFIG.version}.
        </p>

        <h2 id="limits">6. What we do not claim</h2>
        <ul>
          <li>Gemini API answers are not what any individual sees in the Gemini app, Google Search or other AI assistants, which can search the web, personalise answers and change over time.</li>
          <li>Without web search, changes you make online usually take months to show up in Gemini’s answers, typically when Google updates the model. A re-check measures what changed; it does not promise change.</li>
          <li>We do not invent competitors, sources, rankings, search volumes or statistics. If evidence is missing, the report says so.</li>
          <li>AI answers vary between runs. Our numbers describe the sample collected at the time shown in the report.</li>
          <li>We are not affiliated with or endorsed by Google or any other AI provider.</li>
        </ul>
      </article>
      <nav aria-label="On this page" className="hidden lg:block">
        <div className="sticky top-28 rounded-[16px] bg-surface-2 p-6">
          <p className="font-display text-[15px] font-medium tracking-[-0.005em]">On this page</p>
          <ol className="mt-4 space-y-1 text-sm">
            {[
              ["scope", "What we measure"],
              ["research", "Research process"],
              ["statements", "Four kinds of statements"],
              ["mentions", "Mentions and competitors"],
              ["sources", "Sources named in answers"],
              ["score", "Opportunity score"],
              ["limits", "What we do not claim"],
            ].map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-surface-3 hover:text-fg">
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
      </div>
    </PageShell>
  );
}
