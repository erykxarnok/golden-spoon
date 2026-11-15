import { q, q1 } from "./db";
import { completeJob, failJob, saveJobState, yieldJob, type Job } from "./jobs";
import { logError } from "./log";
import { PACKAGES, PREVIEW_LIMITS, type PackageId } from "./packages";
import { analysisConnector, researchConnectors, type Citation, type Connector } from "./research/connectors";
import { fetchPage, type PageData } from "./research/fetch-site";
import { aiExtraQuestions, aiProfile, buildQuestions, rulesProfile, type BusinessProfile, type Question } from "./research/questions";
import { brandAliases } from "./analysis/mentions";
import { buildReport, compareReports, computeMentions, resolveCompetitors, type CompetitorDef, type QueryRow, type Report } from "./analysis/report";
import { filterCompetitors, interpret } from "./analysis/interpret";

interface InvestigationRow {
  id: string;
  website_url: string;
  business_name: string;
  industry: string;
  country: string;
  description: string;
  competitors_input: string[];
  package: PackageId | null;
  prepared_by: string | null;
  site_profile: { profile: BusinessProfile; siteError?: string } | null;
  simulated: boolean;
}

async function setProgress(id: string, status: string | null, step: string, done?: number, total?: number) {
  await q(
    `UPDATE investigations SET status = COALESCE($2, status), progress = $3, updated_at = now() WHERE id = $1`,
    [id, status, { step, done: done ?? null, total: total ?? null, at: new Date().toISOString() }],
  );
  // Heartbeat: keeps long runs from being reclaimed as "stuck" by another worker.
  await q(`UPDATE jobs SET locked_at = now() WHERE investigation_id = $1 AND status = 'running'`, [id]);
}

/** Thrown when a time-boxed (serverless) run must stop; the job resumes from stored progress. */
export class YieldSignal extends Error {
  constructor() {
    super("Time budget reached; job will resume.");
  }
}
const pastDeadline = (deadline?: number) => deadline !== undefined && Date.now() > deadline;

/** Runs async tasks with a concurrency limit. */
async function pool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

const RELEVANT_LINK = /pricing|plans|compare|vs|alternative|faq|review|testimonial|case-stud|customers|features|services|solutions/i;

/** Fetches the homepage plus up to 4 relevant same-host pages, and stores them as evidence. */
async function crawlCustomer(inv: InvestigationRow, runId: string): Promise<{ pages: PageData[]; error?: string }> {
  const pages: PageData[] = [];
  let home: PageData;
  try {
    home = await fetchPage(inv.website_url);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await q(`INSERT INTO pages (investigation_id, run_id, owner, url, status, error) VALUES ($1,$2,'customer',$3,'error',$4) ON CONFLICT (run_id, url) DO NOTHING`, [inv.id, runId, inv.website_url, msg]);
    return { pages, error: msg };
  }
  pages.push(home);
  const base = new URL(home.finalUrl);
  const links = [...new Set(
    home.navLinks
      .filter((l) => RELEVANT_LINK.test(`${l.text} ${l.href}`))
      .map((l) => { try { return new URL(l.href, base).toString().split("#")[0]; } catch { return ""; } })
      .filter((u) => u && new URL(u).hostname === base.hostname && u !== home.finalUrl),
  )].slice(0, 4);
  for (const url of links) {
    try {
      pages.push(await fetchPage(url));
    } catch {
      /* optional pages: ignore failures */
    }
  }
  for (const p of pages) {
    await q(`INSERT INTO pages (investigation_id, run_id, owner, url, status, data) VALUES ($1,$2,'customer',$3,'ok',$4) ON CONFLICT (run_id, url) DO NOTHING`, [inv.id, runId, p.finalUrl, p]);
  }
  return { pages };
}

/** Asks every question on every platform. Rows already stored for this run are reused (retry-safe). */
async function research(inv: InvestigationRow, runId: string, questions: Question[], connectors: Connector[], deadline?: number) {
  const tasks = questions.flatMap((qq) => connectors.map((c) => ({ qq, c })));
  const existing = await q<{ question_key: string; platform: string }>(`SELECT question_key, platform FROM ai_queries WHERE run_id = $1 AND status = 'ok'`, [runId]);
  const have = new Set(existing.map((e) => `${e.question_key}|${e.platform}`));
  let done = have.size;
  await setProgress(inv.id, null, "Asking AI platforms", done, tasks.length);
  let stopped = false;
  await pool(tasks.filter((t) => !have.has(`${t.qq.key}|${t.c.platform}`)), 4, async ({ qq, c }) => {
    if (pastDeadline(deadline)) {
      stopped = true; // leave remaining questions for the next chunk
      return;
    }
    const prompt = qq.text.includes(inv.country) || inv.country === "Global" ? qq.text : `${qq.text} (I am based in ${inv.country}.)`;
    const started = Date.now();
    try {
      const ans = await c.ask(prompt);
      await q(
        `INSERT INTO ai_queries (investigation_id, run_id, question_key, question, intent, platform, model, status, response_text, cited_urls, raw, latency_ms, simulated)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'ok',$8,$9,$10,$11,$12)
         ON CONFLICT (run_id, question_key, platform) DO UPDATE SET status='ok', response_text=EXCLUDED.response_text, cited_urls=EXCLUDED.cited_urls, raw=EXCLUDED.raw, error=NULL, latency_ms=EXCLUDED.latency_ms, model=EXCLUDED.model, created_at=now()`,
        [inv.id, runId, qq.key, prompt, qq.intent, c.platform, ans.model, ans.text, JSON.stringify(ans.citations), JSON.stringify(ans.raw), Date.now() - started, c.platform === "simulated"],
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await q(
        `INSERT INTO ai_queries (investigation_id, run_id, question_key, question, intent, platform, model, status, error, latency_ms, simulated)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'error',$8,$9,$10)
         ON CONFLICT (run_id, question_key, platform) DO UPDATE SET status='error', error=EXCLUDED.error, created_at=now()`,
        [inv.id, runId, qq.key, prompt, qq.intent, c.platform, c.model, msg.slice(0, 1000), Date.now() - started, c.platform === "simulated"],
      );
    }
    done++;
    await setProgress(inv.id, null, "Asking AI platforms", done, tasks.length);
  });
  if (stopped) throw new YieldSignal();
}

async function loadRows(runId: string): Promise<QueryRow[]> {
  return q<QueryRow>(`SELECT id::int AS id, question_key, question, intent, platform, model, status, response_text, cited_urls, brand_mentioned, brand_mentions, competitor_mentions, error, created_at FROM ai_queries WHERE run_id = $1 ORDER BY id`, [runId]);
}

/** Stores per-answer brand and competitor mentions (observed) on each row. */
async function storeMentions(rows: QueryRow[], aliases: string[], competitors: CompetitorDef[]) {
  for (const r of rows) {
    if (r.status !== "ok" || !r.response_text) continue;
    const m = computeMentions(r.response_text, aliases, competitors);
    r.brand_mentioned = m.brandMentioned;
    r.brand_mentions = m.brand;
    r.competitor_mentions = m.competitors;
    await q(`UPDATE ai_queries SET brand_mentioned=$2, brand_mentions=$3, competitor_mentions=$4 WHERE id=$1`, [r.id, m.brandMentioned, JSON.stringify(m.brand), JSON.stringify(m.competitors)]);
  }
}

/** Competitor pages to investigate: pages the AI cited from a competitor's own domain, plus known homepages. */
async function crawlCompetitors(inv: InvestigationRow, runId: string, rows: QueryRow[], competitors: CompetitorDef[], max: number, deadline?: number) {
  const targets: { competitor: string; url: string }[] = [];
  for (const c of competitors) {
    const keys = c.aliases.map((a) => a.toLowerCase().replace(/[^a-z0-9]/g, "")).filter((k) => k.length >= 4);
    const cited = rows.flatMap((r) => r.cited_urls as Citation[]).map((x) => x.url).filter((u) => {
      try {
        const label = new URL(u).hostname.replace(/^www\./, "").split(".").slice(-2, -1)[0] ?? "";
        return keys.includes(label.replace(/-/g, ""));
      } catch {
        return false;
      }
    });
    for (const url of [...new Set([...(c.website ? [c.website] : []), ...cited])].slice(0, 2)) targets.push({ competitor: c.name, url });
  }
  const tried = new Set((await q<{ url: string }>(`SELECT url FROM pages WHERE run_id = $1 AND owner = 'competitor'`, [runId])).map((r) => r.url));
  for (const t of targets.slice(0, max)) {
    if (tried.has(t.url)) continue;
    if (pastDeadline(deadline)) throw new YieldSignal();
    try {
      const page = await fetchPage(t.url);
      await q(`INSERT INTO pages (investigation_id, run_id, owner, competitor, url, status, data) VALUES ($1,$2,'competitor',$3,$4,'ok',$5) ON CONFLICT (run_id, url) DO NOTHING`, [inv.id, runId, t.competitor, page.finalUrl, page]);
    } catch (e) {
      await q(`INSERT INTO pages (investigation_id, run_id, owner, competitor, url, status, error) VALUES ($1,$2,'competitor',$3,$4,'error',$5) ON CONFLICT (run_id, url) DO NOTHING`, [inv.id, runId, t.competitor, t.url, e instanceof Error ? e.message : String(e)]);
    }
  }
  return (await loadPages(runId, "competitor")).map((p) => ({ competitor: p.competitor ?? "", page: p.data }));
}

async function loadPages(runId: string, owner: "customer" | "competitor") {
  return q<{ competitor: string | null; data: PageData }>(`SELECT competitor, data FROM pages WHERE run_id = $1 AND owner = $2 AND status = 'ok' ORDER BY id`, [runId, owner]);
}

/**
 * Runs (or resumes) a job. With a deadline (serverless), work stops starting new steps after it and
 * the job is re-queued with its progress kept; returns "yielded" in that case.
 */
export async function runJob(job: Job, deadline?: number): Promise<"done" | "yielded" | "failed"> {
  const inv = await q1<InvestigationRow>(`SELECT * FROM investigations WHERE id = $1`, [job.investigation_id]);
  if (!inv) {
    await completeJob(job.id);
    return "done";
  }
  if (job.kind === "full" && !inv.package) {
    // Refunded (or never paid) before the job ran: nothing to deliver, so close the job quietly.
    await completeJob(job.id);
    return "done";
  }
  try {
    if (job.kind === "regenerate") await regenerate(inv);
    else await investigate(inv, job, deadline);
    await completeJob(job.id);
    return "done";
  } catch (e) {
    if (e instanceof YieldSignal) {
      await yieldJob(job.id);
      return "yielded";
    }
    const msg = e instanceof Error ? e.message : String(e);
    await logError("pipeline", e, { jobId: job.id, investigationId: inv.id, kind: job.kind, attempt: job.attempts });
    const final = await failJob(job, msg);
    if (final) {
      await q(`UPDATE investigations SET status = 'failed', error = $2, updated_at = now() WHERE id = $1`, [inv.id, msg.slice(0, 1000)]);
    } else {
      await setProgress(inv.id, null, `Retrying after an error (attempt ${job.attempts} of ${job.max_attempts})`);
    }
    return "failed";
  }
}

interface RunPlan {
  profile: BusinessProfile;
  questions: Question[];
  siteError?: string;
}

async function investigate(inv: InvestigationRow, job: Job, deadline?: number) {
  const full = job.kind === "full";
  const runId = `${job.kind}-${job.id}`;
  const pkg = inv.package ? PACKAGES[inv.package] : null;
  if (full && !pkg) throw new Error("Full investigation requested without a paid package.");
  const limits = full && pkg ? pkg.limits : PREVIEW_LIMITS;

  const connectors = researchConnectors();
  if (connectors.length === 0) throw new Error("No AI research platform is configured (set OPENAI_API_KEY, GEMINI_API_KEY or PERPLEXITY_API_KEY).");
  const simulated = connectors.some((c) => c.platform === "simulated");
  const llm = analysisConnector();

  // A re-check (a full run after an earlier full report) asks the same questions as that report,
  // so "what changed" compares like with like.
  const previous = full
    ? await q1<{ run_id: string; content: Report }>(`SELECT run_id, content FROM reports WHERE investigation_id = $1 AND kind = 'full' ORDER BY created_at DESC LIMIT 1`, [inv.id])
    : null;
  const previousJobId = previous?.run_id.match(/^full-(\d+)$/)?.[1];
  const previousPlan = previousJobId ? ((await q1<{ state: { plan?: RunPlan } }>(`SELECT state FROM jobs WHERE id = $1`, [previousJobId]))?.state?.plan ?? null) : null;

  // The plan (profile + questions) is computed once and saved, so resumed chunks ask the same questions.
  let plan = (job.state?.plan as RunPlan | undefined) ?? null;
  let customerPages: PageData[];
  if (plan) {
    await setProgress(inv.id, full ? "full_running" : "running", "Asking AI platforms");
    customerPages = (await loadPages(runId, "customer")).map((p) => p.data);
  } else {
    await setProgress(inv.id, full ? "full_running" : "running", "Reading your website");
    const crawl = await crawlCustomer(inv, runId);
    customerPages = crawl.pages;

    if (previousPlan) {
      // Re-check: a fresh read of the website (content gaps may have closed), same questions as last time.
      plan = { profile: previousPlan.profile, questions: previousPlan.questions, siteError: crawl.error };
    } else {
      await setProgress(inv.id, null, "Understanding your business");
      const profile = llm ? await aiProfile(llm, { businessName: inv.business_name, industry: inv.industry, description: inv.description }, crawl.pages[0] ?? null) : rulesProfile(inv.industry, inv.description);
      await q(`UPDATE investigations SET site_profile = $2, simulated = simulated OR $3 WHERE id = $1`, [inv.id, { profile, siteError: crawl.error }, simulated]);

      await setProgress(inv.id, null, "Writing buyer questions");
      // Top up with AI-written buyer questions until the package's promised count is reached
      // (up to 3 rounds, each told which questions already exist, so duplicates are not re-sent).
      const build = (extra: Question[]) => buildQuestions({ businessName: inv.business_name, country: inv.country, profile, competitors: inv.competitors_input, limit: limits.questions, extra });
      const extra: Question[] = [];
      let questions = build(extra);
      for (let round = 0; full && llm && questions.length < limits.questions && round < 3; round++) {
        const more = await aiExtraQuestions(llm, { businessName: inv.business_name, country: inv.country, profile, count: limits.questions - questions.length + 5, avoid: questions.map((x) => x.text), round });
        if (more.length === 0) break;
        extra.push(...more);
        questions = build(extra);
      }
      plan = { profile, questions, siteError: crawl.error };
    }
    job.state = { ...job.state, plan, ...(previousPlan ? { recheckOf: previous?.run_id } : {}) };
    await saveJobState(job.id, job.state);
  }
  const { profile, questions } = plan;
  const crawl = { pages: customerPages, error: plan.siteError };

  await research(inv, runId, questions, connectors, deadline);
  const rows = await loadRows(runId);
  if (!rows.some((r) => r.status === "ok")) {
    const sample = rows.find((r) => r.error)?.error ?? "no answers";
    throw new Error(`No AI platform returned an answer: ${sample}`);
  }

  await setProgress(inv.id, null, "Finding competitors and sources");
  const aliases = brandAliases(inv.business_name, inv.website_url);
  let competitors = resolveCompetitors(rows, inv.competitors_input, aliases, limits.competitors, full ? 2 : 1);
  if (llm) competitors = await filterCompetitors(llm, competitors, profile.category);
  await storeMentions(rows, aliases, competitors);

  const competitorPages = full ? await crawlCompetitors(inv, runId, rows, competitors, limits.competitorPages, deadline) : [];

  await setProgress(inv.id, null, "Building your report");
  const report = buildReport({
    kind: full ? "full" : "preview",
    simulated: simulated || inv.simulated,
    business: { name: inv.business_name, website: inv.website_url, industry: inv.industry, country: inv.country, preparedBy: inv.prepared_by ?? undefined },
    profile,
    brandAliases: aliases,
    competitors,
    rows,
    customerPages: crawl.pages,
    competitorPages,
    platformInfo: connectors.map((c) => ({ platform: c.platform, label: c.label, model: c.model })),
    siteError: crawl.error,
  });
  if (full && previous) report.progress = compareReports(previous.content, report);
  if (full && questions.length < limits.questions)
    report.limitations.push(`This run asked ${questions.length} of the ${limits.questions} questions in your package: fewer distinct buyer questions could be generated for this business. Contact support for a re-run or partial refund.`);
  if (full && llm) report.executiveSummary.aiNarrative = await interpret(llm, report);

  await q(`INSERT INTO reports (investigation_id, kind, run_id, content) VALUES ($1,$2,$3,$4)`, [inv.id, report.kind, runId, report]);
  await q(`UPDATE investigations SET status = $2, error = NULL, progress = '{}'::jsonb, updated_at = now() WHERE id = $1`, [inv.id, full ? "full_ready" : "preview_ready"]);
}

/** Rebuilds the latest report from stored evidence (no new API calls). */
async function regenerate(inv: InvestigationRow) {
  const last = await q1<{ run_id: string; kind: "preview" | "full" }>(
    `SELECT run_id, kind FROM reports WHERE investigation_id = $1 ORDER BY (kind = 'full') DESC, created_at DESC LIMIT 1`,
    [inv.id],
  );
  if (!last) throw new Error("Nothing to regenerate: no previous research run.");
  const rows = await loadRows(last.run_id);
  const full = last.kind === "full";
  const limits = full && inv.package ? PACKAGES[inv.package].limits : PREVIEW_LIMITS;
  const profile = inv.site_profile?.profile ?? rulesProfile(inv.industry, inv.description);
  const aliases = brandAliases(inv.business_name, inv.website_url);
  const competitors = resolveCompetitors(rows, inv.competitors_input, aliases, limits.competitors, full ? 2 : 1);
  await storeMentions(rows, aliases, competitors);
  const customerPages = (await loadPages(last.run_id, "customer")).map((p) => p.data);
  const competitorPages = (await loadPages(last.run_id, "competitor")).map((p) => ({ competitor: p.competitor ?? "", page: p.data }));
  const report = buildReport({
    kind: last.kind,
    simulated: inv.simulated || rows.some((r) => r.platform === "simulated"),
    business: { name: inv.business_name, website: inv.website_url, industry: inv.industry, country: inv.country, preparedBy: inv.prepared_by ?? undefined },
    profile,
    brandAliases: aliases,
    competitors,
    rows,
    customerPages,
    competitorPages,
    platformInfo: researchConnectors().map((c) => ({ platform: c.platform, label: c.label, model: c.model })),
    siteError: inv.site_profile?.siteError,
  });
  const llm = analysisConnector();
  if (full && llm) report.executiveSummary.aiNarrative = await interpret(llm, report);
  await q(`INSERT INTO reports (investigation_id, kind, run_id, content) VALUES ($1,$2,$3,$4)`, [inv.id, last.kind, last.run_id, report]);
  await q(`UPDATE investigations SET status = $2, error = NULL, updated_at = now() WHERE id = $1`, [inv.id, full ? "full_ready" : "preview_ready"]);
}
