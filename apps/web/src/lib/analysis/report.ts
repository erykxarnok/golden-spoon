import type { Citation } from "../research/connectors";
import { PLATFORM_LABELS } from "../research/connectors";
import type { PageData } from "../research/fetch-site";
import { INTENT_LABELS, INTENT_WEIGHTS, type BusinessProfile, type Intent } from "../research/questions";
import { extractCandidateNames, mentionsIn, nameKey, weaknessSentences, type Mention } from "./mentions";
import { SCORING_CONFIG, SOURCE_TYPE_LABELS, classifyDomain, domainOf, opportunityScore, type ScoreFactors, type SourceType } from "./scoring";

/** Every statement in a report carries one of these labels. */
export type ClaimKind = "observed" | "calculated" | "interpretation" | "recommendation";

export interface QueryRow {
  id: number;
  question_key: string;
  question: string;
  intent: Intent;
  platform: string;
  model: string;
  status: "ok" | "error";
  response_text: string | null;
  cited_urls: Citation[];
  brand_mentioned: boolean;
  brand_mentions: Mention[];
  competitor_mentions: Mention[];
  error: string | null;
  created_at: string | Date;
}

export interface CompetitorDef {
  name: string;
  aliases: string[];
  source: "user" | "discovered";
  website?: string;
}

export interface Evidence {
  queryId: number;
  platform: string;
  question: string;
  quote: string;
}

export interface Opportunity {
  id: string;
  type: "question" | "source";
  title: string;
  score: number;
  factors: ScoreFactors;
  explanation: string;
  evidence: Evidence[];
  intent?: Intent;
  domain?: string;
  sourceType?: SourceType;
  competitors: string[];
}

export interface Action {
  id: string;
  title: string;
  why: string;
  steps: string[];
  effort: "low" | "medium" | "high";
  priority: number;
  opportunityIds: string[];
}

export interface Report {
  version: 1;
  kind: "preview" | "full";
  generatedAt: string;
  simulated: boolean;
  business: { name: string; website: string; industry: string; country: string; category: string; profileSource: BusinessProfile["source"]; preparedBy?: string };
  coverage: {
    platforms: { platform: string; label: string; model: string; answers: number; errors: number }[];
    questions: number;
    answers: number;
    failed: number;
    from: string;
    to: string;
  };
  executiveSummary: { headline: string; points: { text: string; kind: ClaimKind }[]; aiNarrative: { text: string; evidence: number[] }[] };
  brandVisibility: {
    mentioned: number;
    total: number;
    rate: number;
    byPlatform: { platform: string; label: string; mentioned: number; total: number; rate: number; avgPosition: number | null }[];
    byIntent: { intent: Intent; label: string; mentioned: number; total: number }[];
    brandKnowledge: Evidence[];
  };
  competitors: {
    name: string;
    source: CompetitorDef["source"];
    website?: string;
    answers: number;
    rate: number;
    shareOfVoice: number;
    avgPosition: number | null;
    byPlatform: Record<string, number>;
    /** Quoted sentences from stored answers that name this competitor (observed evidence). */
    evidence: { queryId: number; platform: string; quote: string }[];
  }[];
  answers: {
    queryId: number;
    question: string;
    intent: Intent;
    platform: string;
    model: string;
    brandMentioned: boolean;
    brandPosition: number | null;
    named: string[];
    citations: number;
    excerpt: string;
    askedAt: string;
  }[];
  sources: {
    totalCitations: number;
    uniqueDomains: number;
    byType: { type: SourceType; label: string; count: number }[];
    topDomains: {
      domain: string;
      type: SourceType;
      label: string;
      citations: number;
      competitorsAlongside: string[];
      brandAlongside: boolean;
      sampleUrls: string[];
      viaRedirect: boolean;
    }[];
  };
  contentGaps: { title: string; detail: string; kind: ClaimKind; evidence: string[] }[];
  weaknesses: { competitor: string; quote: string; platform: string; question: string; queryId: number }[];
  opportunities: Opportunity[];
  actions: Action[];
  plan7: { day: string; tasks: { actionId: string; task: string }[] }[];
  plan30: { week: string; focus: string; tasks: { actionId: string; task: string }[] }[];
  limitations: string[];
  scoring: typeof SCORING_CONFIG;
  /** The single most important finding, built only from stored answers (null when there is none). */
  heroFinding?: HeroFinding | null;
  /** Set on re-checks: what moved since the previous full report. */
  progress?: Progress | null;
}

export interface HeroFinding {
  headline: string;
  competitor: string | null;
  question: string | null;
  source: string | null;
  firstAction: string | null;
  score: number;
  evidence: Evidence | null;
}

export interface Progress {
  previousGeneratedAt: string;
  sameQuestions: boolean;
  brandRate: { before: number; after: number };
  byPlatform: { platform: string; label: string; before: number | null; after: number }[];
  competitors: { name: string; before: number; after: number }[];
  newSources: string[];
  lostSources: string[];
  nowCitedWithYou: string[];
}

// ------------------------------------------------------------------------------------------------

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/** Competitor set: user-supplied first, then names that AI answers repeatedly recommend. */
export function resolveCompetitors(
  rows: Pick<QueryRow, "status" | "response_text">[],
  userCompetitors: string[],
  brandAliases: string[],
  limit: number,
  minAnswers: number,
): CompetitorDef[] {
  const brandKeys = brandAliases.map(nameKey).filter((k) => k.length >= 3);
  const isBrand = (k: string) => brandKeys.some((b) => k === b || (b.length >= 5 && k.includes(b)));

  const out: CompetitorDef[] = [];
  for (const raw of userCompetitors) {
    const looksLikeDomain = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(raw.replace(/^https?:\/\//, "").replace(/\/.*$/, ""));
    if (looksLikeDomain) {
      const host = raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "").toLowerCase();
      const stem = host.split(".")[0];
      const name = stem.charAt(0).toUpperCase() + stem.slice(1);
      out.push({ name, aliases: [...new Set([name, host])], source: "user", website: `https://${host}/` });
    } else {
      out.push({ name: raw, aliases: [raw], source: "user" });
    }
  }

  const counts = new Map<string, { name: string; n: number }>();
  for (const r of rows) {
    if (r.status !== "ok" || !r.response_text) continue;
    const seen = new Set<string>();
    for (const n of extractCandidateNames(r.response_text)) {
      const k = nameKey(n);
      if (k.length < 2 || seen.has(k) || isBrand(k)) continue;
      seen.add(k);
      const cur = counts.get(k);
      counts.set(k, { name: cur?.name ?? n, n: (cur?.n ?? 0) + 1 });
    }
  }
  const taken = new Set(out.flatMap((c) => c.aliases.map(nameKey)));
  const discovered = [...counts.entries()]
    .filter(([k, v]) => v.n >= minAnswers && !taken.has(k))
    .sort((a, b) => b[1].n - a[1].n);
  for (const [, v] of discovered) {
    if (out.length >= limit) break;
    out.push({ name: v.name, aliases: [v.name], source: "discovered" });
  }
  return out.slice(0, Math.max(limit, userCompetitors.length));
}

/** Recomputes brand/competitor mentions for a row (positions among tracked entities). */
export function computeMentions(text: string, brandAliases: string[], competitors: CompetitorDef[]) {
  const all = mentionsIn(text, [{ name: "__brand__", aliases: brandAliases }, ...competitors.map((c) => ({ name: c.name, aliases: c.aliases }))]);
  const brand = all.filter((m) => m.name === "__brand__");
  return { brand, competitors: all.filter((m) => m.name !== "__brand__"), brandMentioned: brand.length > 0 };
}

const STOP = new Set("what which who are is the best for in of to a an and or with you would recommend options option providers provider companies company top list growing business businesses value money offers have reviews get started easiest there better how do does i my me on at by from that this it be".split(" "));

function contentGapFor(intent: Intent, question: string, pages: PageData[], skipWords: string[]): number {
  if (pages.length === 0) return SCORING_CONFIG.unknownContentGap;
  const s = (k: keyof PageData["signals"]) => pages.some((p) => p.signals[k]);
  switch (intent) {
    case "alternatives":
      return s("hasAlternatives") ? 0 : 1;
    case "comparison":
      return s("hasComparison") ? 0 : 1;
    case "pricing":
      return s("hasPricing") ? 0.2 : 1;
    case "reviews":
      return s("hasReviewsOrTestimonials") ? 0.3 : 1;
    case "brand":
      return 0;
    default: {
      const corpus = pages.map((p) => `${p.title} ${p.description} ${p.headings.join(" ")} ${p.text}`).join(" ").toLowerCase();
      const skip = new Set(skipWords.flatMap((w) => w.toLowerCase().split(/\s+/)));
      const words = question.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w) && !skip.has(w));
      if (words.length === 0) return 0.3;
      const covered = words.filter((w) => corpus.includes(w)).length / words.length;
      return Math.round((1 - covered) * 100) / 100;
    }
  }
}

const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((1000 * n) / d) / 10);
const avg = (xs: number[]) => (xs.length ? Math.round((10 * xs.reduce((a, b) => a + b, 0)) / xs.length) / 10 : null);
// Plain-text excerpt: markdown emphasis and heading markers removed, text otherwise verbatim.
const excerpt = (t: string | null, n = 600) => (t ?? "").replace(/\*\*|__/g, "").replace(/^#{1,6}\s+/gm, "").replace(/\s+\n/g, "\n").slice(0, n);

export interface BuildInput {
  kind: "preview" | "full";
  simulated: boolean;
  business: { name: string; website: string; industry: string; country: string; preparedBy?: string };
  profile: BusinessProfile;
  brandAliases: string[];
  competitors: CompetitorDef[];
  rows: QueryRow[];
  customerPages: PageData[];
  competitorPages: { competitor: string; page: PageData }[];
  platformInfo: { platform: string; label: string; model: string }[];
  siteError?: string;
  /** Customer pages not read because robots.txt disallows them. */
  pagesSkippedByRobots?: number;
}

export function buildReport(input: BuildInput): Report {
  const { rows, competitors, profile } = input;
  const ok = rows.filter((r) => r.status === "ok");
  const failed = rows.filter((r) => r.status === "error");
  const discovery = ok.filter((r) => r.intent !== "brand"); // brand-name questions don't count toward visibility
  const customerHost = hostOf(input.business.website);
  const compKeys = competitors.flatMap((c) => [{ name: c.name, key: nameKey(c.name) }, ...(c.website ? [{ name: c.name, key: nameKey(hostOf(c.website).split(".")[0]) }] : [])]);
  const evidenceOf = (r: QueryRow, quote?: string): Evidence => ({ queryId: r.id, platform: r.platform, question: r.question, quote: (quote ?? excerpt(r.response_text, 300)).slice(0, 400) });

  // --- Brand visibility (calculated from observed answers) ---
  const platforms = [...new Set(rows.map((r) => r.platform))];
  const labelOf = (p: string) => input.platformInfo.find((x) => x.platform === p)?.label ?? PLATFORM_LABELS[p] ?? p;
  const shortLabel = (p: string) => PLATFORM_LABELS[p] ?? p;
  // Prose names the platform that actually answered; simulated development data never reads as Gemini.
  const sim = platforms.includes("simulated");
  const AI = sim ? "The simulated platform" : "Gemini";
  const ai = sim ? "the simulated platform" : "Gemini";
  const byPlatform = platforms.map((p) => {
    const list = discovery.filter((r) => r.platform === p);
    const hit = list.filter((r) => r.brand_mentioned);
    return {
      platform: p,
      label: labelOf(p),
      mentioned: hit.length,
      total: list.length,
      rate: pct(hit.length, list.length),
      avgPosition: avg(hit.map((r) => r.brand_mentions[0]?.position).filter((x): x is number => typeof x === "number")),
    };
  });
  const intents = [...new Set(discovery.map((r) => r.intent))];
  const byIntent = intents.map((intent) => {
    const list = discovery.filter((r) => r.intent === intent);
    return { intent, label: INTENT_LABELS[intent], mentioned: list.filter((r) => r.brand_mentioned).length, total: list.length };
  });
  const brandMentioned = discovery.filter((r) => r.brand_mentioned).length;
  const brandKnowledge = ok.filter((r) => r.intent === "brand").map((r) => evidenceOf(r));

  // --- Competitors ---
  const totalMentions = discovery.reduce((a, r) => a + r.competitor_mentions.length + (r.brand_mentioned ? 1 : 0), 0);
  const comps = competitors
    .map((c) => {
      const hits = discovery.filter((r) => r.competitor_mentions.some((m) => m.name === c.name));
      const byP: Record<string, number> = {};
      for (const p of platforms) byP[p] = hits.filter((r) => r.platform === p).length;
      return {
        name: c.name,
        source: c.source,
        website: c.website,
        answers: hits.length,
        rate: pct(hits.length, discovery.length),
        shareOfVoice: pct(hits.length, totalMentions),
        avgPosition: avg(hits.map((r) => r.competitor_mentions.find((m) => m.name === c.name)?.position ?? 0).filter((x) => x > 0)),
        byPlatform: byP,
        evidence: hits.slice(0, 3).map((r) => ({
          queryId: r.id,
          platform: r.platform,
          quote: r.competitor_mentions.find((m) => m.name === c.name)?.snippet || excerpt(r.response_text, 240),
        })),
      };
    })
    // A competitor found in answers must be backed by at least one stored answer; user-listed
    // competitors are always shown (with 0 when AI never named them).
    .filter((c) => c.source === "user" || c.answers > 0)
    .sort((a, b) => b.answers - a.answers);

  // --- Answers (AI recommendation analysis) ---
  const answers = ok.map((r) => ({
    queryId: r.id,
    question: r.question,
    intent: r.intent,
    platform: r.platform,
    model: r.model,
    brandMentioned: r.brand_mentioned,
    brandPosition: r.brand_mentions[0]?.position ?? null,
    named: r.competitor_mentions.map((m) => m.name),
    citations: r.cited_urls.length,
    excerpt: excerpt(r.response_text),
    askedAt: new Date(r.created_at).toISOString(),
  }));

  // --- Sources ---
  type Dom = { domain: string; type: SourceType; citations: number; comps: Set<string>; brand: boolean; urls: Set<string>; viaRedirect: boolean; rows: Set<number> };
  const doms = new Map<string, Dom>();
  for (const r of ok) {
    for (const c of r.cited_urls) {
      const { domain, viaRedirect } = domainOf(c.url, c.title);
      const cls = classifyDomain(domain, customerHost, compKeys);
      const d = doms.get(domain) ?? { domain, type: cls.type, citations: 0, comps: new Set(), brand: false, urls: new Set(), viaRedirect, rows: new Set() };
      d.citations++;
      d.rows.add(r.id);
      if (d.urls.size < 3) d.urls.add(c.url);
      for (const m of r.competitor_mentions) d.comps.add(m.name);
      if (r.brand_mentioned) d.brand = true;
      doms.set(domain, d);
    }
  }
  const domList = [...doms.values()].sort((a, b) => b.citations - a.citations);
  const typeCounts = new Map<SourceType, number>();
  for (const d of domList) typeCounts.set(d.type, (typeCounts.get(d.type) ?? 0) + d.citations);
  const totalCitations = domList.reduce((a, d) => a + d.citations, 0);

  // --- Opportunities: per question ---
  const competitorWins = (r: QueryRow) => r.competitor_mentions.length > 0 && !r.brand_mentioned;
  const accOf = (r: QueryRow) => {
    if (r.cited_urls.length === 0) return SCORING_CONFIG.unknownAccessibility;
    const vals = r.cited_urls.map((c) => {
      const { domain } = domainOf(c.url, c.title);
      return SCORING_CONFIG.accessibility[classifyDomain(domain, customerHost, compKeys).type];
    });
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const skipWords = [input.business.country, ...competitors.map((c) => c.name)];
  const opportunities: Opportunity[] = [];
  const byQuestion = new Map<string, QueryRow[]>();
  for (const r of discovery) byQuestion.set(r.question_key, [...(byQuestion.get(r.question_key) ?? []), r]);
  for (const [key, list] of byQuestion) {
    const wins = list.filter(competitorWins);
    if (wins.length === 0) continue;
    const first = list[0];
    const factors: ScoreFactors = {
      competitorVisibility: wins.length / list.length,
      sourceAccessibility: wins.reduce((a, r) => a + accOf(r), 0) / wins.length,
      intent: INTENT_WEIGHTS[first.intent],
      contentGap: contentGapFor(first.intent, first.question, input.customerPages, skipWords),
    };
    const named = [...new Set(wins.flatMap((r) => r.competitor_mentions.map((m) => m.name)))];
    opportunities.push({
      id: `q-${key}`,
      type: "question",
      title: first.question,
      score: opportunityScore(factors),
      factors,
      intent: first.intent,
      competitors: named,
      explanation:
        list.length === 1
          ? `${shortLabel(first.platform)} recommended ${named.slice(0, 3).join(", ")}${named.length > 3 ? " and others" : ""} without mentioning ${input.business.name}.`
          : `${wins.length} of ${list.length} answers recommended ${named.slice(0, 3).join(", ")}${named.length > 3 ? " and others" : ""} without mentioning ${input.business.name}.`,
      evidence: wins.map((r) => evidenceOf(r, r.competitor_mentions[0]?.snippet || undefined)),
    });
  }

  // --- Opportunities: per source domain named in answers ---
  for (const d of domList) {
    if (d.type === "customer" || d.type === "competitor") continue;
    const list = ok.filter((r) => d.rows.has(r.id) && r.intent !== "brand");
    const wins = list.filter(competitorWins);
    if (wins.length === 0) continue;
    const factors: ScoreFactors = {
      competitorVisibility: wins.length / list.length,
      sourceAccessibility: SCORING_CONFIG.accessibility[d.type],
      intent: wins.reduce((a, r) => a + INTENT_WEIGHTS[r.intent], 0) / wins.length,
      contentGap: d.brand ? 0.3 : 1,
    };
    opportunities.push({
      id: `s-${d.domain}`,
      type: "source",
      title: `Earn a presence on ${d.domain}`,
      score: opportunityScore(factors),
      factors,
      domain: d.domain,
      sourceType: d.type,
      competitors: [...d.comps],
      explanation: `${AI} named ${d.domain} (${SOURCE_TYPE_LABELS[d.type].toLowerCase()}) ${d.citations} time${d.citations === 1 ? "" : "s"} in answers that recommended ${[...d.comps].slice(0, 3).join(", ") || "competitors"}${d.brand ? "" : ` but never alongside ${input.business.name}`}.`,
      evidence: wins.slice(0, 5).map((r) => evidenceOf(r, `Named in the answer: ${[...d.urls][0] ?? d.domain}`)),
    });
  }
  opportunities.sort((a, b) => b.score - a.score);

  // --- Weaknesses (observed quotes) ---
  const weaknesses: Report["weaknesses"] = [];
  for (const c of competitors) {
    for (const r of ok) {
      for (const quote of weaknessSentences(r.response_text ?? "", c.aliases).slice(0, 2)) {
        if (!weaknesses.some((w) => w.quote === quote)) weaknesses.push({ competitor: c.name, quote, platform: r.platform, question: r.question, queryId: r.id });
      }
    }
  }

  // --- Content gaps ---
  const contentGaps: Report["contentGaps"] = [];
  const cust = (k: keyof PageData["signals"]) => input.customerPages.some((p) => p.signals[k]);
  const signalNames: [keyof PageData["signals"], string, string][] = [
    ["hasComparison", "No comparison content", "AI answers to comparison questions draw on pages that compare providers directly."],
    ["hasAlternatives", "No “alternatives” content", "Buyers ask AI for alternatives to well-known providers; a dedicated page gives AI something to cite."],
    ["hasPricing", "No visible pricing information", "Value and pricing questions favour providers with clear, crawlable pricing."],
    ["hasFaq", "No FAQ section", "Direct question-and-answer content is easy for AI systems to quote."],
    ["hasReviewsOrTestimonials", "No reviews or testimonials on site", "Social proof on your site and on review platforms supports recommendations."],
    ["hasCaseStudies", "No case studies", "Concrete customer results give AI evidence to describe what you are good at."],
    ["hasSchemaOrg", "No structured data (schema.org)", "Structured data helps machines understand your products, pricing and reviews."],
  ];
  if (input.customerPages.length > 0) {
    for (const [k, title, why] of signalNames) {
      if (cust(k)) continue;
      const compsWith = input.competitorPages.filter((cp) => cp.page.signals[k]);
      contentGaps.push({
        title,
        detail: compsWith.length
          ? `${why} Competitor pages that have it: ${[...new Set(compsWith.map((c) => c.competitor))].join(", ")}.`
          : why,
        kind: compsWith.length ? "observed" : "calculated",
        evidence: [
          `Checked on your site: ${input.customerPages.map((p) => p.finalUrl).join(", ")}`,
          ...compsWith.slice(0, 3).map((c) => `${c.competitor}: ${c.page.finalUrl}`),
        ],
      });
    }
  }
  for (const o of opportunities.filter((o) => o.type === "question" && o.factors.contentGap >= 0.7).slice(0, 5)) {
    contentGaps.push({
      title: `No page clearly answers: “${o.title}”`,
      detail: `Competitors are recommended for this question and your fetched pages cover few of its key terms (content-gap factor ${o.factors.contentGap.toFixed(2)}).`,
      kind: "calculated",
      evidence: o.evidence.slice(0, 2).map((e) => `${shortLabel(e.platform)} answer #${e.queryId}`),
    });
  }

  // --- Actions (rule-based recommendations, each tied to opportunities) ---
  const actions = buildActions(input.business.name, opportunities, contentGaps, shortLabel);
  const { plan7, plan30 } = buildPlans(actions);

  // --- Hero finding: the top opportunity, stated plainly, with its first fix and one quote ---
  const top = opportunities[0];
  let heroFinding: HeroFinding | null = null;
  if (top) {
    const competitor = top.competitors[0] ?? null;
    const evidence = top.evidence[0] ?? null;
    const fromAnswer = evidence ? ok.find((r) => r.id === evidence.queryId) : undefined;
    const source = top.type === "source" ? (top.domain ?? null) : fromAnswer?.cited_urls[0] ? domainOf(fromAnswer.cited_urls[0].url, fromAnswer.cited_urls[0].title).domain : null;
    heroFinding = {
      headline:
        top.type === "question"
          ? `${competitor ?? "A competitor"} is recommended instead of ${input.business.name} for “${top.title}”`
          : `${top.domain} is named for ${competitor ?? "competitors"}, never for ${input.business.name}`,
      competitor,
      question: top.type === "question" ? top.title : null,
      source,
      firstAction: actions.find((a) => a.opportunityIds.includes(top.id))?.title ?? actions[0]?.title ?? null,
      score: top.score,
      evidence,
    };
  }

  // --- Limitations ---
  const limitations: string[] = [
    ...(input.simulated
      ? []
      : [
          "This report measures one AI platform: Google Gemini, through the Gemini API, without live web search. It does not measure ChatGPT, Claude, Perplexity, Google AI Overviews or the consumer Gemini app, which can search the web and personalise answers.",
          "Without web search, Gemini answers from what the model learned in training. Changes you make online can take months to show up, usually when Google updates the model.",
          "Websites in the source analysis are the ones Gemini named in its answers. Gemini did not open them while answering.",
        ]),
    "AI answers vary between runs. Rates are measured on this sample of questions at the time shown, not on all possible questions.",
    "Opportunity scores are a relative priority index from the published formula, not a probability of being recommended.",
  ];
  if (input.simulated) limitations.unshift("SIMULATED DATA: this report was produced with the synthetic development connector. It contains no real AI research.");
  if (input.siteError) limitations.push(`Your website could not be read (${input.siteError}). Content-gap factors use a neutral value of ${SCORING_CONFIG.unknownContentGap}.`);
  if (input.pagesSkippedByRobots) limitations.push(`${input.pagesSkippedByRobots} page${input.pagesSkippedByRobots === 1 ? " was" : "s were"} not read because your robots.txt does not allow it. Content gaps only reflect the pages we were allowed to read.`);
  if (failed.length) limitations.push(`${failed.length} question${failed.length === 1 ? "" : "s"} got no answer from Gemini after several tries and ${failed.length === 1 ? "is" : "are"} excluded from all rates.`);
  if (domList.some((d) => d.viaRedirect)) limitations.push("Some links in the answers were Google redirect links; the source domain shown is the one the answer gives for them.");
  if (profile.source === "rules") limitations.push("Your business category was set from the industry you selected, not inferred from your website.");
  if (competitors.length === 0) limitations.push("No competitors were supplied or found repeatedly in answers, so competitor metrics are empty.");

  const times = rows.map((r) => new Date(r.created_at).getTime()).filter(Number.isFinite);
  const topComp = comps[0];
  const brandRate = pct(brandMentioned, discovery.length);
  const points: Report["executiveSummary"]["points"] = [
    { kind: "calculated", text: `${AI} mentioned ${input.business.name} in ${brandMentioned} of ${discovery.length} answers (${brandRate}%) to buyer questions about ${profile.category} in ${input.business.country}.` },
  ];
  if (topComp && topComp.answers > 0) points.push({ kind: "calculated", text: `${topComp.name} was the most-recommended tracked competitor, appearing in ${topComp.answers} answers (${topComp.rate}%).` });
  if (domList[0]) points.push({ kind: "observed", text: `The website ${ai} named most often was ${domList[0].domain} (${SOURCE_TYPE_LABELS[domList[0].type].toLowerCase()}), ${domList[0].citations} time${domList[0].citations === 1 ? "" : "s"}.` });
  if (opportunities[0]) points.push({ kind: "calculated", text: `${opportunities.length} opportunities were found; the highest-ranked is “${opportunities[0].title}” (index ${opportunities[0].score}/100).` });
  if (actions[0]) points.push({ kind: "recommendation", text: `Start with: ${actions[0].title}.` });

  return {
    version: 1,
    kind: input.kind,
    generatedAt: new Date().toISOString(),
    simulated: input.simulated,
    business: { ...input.business, category: profile.category, profileSource: profile.source },
    coverage: {
      platforms: platforms.map((p) => ({
        platform: p,
        label: labelOf(p),
        model: rows.find((r) => r.platform === p)?.model ?? "",
        answers: ok.filter((r) => r.platform === p).length,
        errors: failed.filter((r) => r.platform === p).length,
      })),
      questions: new Set(rows.map((r) => r.question_key)).size,
      answers: ok.length,
      failed: failed.length,
      from: times.length ? new Date(Math.min(...times)).toISOString() : new Date().toISOString(),
      to: times.length ? new Date(Math.max(...times)).toISOString() : new Date().toISOString(),
    },
    executiveSummary: {
      headline:
        discovery.length === 0
          ? `No answers could be collected from ${ai}.`
          : brandRate === 0
            ? `${AI} did not mention ${input.business.name} in any answer measured.`
            : brandRate < 50
              ? `${input.business.name} appears in ${brandRate}% of ${ai}'s answers. Competitors hold most of the spots.`
              : `${input.business.name} appears in ${brandRate}% of ${ai}'s answers. The work is defending and widening that lead.`,
      points,
      aiNarrative: [],
    },
    brandVisibility: { mentioned: brandMentioned, total: discovery.length, rate: brandRate, byPlatform, byIntent, brandKnowledge },
    competitors: comps,
    answers,
    sources: {
      totalCitations,
      uniqueDomains: domList.length,
      byType: [...typeCounts.entries()].map(([type, count]) => ({ type, label: SOURCE_TYPE_LABELS[type], count })).sort((a, b) => b.count - a.count),
      topDomains: domList.slice(0, 25).map((d) => ({
        domain: d.domain,
        type: d.type,
        label: SOURCE_TYPE_LABELS[d.type],
        citations: d.citations,
        competitorsAlongside: [...d.comps],
        brandAlongside: d.brand,
        sampleUrls: [...d.urls],
        viaRedirect: d.viaRedirect,
      })),
    },
    contentGaps,
    weaknesses: weaknesses.slice(0, 20),
    opportunities,
    actions,
    plan7,
    plan30,
    limitations,
    scoring: SCORING_CONFIG,
    heroFinding,
    progress: null,
  };
}

function buildActions(brand: string, opps: Opportunity[], gaps: Report["contentGaps"], labelOf: (p: string) => string): Action[] {
  const actions: Action[] = [];
  const add = (a: Omit<Action, "id">) => {
    const existing = actions.find((x) => x.title === a.title);
    if (existing) {
      existing.opportunityIds.push(...a.opportunityIds);
      existing.priority = Math.max(existing.priority, a.priority);
      return;
    }
    actions.push({ ...a, id: `a${actions.length + 1}` });
  };
  for (const o of opps.slice(0, 30)) {
    const top = o.competitors[0];
    const platforms = [...new Set(o.evidence.map((e) => labelOf(e.platform)))].join(", ");
    if (o.type === "question") {
      switch (o.intent) {
        case "alternatives": {
          const target = o.title.match(/alternatives to (.+?)\?/i)?.[1] ?? top;
          add({
            title: `Publish a “${target} alternatives” page`,
            why: `${platforms} answered “${o.title}” without naming ${brand}.`,
            steps: [`Create a page titled “Best ${target} alternatives” that honestly compares options, including ${brand}.`, "State who each option suits, with pricing and key differences.", "Link it from your main navigation or footer so crawlers find it."],
            effort: "medium",
            priority: o.score,
            opportunityIds: [o.id],
          });
          break;
        }
        case "comparison":
          add({
            title: `Publish “${brand} vs ${top}” comparison content`,
            why: `Comparison answers on ${platforms} feature ${o.competitors.slice(0, 2).join(" and ")}.`,
            steps: [`Write a factual ${brand} vs ${top} page with a feature and pricing table.`, "Say clearly where each option is the better fit.", "Add FAQ answers to the questions buyers ask when comparing."],
            effort: "medium",
            priority: o.score,
            opportunityIds: [o.id],
          });
          break;
        case "pricing":
          add({
            title: "Publish clear, crawlable pricing",
            why: `Value-for-money answers on ${platforms} recommend ${o.competitors.slice(0, 3).join(", ")}.`,
            steps: ["Put plan prices (or typical project ranges) in plain HTML text, not only images.", "Explain what is included at each level.", "Add a short “Is it worth it?” section with concrete outcomes."],
            effort: "low",
            priority: o.score,
            opportunityIds: [o.id],
          });
          break;
        case "reviews":
          add({
            title: "Run a review-collection push",
            why: `Review-focused answers on ${platforms} recommend ${o.competitors.slice(0, 3).join(", ")}.`,
            steps: ["Ask your 20 happiest customers for a review on the review sites Gemini names (see the source analysis).", "Show selected testimonials on your site with names and companies, with permission.", "Reply to existing reviews."],
            effort: "medium",
            priority: o.score,
            opportunityIds: [o.id],
          });
          break;
        default:
          add({
            title: `Create a buyer-guide page answering “${o.title}”`,
            why: o.explanation,
            steps: ["Write a page that answers the question directly in the first paragraph.", `Explain who ${brand} is best for, with proof (numbers, case studies, reviews).`, "Use the question's wording in the title and a heading."],
            effort: "medium",
            priority: o.score - 5,
            opportunityIds: [o.id],
          });
      }
    } else if (o.domain && o.sourceType) {
      const domain = o.domain;
      const steps: Record<string, string[]> = {
        review_site: [`Claim or create your ${domain} profile and complete every field.`, "Invite recent customers to leave a review there.", "Add your category and comparison tags so you appear on the same lists as competitors."],
        community: [`Find the ${domain} threads where these questions are discussed (the sites named are in the evidence).`, "Answer helpfully and disclose that you work for the company.", "Do not post promotional spam; it gets removed and can hurt your reputation."],
        directory: [`Create or complete a listing on ${domain}.`, "Use the same category wording buyers use in their questions.", "Add screenshots, pricing and reviews where the directory allows it."],
        video: [`Publish a short video on ${domain} that answers that question directly.`, "Put the question in the title and a clear summary in the description.", "Link back to the relevant page on your site."],
        social: [`Publish a post or article on ${domain} that answers that question.`, "Include concrete numbers or examples.", "Link to your detailed page."],
        editorial: [`Read the article(s) on ${domain} that cover these questions and note how providers are listed.`, "Contact the author or editor with a short, factual pitch for inclusion, with proof.", "Offer data, a quote or a demo account to make updating easy."],
        reference: [`Check whether ${brand} meets ${domain}'s notability and sourcing rules before doing anything.`, "Do not write promotional entries about your own company.", "Focus on earning independent coverage that reference sites can cite."],
      };
      add({
        title: o.sourceType === "editorial" ? `Pitch for inclusion on ${domain}` : `Build your presence on ${domain}`,
        why: o.explanation,
        steps: steps[o.sourceType] ?? steps.editorial,
        effort: o.sourceType === "editorial" || o.sourceType === "reference" ? "high" : o.sourceType === "directory" || o.sourceType === "review_site" ? "low" : "medium",
        priority: o.score,
        opportunityIds: [o.id],
      });
    }
  }
  for (const g of gaps) {
    if (g.title.startsWith("No structured data"))
      add({ title: "Add schema.org structured data", why: g.detail, steps: ["Add Organization and Product/Service markup.", "Add FAQPage markup to your FAQ.", "Validate it with a structured-data testing tool."], effort: "low", priority: 40, opportunityIds: [] });
    if (g.title.startsWith("No FAQ"))
      add({ title: "Add an FAQ answering the top buyer questions", why: g.detail, steps: ["Use the questions in this report as headings.", "Answer each in 2–4 plain sentences.", "Keep answers factual and up to date."], effort: "low", priority: 45, opportunityIds: [] });
    if (g.title.startsWith("No case studies"))
      add({ title: "Publish two customer case studies", why: g.detail, steps: ["Pick customers with measurable results.", "Structure: problem, what you did, numbers, quote.", "Link them from your homepage."], effort: "medium", priority: 35, opportunityIds: [] });
  }
  return actions.sort((a, b) => b.priority - a.priority).slice(0, 20).map((a, i) => ({ ...a, id: `a${i + 1}` }));
}

function buildPlans(actions: Action[]) {
  const quick = actions.filter((a) => a.effort !== "high").slice(0, 5);
  const plan7: Report["plan7"] = [];
  const days = [
    ["Day 1", (a: Action) => `Review the evidence for “${a.title}” and assign an owner.`],
    ["Day 2", (a: Action) => a.steps[0]],
    ["Day 3", (a: Action) => a.steps[0]],
    ["Day 4", (a: Action) => a.steps[1] ?? a.steps[0]],
    ["Day 5", (a: Action) => a.steps[1] ?? a.steps[0]],
    ["Day 6", (a: Action) => a.steps[2] ?? a.steps[0]],
    ["Day 7", () => "Publish what is ready and note the date, so the next re-check can be compared with it."],
  ] as const;
  if (quick.length) {
    plan7.push({ day: days[0][0], tasks: quick.map((a) => ({ actionId: a.id, task: days[0][1](a) })) });
    for (let d = 1; d < 6; d++) {
      const a = quick[(d - 1) % quick.length];
      plan7.push({ day: days[d][0], tasks: [{ actionId: a.id, task: `${a.title}: ${days[d][1](a)}` }] });
    }
    plan7.push({ day: "Day 7", tasks: [{ actionId: quick[0].id, task: days[6][1]() }] });
  }
  const rest = actions.filter((a) => !quick.includes(a));
  const weeks: Report["plan30"] = [
    { week: "Week 1", focus: "Quick wins", tasks: quick.map((a) => ({ actionId: a.id, task: a.title })) },
    { week: "Week 2", focus: "Content that answers buyer questions", tasks: rest.filter((a) => a.effort === "medium").slice(0, 4).map((a) => ({ actionId: a.id, task: a.title })) },
    { week: "Week 3", focus: "Third-party sources Gemini names", tasks: rest.filter((a) => a.effort === "high" || /presence|pitch/i.test(a.title)).slice(0, 4).map((a) => ({ actionId: a.id, task: a.title })) },
    { week: "Week 4", focus: "Measure and iterate", tasks: [{ actionId: "", task: "Note what you published, then compare the next re-check with this report." }, ...rest.slice(8, 11).map((a) => ({ actionId: a.id, task: a.title }))] },
  ];
  return { plan7, plan30: weeks.filter((w) => w.tasks.length > 0) };
}

/** What the free preview reveals. Locked items are counted, never sent. */
/** Compares a re-check with the previous full report. Observed counts only; no interpretation. */
export function compareReports(prev: Report, cur: Report): Progress {
  const prevQ = new Set(prev.answers.map((a) => a.question));
  const curQ = new Set(cur.answers.map((a) => a.question));
  const sameQuestions = prevQ.size === curQ.size && [...curQ].every((q) => prevQ.has(q));
  const names = [...new Set([...prev.competitors.map((c) => c.name), ...cur.competitors.map((c) => c.name)])];
  const prevDomains = new Set(prev.sources.topDomains.map((d) => d.domain));
  const curDomains = new Set(cur.sources.topDomains.map((d) => d.domain));
  const prevWithYou = new Set(prev.sources.topDomains.filter((d) => d.brandAlongside).map((d) => d.domain));
  return {
    previousGeneratedAt: prev.generatedAt,
    sameQuestions,
    brandRate: { before: prev.brandVisibility.rate, after: cur.brandVisibility.rate },
    byPlatform: cur.brandVisibility.byPlatform.map((b) => ({
      platform: b.platform,
      label: b.label,
      before: prev.brandVisibility.byPlatform.find((x) => x.platform === b.platform)?.rate ?? null,
      after: b.rate,
    })),
    competitors: names
      .map((name) => ({ name, before: prev.competitors.find((c) => c.name === name)?.answers ?? 0, after: cur.competitors.find((c) => c.name === name)?.answers ?? 0 }))
      .sort((a, b) => b.after - a.after),
    newSources: [...curDomains].filter((d) => !prevDomains.has(d)).slice(0, 10),
    lostSources: [...prevDomains].filter((d) => !curDomains.has(d)).slice(0, 10),
    nowCitedWithYou: cur.sources.topDomains.filter((d) => d.brandAlongside && !prevWithYou.has(d.domain)).map((d) => d.domain),
  };
}

export function toPreview(r: Report) {
  return {
    kind: r.kind,
    simulated: r.simulated,
    generatedAt: r.generatedAt,
    business: r.business,
    coverage: r.coverage,
    headline: r.executiveSummary.headline,
    // The preview shows the single most important finding and its first fix: something a quick
    // manual check would not surface. The rest of the opportunities stay locked.
    heroFinding: r.heroFinding ?? null,
    brandVisibility: { mentioned: r.brandVisibility.mentioned, total: r.brandVisibility.total, rate: r.brandVisibility.rate, byPlatform: r.brandVisibility.byPlatform },
    competitors: r.competitors.slice(0, 5).map((c) => ({ name: c.name, source: c.source, answers: c.answers, rate: c.rate })),
    evidence: r.answers.filter((a) => a.named.length > 0).slice(0, 3),
    sampleSources: r.sources.topDomains.slice(0, 3).map((d) => ({ domain: d.domain, label: d.label, citations: d.citations })),
    locked: {
      opportunities: r.opportunities.length,
      opportunityTypes: [...new Set(r.opportunities.map((o) => (o.type === "source" ? `Source: ${SOURCE_TYPE_LABELS[o.sourceType ?? "editorial"]}` : INTENT_LABELS[o.intent ?? "best"])))].slice(0, 6),
      actions: r.actions.length,
      contentGaps: r.contentGaps.length,
      weaknesses: r.weaknesses.length,
      sources: r.sources.uniqueDomains,
    },
    limitations: r.limitations,
  };
}
export type PreviewData = ReturnType<typeof toPreview>;
