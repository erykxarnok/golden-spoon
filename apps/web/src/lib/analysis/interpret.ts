import { z } from "zod";
import { parseJsonLoose, type Connector } from "../research/connectors";
import { isStopError } from "../research/questions";
import type { CompetitorDef, Report } from "./report";

/**
 * Removes discovered "competitors" that are not businesses or products (e.g. a bold heading such as
 * "Affordable plans"). Removal only: it can never add a name. User-supplied competitors are always kept.
 * On any failure the list is returned unchanged.
 */
export async function filterCompetitors(llm: Connector, comps: CompetitorDef[], category: string): Promise<CompetitorDef[]> {
  const discovered = comps.filter((c) => c.source === "discovered").map((c) => c.name);
  if (discovered.length === 0) return comps;
  try {
    const out = await llm.complete(
      "You check whether strings are names of companies, brands or products. Reply with JSON only.",
      `Category context: ${category}\nCandidates: ${JSON.stringify(discovered)}\nReturn {"businesses": [the candidates that are names of a company, brand or product, copied exactly]}`,
      { purpose: "competitors", json: true },
    );
    const parsed = z.object({ businesses: z.array(z.string()) }).safeParse(parseJsonLoose(out));
    if (!parsed.success) return comps;
    const keep = new Set(parsed.data.businesses);
    return comps.filter((c) => c.source === "user" || keep.has(c.name));
  } catch (e) {
    if (isStopError(e)) throw e;
    return comps;
  }
}

const schema = z.object({
  insights: z.array(z.object({ text: z.string().min(20).max(600), evidence: z.array(z.number().int()).min(1).max(6) })).max(6),
});

/**
 * Optional AI interpretation of the measured data. Each insight must cite answer IDs that exist in
 * the report; insights citing unknown IDs are dropped. Always labelled "AI interpretation" in the UI.
 */
export async function interpret(llm: Connector, report: Report): Promise<Report["executiveSummary"]["aiNarrative"]> {
  const ids = new Set(report.answers.map((a) => a.queryId));
  const answers = report.answers.slice(0, 40).map((a) => ({
    id: a.queryId,
    platform: a.platform,
    question: a.question,
    brandMentioned: a.brandMentioned,
    named: a.named,
    excerpt: a.excerpt.slice(0, 350),
  }));
  const payload = {
    business: report.business,
    brandVisibility: { rate: report.brandVisibility.rate, byPlatform: report.brandVisibility.byPlatform },
    competitors: report.competitors.slice(0, 8),
    topSources: report.sources.topDomains.slice(0, 8).map((d) => ({ domain: d.domain, type: d.type, citations: d.citations })),
    answers,
  };
  try {
    const out = await llm.complete(
      "You are a careful analyst. Interpret ONLY the data provided. Never invent competitors, numbers, rankings or sources. Every insight must cite the answer ids that support it. Reply with JSON only.",
      `Data:\n${JSON.stringify(payload)}\n\nWrite 3-5 short, plain-English insights for a business owner about why competitors are recommended instead of ${report.business.name} and what pattern the evidence shows. The answers come from Gemini without web search, so they reflect what the model learned in training. Return {"insights":[{"text":"...","evidence":[answer ids]}]}`,
      { purpose: "insights", json: true },
    );
    const parsed = schema.safeParse(parseJsonLoose(out));
    if (!parsed.success) return [];
    return parsed.data.insights
      .map((i) => ({ text: i.text, evidence: i.evidence.filter((id) => ids.has(id)) }))
      .filter((i) => i.evidence.length > 0);
  } catch (e) {
    if (isStopError(e)) throw e;
    return [];
  }
}
