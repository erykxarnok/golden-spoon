import PDFDocument from "pdfkit";
import type { Report } from "./analysis/report";
import { INTENT_LABELS } from "./research/questions";
import { PLATFORM_LABELS } from "./research/connectors";

const INK = "#0a0d1f";
const MUTED = "#4a5068";
const LINE = "#e3e6ee";
const BRAND = "#1fc99b"; // print-friendly aurora mint
const VIOLET = "#6a4ff5";
const KIND_LABEL = { observed: "OBSERVED", calculated: "CALCULATED", interpretation: "AI INTERPRETATION", recommendation: "RECOMMENDATION" } as const;

// Built-in PDF fonts cover Latin-1 plus common punctuation; replace anything else.
const safe = (s: string) =>
  String(s ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?");

export async function renderReportPdf(r: Report, opts: { testPayment: boolean }): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margins: { top: 56, bottom: 56, left: 56, right: 56 }, info: { Title: `Fifty Worlds report - ${safe(r.business.name)}`, Author: "Fifty Worlds" }, bufferPages: true });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));
  const W = doc.page.width - 112;

  const h1 = (t: string) => doc.font("Helvetica-Bold").fontSize(22).fillColor(INK).text(safe(t), { width: W });
  const h2 = (n: number, t: string) => {
    if (doc.y > doc.page.height - 160) doc.addPage();
    doc.moveDown(1.2);
    const y = doc.y;
    doc.rect(56, y + 2, 3, 16).fill(BRAND);
    doc.font("Helvetica-Bold").fontSize(15).fillColor(INK).text(`${n}. ${safe(t)}`, 66, y, { width: W - 10 });
    doc.moveDown(0.5);
    doc.x = 56;
  };
  const p = (t: string, color = INK, size = 10) => doc.font("Helvetica").fontSize(size).fillColor(color).text(safe(t), 56, doc.y, { width: W, lineGap: 2 });
  const tag = (kind: keyof typeof KIND_LABEL) => doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(KIND_LABEL[kind], 56, doc.y, { width: W, characterSpacing: 0.6 });
  const bullet = (t: string) => {
    doc.font("Helvetica").fontSize(10).fillColor(INK).text(`-  ${safe(t)}`, 64, doc.y, { width: W - 8, lineGap: 2 });
    doc.x = 56;
  };
  const rule = () => {
    doc.moveDown(0.4);
    doc.moveTo(56, doc.y).lineTo(56 + W, doc.y).strokeColor(LINE).lineWidth(0.7).stroke();
    doc.moveDown(0.4);
  };
  const table = (cols: { label: string; w: number }[], rows: string[][]) => {
    const draw = (cells: string[], bold: boolean) => {
      if (doc.y > doc.page.height - 90) doc.addPage();
      const y = doc.y;
      let x = 56;
      let maxH = 0;
      cells.forEach((c, i) => {
        const w = cols[i].w * W;
        doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(8.5).fillColor(bold ? MUTED : INK);
        const h = doc.heightOfString(safe(c), { width: w - 6 });
        doc.text(safe(c), x, y, { width: w - 6 });
        maxH = Math.max(maxH, h);
        x += w;
      });
      doc.y = y + maxH + 5;
      doc.moveTo(56, doc.y - 2).lineTo(56 + W, doc.y - 2).strokeColor(LINE).lineWidth(0.5).stroke();
    };
    draw(cols.map((c) => c.label), true);
    for (const row of rows) draw(row, false);
    doc.x = 56;
    doc.moveDown(0.5);
  };

  // ---- Cover ----
  doc.rect(0, 0, doc.page.width * 0.6, 6).fill(BRAND);
  doc.rect(doc.page.width * 0.6, 0, doc.page.width * 0.4, 6).fill(VIOLET);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text("Fifty Worlds", 56, 56);
  doc.font("Helvetica").fontSize(9).fillColor(MUTED).text("AI Search Visibility & Competitive Intelligence");
  doc.moveDown(5);
  doc.font("Helvetica").fontSize(11).fillColor(MUTED).text("AI Competitor Report");
  doc.moveDown(0.3);
  h1(r.business.name);
  p(`${r.business.website}  |  ${r.business.industry}  |  ${r.business.country}`, MUTED);
  doc.moveDown(1);
  p(r.executiveSummary.headline, INK, 13);
  doc.moveDown(2);
  p(`Research period: ${r.coverage.from.slice(0, 10)} to ${r.coverage.to.slice(0, 10)} (UTC)`, MUTED, 9);
  p(`Platforms: ${r.coverage.platforms.map((x) => `${x.label} [${x.model}]`).join(", ")}`, MUTED, 9);
  if (!r.simulated && r.coverage.platforms.every((x) => x.platform === "gemini"))
    p("Scope: Google Gemini answers through the official Gemini API, without web search. Not the Gemini app, Google AI Overviews, ChatGPT, Claude or Perplexity.", MUTED, 9);
  p(`${r.coverage.questions} questions, ${r.coverage.answers} answers collected${r.coverage.failed ? `, ${r.coverage.failed} failed requests excluded` : ""}.`, MUTED, 9);
  if (r.business.preparedBy) p(`Prepared by ${r.business.preparedBy}`, INK, 10);
  if (r.simulated || opts.testPayment) {
    doc.moveDown(1.5);
    doc.font("Helvetica-Bold").fontSize(10).fillColor("#b42318");
    if (r.simulated) doc.text("SIMULATED DATA - produced by the development connector. Not real AI research.", { width: W });
    if (opts.testPayment) doc.text("TEST MODE - unlocked by a test payment. No real payment was made.", { width: W });
  }

  // ---- Re-check: what changed ----
  doc.addPage();
  if (r.progress) {
    const pr = r.progress;
    doc.font("Helvetica-Bold").fontSize(15).fillColor(INK).text(safe(`What changed since ${pr.previousGeneratedAt.slice(0, 10)}`), 56, doc.y, { width: W });
    tag("calculated");
    if (!pr.sameQuestions) p("The question set differs from the previous run, so changes are indicative.", MUTED, 9);
    const delta = Math.round((pr.brandRate.after - pr.brandRate.before) * 10) / 10;
    p(`Your visibility: ${pr.brandRate.before}% -> ${pr.brandRate.after}% (${delta > 0 ? "+" : ""}${delta} points).`, INK, 11);
    for (const b of pr.byPlatform) p(`${b.label}: ${b.before === null ? "new" : `${b.before}%`} -> ${b.after}%`, MUTED, 9);
    doc.moveDown(0.3);
    table(
      [{ label: "Competitor", w: 0.6 }, { label: "Before", w: 0.2 }, { label: "After", w: 0.2 }],
      pr.competitors.slice(0, 10).map((c) => [c.name, String(c.before), String(c.after)]),
    );
    if (pr.nowCitedWithYou.length) p(`Now named in answers that also name you: ${pr.nowCitedWithYou.join(", ")}`, INK, 9);
    if (pr.newSources.length) p(`Newly named sources: ${pr.newSources.join(", ")}`, MUTED, 9);
    if (pr.lostSources.length) p(`No longer named: ${pr.lostSources.join(", ")}`, MUTED, 9);
    doc.moveDown(1);
  }

  // ---- 1. Executive summary ----
  h2(1, "Executive summary");
  if (r.heroFinding) {
    const hf = r.heroFinding;
    const y = doc.y;
    doc.rect(56, y, W, 4).fill(BRAND);
    doc.moveDown(0.6);
    doc.font("Helvetica-Bold").fontSize(8).fillColor(MUTED).text(`YOUR BIGGEST GAP  |  OPPORTUNITY INDEX ${hf.score}`, 56, doc.y, { width: W, characterSpacing: 0.6 });
    doc.font("Helvetica-Bold").fontSize(13).fillColor(INK).text(safe(hf.headline), 56, doc.y, { width: W });
    if (hf.evidence) p(`"${hf.evidence.quote.slice(0, 300)}" (answer #${hf.evidence.queryId})`, MUTED, 9);
    if (hf.source) p(`Source behind it: ${hf.source}`, INK, 9);
    if (hf.firstAction) p(`Do this first: ${hf.firstAction}`, INK, 10);
    doc.moveDown(0.8);
  }
  for (const pt of r.executiveSummary.points) {
    tag(pt.kind);
    p(pt.text);
    doc.moveDown(0.4);
  }
  if (r.executiveSummary.aiNarrative.length) {
    doc.moveDown(0.4);
    tag("interpretation");
    for (const n of r.executiveSummary.aiNarrative) bullet(`${n.text} (evidence: answers #${n.evidence.join(", #")})`);
  }

  // ---- 2. Brand visibility ----
  h2(2, "Brand visibility");
  tag("calculated");
  p(`Mentioned in ${r.brandVisibility.mentioned} of ${r.brandVisibility.total} answers to buyer questions (${r.brandVisibility.rate}%). Brand-name questions are excluded from this rate.`);
  doc.moveDown(0.4);
  table(
    [{ label: "Platform", w: 0.4 }, { label: "Mentioned", w: 0.2 }, { label: "Rate", w: 0.2 }, { label: "Avg position", w: 0.2 }],
    r.brandVisibility.byPlatform.map((b) => [b.label, `${b.mentioned}/${b.total}`, `${b.rate}%`, b.avgPosition == null ? "-" : String(b.avgPosition)]),
  );
  if (r.brandVisibility.byIntent.length)
    table([{ label: "Question type", w: 0.6 }, { label: "Mentioned", w: 0.4 }], r.brandVisibility.byIntent.map((b) => [b.label, `${b.mentioned}/${b.total}`]));

  // ---- 3. Competitor comparison ----
  h2(3, "Competitor comparison");
  tag("calculated");
  if (r.competitors.length === 0) p("No competitors were supplied or repeatedly named in answers.", MUTED);
  else
    table(
      [{ label: "Competitor", w: 0.34 }, { label: "Source", w: 0.16 }, { label: "Answers", w: 0.14 }, { label: "Rate", w: 0.12 }, { label: "Share of voice", w: 0.14 }, { label: "Avg pos.", w: 0.1 }],
      r.competitors.map((c) => [c.name, c.source === "user" ? "You listed" : "Found in answers", String(c.answers), `${c.rate}%`, `${c.shareOfVoice}%`, c.avgPosition == null ? "-" : String(c.avgPosition)]),
    );
  for (const c of r.competitors.filter((x) => (x.evidence ?? []).length > 0).slice(0, 10)) {
    const e = c.evidence[0];
    p(`${c.name}: "${e.quote.slice(0, 220)}" (answer #${e.queryId}${c.evidence.length > 1 ? `; also #${c.evidence.slice(1).map((x) => x.queryId).join(", #")}` : ""})`, MUTED, 8);
  }

  // ---- 4. AI recommendation analysis ----
  h2(4, "AI recommendation analysis");
  tag("observed");
  p("Each row is a stored answer from the platform's official API (for Gemini: the Gemini API, without web search). Excerpts are quoted verbatim (shortened).", MUTED, 9);
  doc.moveDown(0.3);
  for (const a of r.answers.slice(0, 40)) {
    if (doc.y > doc.page.height - 120) doc.addPage();
    doc.font("Helvetica-Bold").fontSize(9.5).fillColor(INK).text(safe(`#${a.queryId}  ${PLATFORM_LABELS[a.platform] ?? a.platform} - ${a.question}`), 56, doc.y, { width: W });
    p(`${INTENT_LABELS[a.intent]} | ${a.brandMentioned ? `${r.business.name} mentioned (position ${a.brandPosition})` : `${r.business.name} not mentioned`} | Businesses named: ${a.named.join(", ") || "none tracked"} | ${a.citations} websites named | ${a.askedAt.slice(0, 16).replace("T", " ")} UTC`, MUTED, 8);
    p(a.excerpt.slice(0, 420), INK, 8.5);
    rule();
  }

  // ---- 5. Sources named in answers ----
  h2(5, "Sources named in answers");
  tag("observed");
  p(`${r.sources.totalCitations} website mentions across ${r.sources.uniqueDomains} domains, as named in the answers.`);
  doc.moveDown(0.3);
  if (r.sources.byType.length) table([{ label: "Source type", w: 0.6 }, { label: "Mentions", w: 0.4 }], r.sources.byType.map((t) => [t.label, String(t.count)]));
  if (r.sources.topDomains.length)
    table(
      [{ label: "Domain", w: 0.3 }, { label: "Type", w: 0.2 }, { label: "Named", w: 0.1 }, { label: "Competitors in same answers", w: 0.28 }, { label: "You?", w: 0.12 }],
      r.sources.topDomains.slice(0, 20).map((d) => [d.domain, d.label, String(d.citations), d.competitorsAlongside.slice(0, 4).join(", ") || "-", d.brandAlongside ? "Yes" : "No"]),
    );

  // ---- 6. Content gaps ----
  h2(6, "Content gaps");
  if (r.contentGaps.length === 0) p("No content gaps detected from the pages we could fetch.", MUTED);
  for (const g of r.contentGaps) {
    tag(g.kind);
    doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(safe(g.title), 56, doc.y, { width: W });
    p(g.detail);
    for (const e of g.evidence) p(`Evidence: ${e}`, MUTED, 8);
    doc.moveDown(0.4);
  }

  // ---- 7. Competitor weaknesses ----
  h2(7, "Competitor weaknesses");
  tag("observed");
  p("Sentences from AI answers that mention a competitor together with a limitation. Quoted, not inferred.", MUTED, 9);
  if (r.weaknesses.length === 0) p("No weaknesses were stated in the collected answers.", MUTED);
  for (const w of r.weaknesses) bullet(`${w.competitor}: "${w.quote}" (${PLATFORM_LABELS[w.platform] ?? w.platform}, answer #${w.queryId})`);

  // ---- 8. Opportunity ranking ----
  h2(8, "Opportunity ranking");
  tag("calculated");
  const wts = r.scoring.weights;
  p(`Index = 100 x (${wts.competitorVisibility} x competitor visibility + ${wts.sourceAccessibility} x source accessibility + ${wts.intent} x buyer intent + ${wts.contentGap} x content gap). A relative priority, not a probability of being recommended.`, MUTED, 9);
  doc.moveDown(0.3);
  table(
    [{ label: "#", w: 0.06 }, { label: "Opportunity", w: 0.5 }, { label: "Index", w: 0.1 }, { label: "Factors (CV / SA / IN / CG)", w: 0.34 }],
    r.opportunities.slice(0, 25).map((o, i) => [String(i + 1), o.title, String(o.score), [o.factors.competitorVisibility, o.factors.sourceAccessibility, o.factors.intent, o.factors.contentGap].map((x) => x.toFixed(2)).join(" / ")]),
  );

  // ---- 9. Recommended actions ----
  h2(9, "Recommended actions");
  tag("recommendation");
  for (const a of r.actions) {
    if (doc.y > doc.page.height - 120) doc.addPage();
    doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text(safe(`${a.id.toUpperCase()}. ${a.title}`), 56, doc.y, { width: W });
    p(`Effort: ${a.effort}. Why: ${a.why}`, MUTED, 9);
    for (const s of a.steps) bullet(s);
    doc.moveDown(0.4);
  }

  // ---- 10/11. Plans ----
  h2(10, "Seven-day execution plan");
  for (const d of r.plan7) {
    doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(safe(d.day), 56, doc.y);
    for (const t of d.tasks) bullet(t.task);
  }
  h2(11, "Thirty-day execution plan");
  for (const w of r.plan30) {
    doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(safe(`${w.week}: ${w.focus}`), 56, doc.y);
    for (const t of w.tasks) bullet(t.task);
  }

  // ---- Methodology & limitations ----
  doc.moveDown(1);
  doc.font("Helvetica-Bold").fontSize(12).fillColor(INK).text("Limitations", 56, doc.y);
  for (const l of r.limitations) bullet(l);

  // Footer on every page
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const footer = `Fifty Worlds | ${safe(r.business.name)} | Generated ${r.generatedAt.slice(0, 10)}${r.simulated ? " | SIMULATED DATA" : ""}${opts.testPayment ? " | TEST MODE" : ""} | Page ${i + 1} of ${range.count}`;
    doc.font("Helvetica").fontSize(7.5).fillColor(MUTED).text(footer, 56, doc.page.height - 36, { width: W, align: "center", lineBreak: false });
  }
  doc.end();
  return done;
}
