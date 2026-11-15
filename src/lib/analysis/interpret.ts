import { z } from "zod";
import { parseJsonLoose, type Connector } from "../research/connectors";
import type { Report } from "./report";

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
      `Data:\n${JSON.stringify(payload)}\n\nWrite 3-5 short, plain-English insights for a business owner about why competitors are recommended instead of ${report.business.name} and what pattern the evidence shows. Return {"insights":[{"text":"...","evidence":[answer ids]}]}`,
    );
    const parsed = schema.safeParse(parseJsonLoose(out));
    if (!parsed.success) return [];
    return parsed.data.insights
      .map((i) => ({ text: i.text, evidence: i.evidence.filter((id) => ids.has(id)) }))
      .filter((i) => i.evidence.length > 0);
  } catch {
    return [];
  }
}
