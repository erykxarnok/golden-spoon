import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { KindBadge, SectionHeading } from "@/components/ui";
import { SCORING_CONFIG, SOURCE_TYPE_LABELS, type SourceType } from "@/lib/analysis/scoring";
import { INTENT_LABELS, INTENT_WEIGHTS, type Intent } from "@/lib/research/questions";

export const metadata: Metadata = { title: "Methodology", description: "How Fifty Worlds collects AI answers, extracts mentions and citations, and scores opportunities." };

export default function MethodologyPage() {
  const w = SCORING_CONFIG.weights;
  return (
    <PageShell>
      <article className="prose-legal mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading eyebrow="Methodology" title={<>How we measure <span className="serif-accent text-violet">AI recommendations</span></>} sub="What we collect, what we calculate, and what we will not claim." />

        <h2>1. Research process</h2>
        <ul>
          <li>We fetch your public homepage and up to four relevant pages (pricing, comparison, FAQ, reviews) with a clearly identified crawler. We never log in, bypass paywalls or ignore access restrictions.</li>
          <li>We identify your category, offerings and audiences, either with rules based on the industry you chose or, when an AI API is configured, with an AI interpretation of your own pages.</li>
          <li>We build buyer-intent questions (best-of lists, alternatives, comparisons, use cases, pricing, reviews). Except for one clearly separated “brand knowledge” question, the questions never contain your brand name, so a mention has to be earned.</li>
          <li>We ask each question on every configured platform through its official API with web search on: OpenAI (Responses API, web search tool), Anthropic Claude (Messages API, web search tool), Google Gemini (Google Search grounding) and Perplexity (Sonar). Each platform’s results are stored and reported separately.</li>
          <li>For every answer we store the exact prompt, platform, model, timestamp, full response, cited URLs, and the brand and competitor mentions we extract.</li>
          <li>For paid reports we also fetch competitor pages that the AI cited, or that you listed, to compare content.</li>
        </ul>

        <h2>2. Four kinds of statements</h2>
        <p>Every statement in a report is labelled:</p>
        <ul>
          <li><KindBadge kind="observed" /> Literal data from stored answers or fetched pages: quotes, citations, names.</li>
          <li><KindBadge kind="calculated" /> Numbers computed from observed data with fixed formulas: rates, share of voice, scores.</li>
          <li><KindBadge kind="interpretation" /> Text written by an AI model from the report data. It must cite the answer IDs it relies on; insights citing unknown answers are discarded.</li>
          <li><KindBadge kind="recommendation" /> Actions we suggest, each tied to opportunities and evidence.</li>
        </ul>

        <h2>3. Mentions and competitors</h2>
        <p>Your brand counts as mentioned when your business name, domain, or a distinctive domain stem appears in the answer as a whole word. Competitors are the ones you list, plus names that AI answers present as recommendations (list items or bold names) in at least two answers in a paid run, or one answer in the free preview. Position is the order in which tracked businesses first appear in an answer. We do not add competitors from any other source.</p>

        <h2>4. Citation sources</h2>
        <p>Each cited URL is grouped by domain and classified as your site, a competitor’s site, or a third-party type: {Object.values(SOURCE_TYPE_LABELS).slice(2).join(", ").toLowerCase()}. Gemini returns citations through Google redirect links; for those we use the source domain Gemini reports.</p>

        <h2>5. Opportunity score</h2>
        <p>
          Index = 100 × ({w.competitorVisibility} × competitor visibility + {w.sourceAccessibility} × source accessibility + {w.intent} × buyer intent + {w.contentGap} × content gap) ÷ {(w.competitorVisibility + w.sourceAccessibility + w.intent + w.contentGap).toFixed(2)}. Each factor is between 0 and 1:
        </p>
        <ul>
          <li><strong>Competitor visibility</strong>: the share of answers to that question (or citing that source) where a competitor was named and you were not.</li>
          <li><strong>Source accessibility</strong>: how realistic it is to earn a presence on the cited sources, by type (below). If an answer cites nothing, we use {SCORING_CONFIG.unknownAccessibility}.</li>
          <li><strong>Buyer intent</strong>: a fixed weight per question type (below).</li>
          <li><strong>Content gap</strong>: whether your fetched pages already cover the topic (for example, an alternatives or pricing page, or the question’s key terms). If your site could not be fetched, we use {SCORING_CONFIG.unknownContentGap}.</li>
        </ul>
        <div className="not-prose mt-6 grid gap-4 sm:grid-cols-2">
          <table className="w-full text-sm">
            <caption className="mb-2 text-left text-xs text-subtle">Source accessibility</caption>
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
            <caption className="mb-2 text-left text-xs text-subtle">Buyer intent weight</caption>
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

        <h2>6. What we do not claim</h2>
        <ul>
          <li>API answers are not identical to what any individual sees in consumer apps such as ChatGPT, Claude, Gemini or Perplexity, which personalise and change over time.</li>
          <li>We do not invent competitors, citations, rankings, search volumes or statistics. If evidence is missing, the report says so.</li>
          <li>AI answers vary between runs. Our numbers describe the sample collected at the time shown in the report.</li>
          <li>We are not affiliated with OpenAI, Anthropic, Google or Perplexity.</li>
        </ul>
      </article>
    </PageShell>
  );
}
