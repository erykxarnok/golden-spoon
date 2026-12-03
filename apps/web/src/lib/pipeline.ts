import { q, q1 } from "./db";
import { BudgetExceededError } from "./cost";
import { completeJob, deferJob, failJob, saveJobState, yieldJob, type Job } from "./jobs";
import { logError } from "./log";
import { PACKAGES, PREVIEW_LIMITS, type PackageId } from "./packages";
import { PAID_RUN_REQUEUES, scheduleNextRecheck } from "./schedule";
import { ASKING_STEP, PROGRESS_STEPS, type ProgressStep } from "./progress-steps";
import { analysisConnector, researchConnectors, type CallContext, type Citation, type Connector } from "./research/connectors";
import { RobotsCache, crawlSite, type CrawlOutcome } from "./research/crawl";
import { fetchPage, type PageData } from "./research/fetch-site";
import { GeminiError } from "./research/gemini";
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

async function setProgress(id: string, status: string | null, step: ProgressStep, done?: number, total?: number) {
  await q(
    `UPDATE investigations SET status = COALESCE($2, status), progress = $3, updated_at = now() WHERE id = $1`,
    [id, status, { step, done: done ?? null, total: total ?? null, at: new Date().toISOString() }],
  );
  // Heartbeat: keeps long runs from being reclaimed as "stuck" by another worker.
  await q(`UPDATE jobs SET locked_at = now() WHERE investigation_id = $1 AND status = 'running'`, [id]);
}

/** A message shown under the progress steps (paused, retrying). Cleared by the next progress update. */
async function setNote(id: string, note: string) {
  await q(`UPDATE investigations SET progress = COALESCE(progress, '{}'::jsonb) || jsonb_build_object('note', $2::text), updated_at = now() WHERE id = $1`, [id, note]);
}

/** Thrown when a time-boxed (serverless) run must stop; the job resumes from stored progress. */
export class YieldSignal extends Error {
  constructor() {
    super("Time budget reached; job will resume.");
  }
}
const pastDeadline = (deadline?: number) => deadline !== undefined && Date.now() > deadline;

/** Too few answers to report on yet: the job is retried (stored answers are kept and reused). */
class IncompleteRunError extends Error {}

/** Runs async tasks with a concurrency limit. */
async function pool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Stores what the crawl read, skipped (robots.txt) and failed on, as evidence for the report. */
async function storeCrawl(invId: string, runId: string, owner: "customer" | "competitor", competitor: string | null, crawl: CrawlOutcome) {
  for (const p of crawl.pages)
    await q(`INSERT INTO pages (investigation_id, run_id, owner, competitor, url, status, data) VALUES ($1,$2,$3,$4,$5,'ok',$6) ON CONFLICT (run_id, url) DO NOTHING`, [invId, runId, owner, competitor, p.finalUrl, p]);
  for (const s of crawl.skipped)
    await q(`INSERT INTO pages (investigation_id, run_id, owner, competitor, url, status, error) VALUES ($1,$2,$3,$4,$5,'skipped',$6) ON CONFLICT (run_id, url) DO NOTHING`, [invId, runId, owner, competitor, s.url, s.reason]);
  for (const f of crawl.failed)
    await q(`INSERT INTO pages (investigation_id, run_id, owner, competitor, url, status, error) VALUES ($1,$2,$3,$4,$5,'error',$6) ON CONFLICT (run_id, url) DO NOTHING`, [invId, runId, owner, competitor, f.url, f.error.slice(0, 500)]);
}

/** Asks every question on every platform. Answers already stored for this run are reused (retry-safe). */
async function research(inv: InvestigationRow, runId: string, questions: Question[], connectors: Connector[], deadline?: number) {
  const tasks = questions.flatMap((qq) => connectors.map((c) => ({ qq, c })));
  const existing = await q<{ question_key: string; platform: string }>(`SELECT question_key, platform FROM ai_queries WHERE run_id = $1 AND status = 'ok'`, [runId]);
  const have = new Set(existing.map((e) => `${e.question_key}|${e.platform}`));
  let done = have.size;
  await setProgress(inv.id, null, ASKING_STEP, done, tasks.length);
  let stopped = false;
  // A problem no retry can fix right now (budget, key, model): stop asking and let the job runner decide.
  let fatal: unknown = null;
  await pool(tasks.filter((t) => !have.has(`${t.qq.key}|${t.c.platform}`)), 4, async ({ qq, c }) => {
    if (fatal) return;
    if (pastDeadline(deadline)) {
      stopped = true; // leave remaining questions for the next chunk
      return;
    }
    const prompt = qq.text.includes(inv.country) || /^global$/i.test(inv.country) ? qq.text : `${qq.text} (I am based in ${inv.country}.)`;
    const started = Date.now();
    try {
      const ans = await c.ask(prompt);
      await q(
        `INSERT INTO ai_queries (investigation_id, run_id, question_key, question, intent, platform, model, status, response_text, cited_urls, raw, latency_ms, simulated, input_tokens, output_tokens, cost_usd, finish_reason)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'ok',$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (run_id, question_key, platform) DO UPDATE SET status='ok', response_text=EXCLUDED.response_text, cited_urls=EXCLUDED.cited_urls, raw=EXCLUDED.raw, error=NULL,
           latency_ms=EXCLUDED.latency_ms, model=EXCLUDED.model, input_tokens=EXCLUDED.input_tokens, output_tokens=EXCLUDED.output_tokens, cost_usd=EXCLUDED.cost_usd, finish_reason=EXCLUDED.finish_reason, created_at=now()`,
        [inv.id, runId, qq.key, prompt, qq.intent, c.platform, ans.model, ans.text, JSON.stringify(ans.citations), JSON.stringify(ans.raw), Date.now() - started, c.platform === "simulated", ans.usage.inputTokens, ans.usage.outputTokens, ans.costUsd, ans.finishReason],
      );
    } catch (e) {
      if (e instanceof BudgetExceededError || (e instanceof GeminiError && (e.code === "auth" || e.code === "model_unavailable"))) {
        fatal = e;
        return;
      }
      await q(
        `INSERT INTO ai_queries (investigation_id, run_id, question_key, question, intent, platform, model, status, error, latency_ms, simulated)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'error',$8,$9,$10)
         ON CONFLICT (run_id, question_key, platform) DO UPDATE SET status='error', error=EXCLUDED.error, created_at=now()`,
        [inv.id, runId, qq.key, prompt, qq.intent, c.platform, c.model, errText(e).slice(0, 1000), Date.now() - started, c.platform === "simulated"],
      );
    }
    done++;
    await setProgress(inv.id, null, ASKING_STEP, done, tasks.length);
  });
  if (fatal) throw fatal;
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

/** Competitor pages to compare: each competitor's own website (given, or named in Gemini's answers). */
async function crawlCompetitors(inv: InvestigationRow, runId: string, rows: QueryRow[], competitors: CompetitorDef[], max: number, robots: RobotsCache, deadline?: number) {
  const targets: { competitor: string; url: string }[] = [];
  for (const c of competitors) {
    const keys = c.aliases.map((a) => a.toLowerCase().replace(/[^a-z0-9]/g, "")).filter((k) => k.length >= 4);
    const named = rows.flatMap((r) => r.cited_urls as Citation[]).map((x) => x.url).filter((u) => {
      try {
        const label = new URL(u).hostname.replace(/^www\./, "").split(".").slice(-2, -1)[0] ?? "";
        return keys.includes(label.replace(/-/g, ""));
      } catch {
        return false;
      }
    });
    for (const url of [...new Set([...(c.website ? [c.website] : []), ...named])].slice(0, 2)) targets.push({ competitor: c.name, url });
  }
  const tried = new Set((await q<{ url: string }>(`SELECT url FROM pages WHERE run_id = $1 AND owner = 'competitor'`, [runId])).map((r) => r.url));
  for (const t of targets.slice(0, max)) {
    if (tried.has(t.url)) continue;
    if (pastDeadline(deadline)) throw new YieldSignal();
    const outcome: CrawlOutcome = { pages: [], skipped: [], failed: [] };
    const check = await robots.check(t.url).catch((e) => ({ allowed: false, reason: `robots.txt check failed (${errText(e)})`, delayMs: 0, unreachable: true }));
    if (!check.allowed) {
      if (check.unreachable) outcome.failed.push({ url: t.url, error: check.reason ?? "Could not reach the website" });
      else outcome.skipped.push({ url: t.url, reason: check.reason ?? "Not allowed by robots.txt" });
    } else {
      try {
        outcome.pages.push(await fetchPage(t.url));
      } catch (e) {
        outcome.failed.push({ url: t.url, error: errText(e) });
      }
    }
    await storeCrawl(inv.id, runId, "competitor", t.competitor, outcome);
  }
  return (await loadPages(runId, "competitor")).map((p) => ({ competitor: p.competitor ?? "", page: p.data }));
}

async function loadPages(runId: string, owner: "customer" | "competitor") {
  return q<{ competitor: string | null; data: PageData }>(`SELECT competitor, data FROM pages WHERE run_id = $1 AND owner = $2 AND status = 'ok' ORDER BY id`, [runId, owner]);
}

/** Customer-facing progress text for a paused job. */
function pausedMessage(until: Date): string {
  return `Paused: today's research capacity is used up. It resumes automatically at ${until.toISOString().slice(11, 16)} UTC on ${until.toISOString().slice(0, 10)}.`;
}

/**
 * Runs (or resumes) a job. With a deadline (serverless), work stops starting new steps after it and
 * the job is re-queued with its progress kept; returns "yielded" in that case.
 */
export async function runJob(job: Job, deadline?: number): Promise<"done" | "yielded" | "deferred" | "failed"> {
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
    if (job.kind === "regenerate") await regenerate(inv, job);
    else await investigate(inv, job, deadline);
    await completeJob(job.id);
    return "done";
  } catch (e) {
    if (e instanceof YieldSignal) {
      await yieldJob(job.id);
      return "yielded";
    }
    if (e instanceof BudgetExceededError) {
      await deferJob(job.id, e.resumeAt, e.message);
      await setNote(inv.id, pausedMessage(e.resumeAt));
      return "deferred";
    }
    const msg = errText(e);
    await logError("pipeline", e, { jobId: job.id, investigationId: inv.id, kind: job.kind, attempt: job.attempts });
    // Quota errors usually clear within minutes to hours: wait at least five minutes before retrying.
    const minWait = e instanceof GeminiError && e.code === "rate_limited" ? 300 : 0;
    const final = await failJob(job, msg, minWait);
    if (final) {
      const hadReport = job.kind === "full" && Boolean(await q1(`SELECT 1 FROM reports WHERE investigation_id = $1 AND kind = 'full' LIMIT 1`, [inv.id]));
      if (hadReport) {
        // A re-check failed: the customer keeps the previous report. The scheduler tries the run again
        // later; when no automatic attempt is left, the re-check is given back.
        const retriesLeft = Number(job.state?.requeues ?? 0) < PAID_RUN_REQUEUES;
        await q(
          `UPDATE investigations SET status = 'full_ready', error = $2, progress = '{}'::jsonb, rechecks_left = rechecks_left + $3, updated_at = now() WHERE id = $1`,
          [inv.id, msg.slice(0, 1000), retriesLeft ? 0 : 1],
        );
      } else {
        await q(`UPDATE investigations SET status = 'failed', error = $2, updated_at = now() WHERE id = $1`, [inv.id, msg.slice(0, 1000)]);
      }
    } else {
      await setNote(inv.id, `Retrying automatically after a temporary problem (attempt ${job.attempts} of ${job.max_attempts}).`);
    }
    return "failed";
  }
}

interface RunPlan {
  profile: BusinessProfile;
  questions: Question[];
  siteError?: string;
}

/** Minimum share of questions that must have an answer before a report is built (earlier attempts). */
const MIN_ANSWER_SHARE = { preview: 0.75, full: 0.9 };

async function investigate(inv: InvestigationRow, job: Job, deadline?: number) {
  const full = job.kind === "full";
  const runId = `${job.kind}-${job.id}`;
  const pkg = inv.package ? PACKAGES[inv.package] : null;
  if (full && !pkg) throw new Error("Full investigation requested without a paid package.");
  const limits = full && pkg ? pkg.limits : PREVIEW_LIMITS;

  // Every Gemini call in this run is recorded against it, and capped well above what the plan needs.
  const ctx: CallContext = { investigationId: inv.id, jobId: job.id, maxCalls: limits.questions * 3 + 25 };
  const connectors = researchConnectors(ctx);
  if (connectors.length === 0) throw new Error("Gemini is not configured (set GEMINI_API_KEY).");
  const simulated = connectors.some((c) => c.platform === "simulated");
  const llm = analysisConnector(ctx);
  const robots = new RobotsCache();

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
    await setProgress(inv.id, full ? "full_running" : "running", ASKING_STEP);
    customerPages = (await loadPages(runId, "customer")).map((p) => p.data);
  } else {
    await setProgress(inv.id, full ? "full_running" : "running", PROGRESS_STEPS[0]);
    const crawl = await crawlSite(inv.website_url, { maxPages: limits.sitePages, robots });
    await storeCrawl(inv.id, runId, "customer", null, crawl);
    customerPages = crawl.pages;

    if (previousPlan) {
      // Re-check: a fresh read of the website (content gaps may have closed), same questions as last time.
      plan = { profile: previousPlan.profile, questions: previousPlan.questions, siteError: crawl.error };
    } else {
      await setProgress(inv.id, null, "Understanding your business");
      const profile = llm
        ? await aiProfile(llm, { businessName: inv.business_name, industry: inv.industry, description: inv.description }, crawl.pages)
        : rulesProfile(inv.industry, inv.description);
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

  await research(inv, runId, questions, connectors, deadline);
  const rows = await loadRows(runId);
  const ok = rows.filter((r) => r.status === "ok").length;
  const expected = questions.length * connectors.length;
  if (ok === 0) throw new Error(`Gemini returned no answers: ${rows.find((r) => r.error)?.error ?? "no answers"}`);
  // Retry the missing answers before settling for a partial report; on the last attempt, report what we have.
  if (ok < Math.ceil(expected * MIN_ANSWER_SHARE[full ? "full" : "preview"]) && job.attempts < job.max_attempts)
    throw new IncompleteRunError(`Only ${ok} of ${expected} questions have an answer so far; the rest will be asked again.`);

  await setProgress(inv.id, null, "Finding competitors and sources");
  const aliases = brandAliases(inv.business_name, inv.website_url);
  let competitors = resolveCompetitors(rows, inv.competitors_input, aliases, limits.competitors, full ? 2 : 1);
  if (llm) competitors = await filterCompetitors(llm, competitors, profile.category);
  await storeMentions(rows, aliases, competitors);

  const competitorPages = full ? await crawlCompetitors(inv, runId, rows, competitors, limits.competitorPages, robots, deadline) : [];
  const crawlNotes = await q<{ status: string; n: string }>(`SELECT status, count(*) AS n FROM pages WHERE run_id = $1 AND owner = 'customer' GROUP BY status`, [runId]);

  await setProgress(inv.id, null, "Building your report");
  const report = buildReport({
    kind: full ? "full" : "preview",
    simulated: simulated || inv.simulated,
    business: { name: inv.business_name, website: inv.website_url, industry: inv.industry, country: inv.country, preparedBy: inv.prepared_by ?? undefined },
    profile,
    brandAliases: aliases,
    competitors,
    rows,
    customerPages,
    competitorPages,
    platformInfo: connectors.map((c) => ({ platform: c.platform, label: c.label, model: c.model })),
    siteError: plan.siteError,
    pagesSkippedByRobots: Number(crawlNotes.find((n) => n.status === "skipped")?.n ?? 0),
  });
  if (full && previous) report.progress = compareReports(previous.content, report);
  if (full && questions.length < limits.questions)
    report.limitations.push(`This run asked ${questions.length} of the ${limits.questions} questions in your package: fewer distinct buyer questions could be generated for this business.`);
  if (full && llm) report.executiveSummary.aiNarrative = await interpret(llm, report);

  await q(`INSERT INTO reports (investigation_id, kind, run_id, content) VALUES ($1,$2,$3,$4)`, [inv.id, report.kind, runId, report]);
  await q(`UPDATE investigations SET status = $2, error = NULL, progress = '{}'::jsonb, updated_at = now() WHERE id = $1`, [inv.id, full ? "full_ready" : "preview_ready"]);
  if (full) await scheduleNextRecheck(inv.id);
}

/** Rebuilds the latest report from stored evidence. Only the optional AI interpretation calls Gemini. */
async function regenerate(inv: InvestigationRow, job: Job) {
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
  const skipped = await q1<{ n: string }>(`SELECT count(*) AS n FROM pages WHERE run_id = $1 AND owner = 'customer' AND status = 'skipped'`, [last.run_id]);
  const ctx: CallContext = { investigationId: inv.id, jobId: job.id, maxCalls: 5 };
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
    platformInfo: [...new Set(rows.map((r) => r.platform))].map((p) => ({ platform: p, label: p === "simulated" ? "Simulated platform (synthetic data)" : "Gemini (Gemini API, no web search)", model: rows.find((r) => r.platform === p)?.model ?? "" })),
    siteError: inv.site_profile?.siteError,
    pagesSkippedByRobots: Number(skipped?.n ?? 0),
  });
  const llm = analysisConnector(ctx);
  if (full && llm) report.executiveSummary.aiNarrative = await interpret(llm, report);
  await q(`INSERT INTO reports (investigation_id, kind, run_id, content) VALUES ($1,$2,$3,$4)`, [inv.id, last.kind, last.run_id, report]);
  await q(`UPDATE investigations SET status = $2, error = NULL, updated_at = now() WHERE id = $1`, [inv.id, full ? "full_ready" : "preview_ready"]);
}
