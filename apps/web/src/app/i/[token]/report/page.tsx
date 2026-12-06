import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/site";
import { Badge, Bar, Card, Eyebrow, KindBadge, Notice, btnClass, cx } from "@/components/ui";
import { getFullReport } from "@/lib/investigations";
import { resolveToken } from "@/lib/tokens";
import { INTENT_LABELS } from "@/lib/research/questions";
import type { Report } from "@/lib/analysis/report";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Full report", robots: { index: false, follow: false } };

// Display names for stored answers. Reports made before the Gemini-only version may contain the others.
const PLATFORM: Record<string, string> = { gemini: "Gemini", simulated: "Simulated", openai: "OpenAI", claude: "Claude", perplexity: "Perplexity" };
const SECTIONS = [
  ["summary", "Executive summary"],
  ["visibility", "Brand visibility"],
  ["competitors", "Competitor comparison"],
  ["answers", "AI recommendation analysis"],
  ["sources", "Sources named in answers"],
  ["gaps", "Content gaps"],
  ["weaknesses", "Competitor weaknesses"],
  ["opportunities", "Opportunity ranking"],
  ["actions", "Recommended actions"],
  ["plan7", "Seven-day plan"],
  ["plan30", "Thirty-day plan"],
] as const;

function H({ n, id, title, kind }: { n: number; id: string; title: string; kind?: Parameters<typeof KindBadge>[0]["kind"] }) {
  return (
    <div id={id} className="flex scroll-mt-24 flex-wrap items-center gap-3 border-t border-line pt-10">
      <span className="font-mono text-xs text-accent">{String(n).padStart(2, "0")}</span>
      <h2 className="font-display text-[1.9rem] font-medium leading-tight tracking-[-0.01em] sm:text-[2.3rem]">{title}</h2>
      {kind && <KindBadge kind={kind} />}
    </div>
  );
}

export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = await resolveToken(token);
  if (!id) notFound();
  const full = await getFullReport(id);
  if (!full) redirect(`/i/${token}`);
  const r: Report = full.report;
  const maxComp = Math.max(1, ...r.competitors.map((c) => c.answers), r.brandVisibility.mentioned);
  const actionById = new Map(r.actions.map((a) => [a.id, a]));

  return (
    <>
      <div className="no-print">
        <SiteHeader />
      </div>
      <main id="main" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/i/${token}`} className="text-sm text-muted hover:text-fg">
            ← Back to investigation
          </Link>
          <a href={`/api/i/${token}/report.pdf`} className={btnClass({ variant: "secondary", size: "sm" })}>
            Download PDF
          </a>
        </div>

        <header>
          <Eyebrow className="mb-0">AI competitor report</Eyebrow>
          <h1 className="mt-4 font-display text-[2.8rem] font-medium leading-[0.96] tracking-[-0.01em] sm:text-[4.4rem]">{r.business.name}</h1>
          <p className="mt-3 text-muted">
            {r.business.website.replace(/^https?:\/\//, "").replace(/\/$/, "")} · {r.business.industry} · {r.business.country} · category “{r.business.category}”
          </p>
          {r.business.preparedBy && <p className="mt-2 text-sm text-fg">Prepared by {r.business.preparedBy}</p>}
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            {r.coverage.platforms.map((p) => (
              <Badge key={p.platform}>
                {p.label} · {p.model} · {p.answers} answers{p.errors ? ` · ${p.errors} failed` : ""}
              </Badge>
            ))}
            <Badge>
              {r.coverage.questions} questions · {new Date(r.coverage.from).toLocaleDateString()} – {new Date(r.coverage.to).toLocaleDateString()}
            </Badge>
          </div>
          <div className="mt-6 space-y-3">
            {r.simulated && <Notice tone="warn" title="Simulated data">This report was produced by the development connector. It contains no real AI research.</Notice>}
            {!r.simulated && r.coverage.platforms.every((p) => p.platform === "gemini") && (
              <Notice tone="info" title="What this report measures">
                Google Gemini’s answers through the official Gemini API, without web search. It does not measure the Gemini app, Google AI Overviews, ChatGPT, Claude or Perplexity. Websites listed as sources are ones Gemini named in its answers, not pages it opened.
              </Notice>
            )}
            {full.testPayment && <Notice tone="warn" title="Test mode">Unlocked by a test payment. No real payment was made.</Notice>}
          </div>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[200px_1fr]">
          <nav className="no-print hidden lg:block" aria-label="Report sections">
            <ol className="sticky top-24 space-y-1 text-sm">
              {SECTIONS.map(([id, label], i) => (
                <li key={id}>
                  <a href={`#${id}`} className="block rounded-md px-2 py-1.5 text-subtle hover:bg-surface-2 hover:text-fg">
                    <span className="mr-2 font-mono text-[11px]">{String(i + 1).padStart(2, "0")}</span>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#limitations" className="block rounded-md px-2 py-1.5 text-subtle hover:bg-surface-2 hover:text-fg">
                  Limitations
                </a>
              </li>
            </ol>
          </nav>

          <div className="min-w-0 space-y-10">
            {/* Re-check: what changed */}
            {r.progress && (
              <section id="changes" className="scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-[1.9rem] font-medium leading-tight tracking-[-0.01em] sm:text-[2.3rem]">What changed since {new Date(r.progress.previousGeneratedAt).toLocaleDateString()}</h2>
                  <KindBadge kind="calculated" />
                </div>
                {!r.progress.sameQuestions && <p className="mt-2 text-sm text-warn">The question set differs from the previous run, so changes are indicative.</p>}
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-[12px] bg-surface-2 p-4">
                    <p className="text-xs text-subtle">Your visibility</p>
                    <p className="mt-1 font-display text-3xl font-medium tracking-[-0.01em]">
                      {r.progress.brandRate.before}% <span className="text-subtle">{"\u2192"}</span> {r.progress.brandRate.after}%
                    </p>
                    <p className={cx("mt-1 text-sm font-medium", r.progress.brandRate.after > r.progress.brandRate.before ? "text-accent" : r.progress.brandRate.after < r.progress.brandRate.before ? "text-danger" : "text-subtle")}>
                      {r.progress.brandRate.after - r.progress.brandRate.before > 0 ? "+" : ""}
                      {Math.round((r.progress.brandRate.after - r.progress.brandRate.before) * 10) / 10} points
                    </p>
                  </div>
                  <div className="rounded-[12px] bg-surface-2 p-4 sm:col-span-2">
                    <p className="text-xs text-subtle">By platform</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {r.progress.byPlatform.map((b) => (
                        <li key={b.platform} className="flex justify-between">
                          <span className="text-muted">{PLATFORM[b.platform] ?? b.label}</span>
                          <span className="tabular-nums">
                            {b.before === null ? "new" : `${b.before}%`} {"\u2192"} {b.after}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Competitors (answers naming them)</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {r.progress.competitors.slice(0, 8).map((c) => (
                        <li key={c.name} className="flex justify-between gap-3">
                          <span className="truncate text-muted">{c.name}</span>
                          <span className="tabular-nums">
                            {c.before} {"\u2192"} {c.after}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-3 text-sm">
                    {r.progress.nowCitedWithYou.length > 0 && (
                      <p>
                        <span className="font-medium text-accent">Now named in answers that also name you:</span> <span className="font-mono">{r.progress.nowCitedWithYou.join(", ")}</span>
                      </p>
                    )}
                    {r.progress.newSources.length > 0 && (
                      <p>
                        <span className="font-medium">Newly named sources:</span> <span className="font-mono text-muted">{r.progress.newSources.join(", ")}</span>
                      </p>
                    )}
                    {r.progress.lostSources.length > 0 && (
                      <p>
                        <span className="font-medium">No longer named:</span> <span className="font-mono text-muted">{r.progress.lostSources.join(", ")}</span>
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 1 */}
            <section>
              <H n={1} id="summary" title="Executive summary" />
              <p className="mt-5 font-display text-xl font-medium leading-snug tracking-[-0.005em] text-fg sm:text-2xl">{r.executiveSummary.headline}</p>
              {r.heroFinding && (
                <div className="mt-6 rounded-[var(--radius-card)] bg-surface-2 p-6 text-fg">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex h-6 items-center rounded-[6px] bg-white px-2 text-[12px] font-medium text-muted ring-1 ring-line">Your biggest gap</p>
                    <span className="rounded-[7px] bg-white px-2.5 py-1 font-mono text-xs tabular-nums ring-1 ring-line">Opportunity index {r.heroFinding.score}</span>
                  </div>
                  <p className="mt-3 text-balance font-display text-[1.4rem] leading-snug tracking-[-0.005em]">{r.heroFinding.headline}</p>
                  {r.heroFinding.evidence && (
                    <p className="mt-3 border-l-2 border-line-strong pl-3 text-sm text-muted">
                      {r.heroFinding.evidence.quote.slice(0, 300)}{" "}
                      <a href={`#ans-${r.heroFinding.evidence.queryId}`} className="text-subtle underline underline-offset-2">
                        answer #{r.heroFinding.evidence.queryId}
                      </a>
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                    {r.heroFinding.source && <span className="rounded-[8px] bg-white px-3 py-1 font-mono ring-1 ring-line">{r.heroFinding.source}</span>}
                    {r.heroFinding.firstAction && <span className="rounded-[8px] bg-ink px-3 py-1 font-medium text-white">First: {r.heroFinding.firstAction}</span>}
                  </div>
                </div>
              )}
              <ul className="mt-6 space-y-4">
                {r.executiveSummary.points.map((p) => (
                  <li key={p.text} className="flex flex-col gap-1.5 sm:flex-row sm:gap-4">
                    <span className="sm:w-36 sm:flex-none">
                      <KindBadge kind={p.kind} />
                    </span>
                    <span className="text-muted">{p.text}</span>
                  </li>
                ))}
              </ul>
              {r.executiveSummary.aiNarrative.length > 0 && (
                <Card className="mt-6 p-5">
                  <div className="flex items-center gap-2">
                    <KindBadge kind="interpretation" />
                    <span className="text-xs text-subtle">Generated by AI from the data in this report. Each insight cites the answers it is based on.</span>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {r.executiveSummary.aiNarrative.map((n) => (
                      <li key={n.text} className="text-sm text-muted">
                        {n.text}{" "}
                        <span className="text-subtle">
                          (evidence:{" "}
                          {n.evidence.map((e, i) => (
                            <a key={e} href={`#ans-${e}`} className="underline underline-offset-2 hover:text-fg">
                              #{e}
                              {i < n.evidence.length - 1 ? ", " : ""}
                            </a>
                          ))}
                          )
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </section>

            {/* 2 */}
            <section>
              <H n={2} id="visibility" title="Brand visibility" kind="calculated" />
              <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.4fr]">
                <Card className="p-6">
                  <p className="text-sm text-subtle">Mentioned in buyer-question answers</p>
                  <p className="mt-2 font-display text-6xl font-medium tracking-[-0.01em]">
                    {r.brandVisibility.rate}
                    <span className="text-2xl text-subtle">%</span>
                  </p>
                  <p className="mt-1 text-sm text-subtle">
                    {r.brandVisibility.mentioned} of {r.brandVisibility.total} answers. Brand-name questions excluded.
                  </p>
                </Card>
                <Card className="p-6">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-subtle">
                        <th className="pb-2 font-normal">Platform</th>
                        <th className="pb-2 font-normal">Mentioned</th>
                        <th className="w-1/3 pb-2 font-normal">Rate</th>
                        <th className="pb-2 text-right font-normal">Avg pos.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.brandVisibility.byPlatform.map((b) => (
                        <tr key={b.platform} className="border-t border-line">
                          <td className="py-2.5">{PLATFORM[b.platform] ?? b.label}</td>
                          <td className="tabular-nums text-muted">
                            {b.mentioned}/{b.total}
                          </td>
                          <td className="pr-4">
                            <Bar value={b.rate} />
                          </td>
                          <td className="text-right tabular-nums text-muted">{b.avgPosition ?? "–"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </div>
              {r.brandVisibility.byIntent.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {r.brandVisibility.byIntent.map((b) => (
                    <div key={b.intent} className="rounded-[12px] border border-line bg-surface px-4 py-3">
                      <p className="text-xs text-subtle">{b.label}</p>
                      <p className="mt-1 text-sm tabular-nums">
                        {b.mentioned}/{b.total} answers mention you
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {r.brandVisibility.brandKnowledge.length > 0 && (
                <Card className="mt-4 p-5">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-[15px] font-medium tracking-[-0.005em]">What AI says when asked about you by name</p>
                    <KindBadge kind="observed" />
                  </div>
                  <ul className="mt-3 space-y-3">
                    {r.brandVisibility.brandKnowledge.map((e) => (
                      <li key={e.queryId} className="text-sm">
                        <span className="text-xs text-subtle">{PLATFORM[e.platform] ?? e.platform}</span>
                        <p className="mt-1 whitespace-pre-line border-l-2 border-line-strong pl-3 text-muted">{e.quote}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </section>

            {/* 3 */}
            <section>
              <H n={3} id="competitors" title="Competitor comparison" kind="calculated" />
              {r.competitors.length === 0 ? (
                <p className="mt-5 text-sm text-subtle">No competitors were supplied or repeatedly named in answers.</p>
              ) : (
                <Card className="mt-6 overflow-x-auto p-0">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="text-left text-xs text-subtle">
                        <th className="px-5 py-3 font-normal">Name</th>
                        <th className="py-3 font-normal">Answers</th>
                        <th className="w-1/4 py-3 font-normal">Appearance</th>
                        <th className="py-3 font-normal">Share of voice</th>
                        <th className="py-3 font-normal">Avg pos.</th>
                        {r.coverage.platforms.map((p) => (
                          <th key={p.platform} className="py-3 pr-5 font-normal">
                            {PLATFORM[p.platform] ?? p.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-line bg-sky/[0.08]">
                        <td className="px-5 py-3 font-semibold text-sky-deep">{r.business.name} (you)</td>
                        <td className="tabular-nums">{r.brandVisibility.mentioned}</td>
                        <td className="pr-6">
                          <Bar value={r.brandVisibility.mentioned} max={maxComp} />
                        </td>
                        <td className="text-subtle">–</td>
                        <td className="text-subtle">–</td>
                        {r.brandVisibility.byPlatform.map((b) => (
                          <td key={b.platform} className="pr-5 tabular-nums text-muted">
                            {b.mentioned}
                          </td>
                        ))}
                      </tr>
                      {r.competitors.map((c) => (
                        <tr key={c.name} className="border-t border-line">
                          <td className="px-5 py-3">
                            {c.name}
                            <span className="block text-xs text-subtle">{c.source === "user" ? "You listed" : "Found in answers"}</span>
                            {(c.evidence ?? []).length > 0 && (
                              <span className="mt-1 block text-xs text-subtle">
                                Evidence:{" "}
                                {(c.evidence ?? []).map((e) => (
                                  <a key={e.queryId} href={`#ans-${e.queryId}`} title={e.quote} className="mr-1.5 underline underline-offset-2 hover:text-fg">
                                    #{e.queryId}
                                  </a>
                                ))}
                              </span>
                            )}
                          </td>
                          <td className="tabular-nums">{c.answers}</td>
                          <td className="pr-6">
                            <Bar value={c.answers} max={maxComp} tone="muted" />
                          </td>
                          <td className="tabular-nums text-muted">{c.shareOfVoice}%</td>
                          <td className="tabular-nums text-muted">{c.avgPosition ?? "–"}</td>
                          {r.coverage.platforms.map((p) => (
                            <td key={p.platform} className="pr-5 tabular-nums text-muted">
                              {c.byPlatform[p.platform] ?? 0}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}
            </section>

            {/* 4 */}
            <section>
              <H n={4} id="answers" title="AI recommendation analysis" kind="observed" />
              <p className="mt-3 text-sm text-subtle">Every answer we collected, as returned by each platform’s API. Positions count only the businesses tracked in this report.</p>
              <div className="mt-6 space-y-3">
                {r.answers.map((a) => (
                  <details key={a.queryId} id={`ans-${a.queryId}`} className="group scroll-mt-24 rounded-[12px] border border-line bg-surface">
                    <summary className="flex cursor-pointer list-none flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2 text-xs text-subtle">
                          <span className="font-mono">#{a.queryId}</span>
                          <span className="rounded border border-line px-1.5 py-0.5 text-muted">{PLATFORM[a.platform] ?? a.platform}</span>
                          <span>{INTENT_LABELS[a.intent]}</span>
                        </span>
                        <span className="mt-1.5 block text-sm font-medium">{a.question}</span>
                      </span>
                      <span className="flex flex-none flex-wrap gap-1.5 text-xs">
                        {a.brandMentioned ? <Badge tone="brand">You · #{a.brandPosition}</Badge> : <Badge>Not mentioned</Badge>}
                        {a.named.length > 0 && <Badge>{a.named.length} competitors</Badge>}
                      </span>
                    </summary>
                    <div className="border-t border-line px-5 py-4 text-sm">
                      <p className="text-xs text-subtle">
                        {a.model} · {new Date(a.askedAt).toLocaleString()} · {a.citations} {a.citations === 1 ? "website" : "websites"} named · Businesses named: {a.named.join(", ") || "none tracked"}
                      </p>
                      <p className="mt-3 whitespace-pre-line text-muted">{a.excerpt}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            {/* 5 */}
            <section>
              <H n={5} id="sources" title="Sources named in answers" kind="observed" />
              <p className="mt-3 text-sm text-muted">
                {r.sources.totalCitations} website mentions across {r.sources.uniqueDomains} domains, as named in the answers.
              </p>
              {r.sources.byType.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {r.sources.byType.map((t) => (
                    <span key={t.type} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm">
                      {t.label} <span className="ml-1 tabular-nums text-subtle">{t.count}</span>
                    </span>
                  ))}
                </div>
              )}
              {r.sources.topDomains.length > 0 && (
                <Card className="mt-5 overflow-x-auto p-0">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead>
                      <tr className="text-left text-xs text-subtle">
                        <th className="px-5 py-3 font-normal">Domain</th>
                        <th className="py-3 font-normal">Type</th>
                        <th className="py-3 font-normal">Named</th>
                        <th className="py-3 font-normal">Competitors in same answers</th>
                        <th className="py-3 pr-5 font-normal">You there?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.sources.topDomains.map((d) => (
                        <tr key={d.domain} className="border-t border-line align-top">
                          <td className="px-5 py-3">
                            <span className="font-mono">{d.domain}</span>
                            {d.sampleUrls[0] && !d.viaRedirect && (
                              <a href={d.sampleUrls[0]} target="_blank" rel="noopener noreferrer nofollow" className="block max-w-[16rem] truncate text-xs text-subtle hover:text-fg">
                                {d.sampleUrls[0]}
                              </a>
                            )}
                          </td>
                          <td className="py-3 text-muted">{d.label}</td>
                          <td className="py-3 tabular-nums">{d.citations}</td>
                          <td className="py-3 text-muted">{d.competitorsAlongside.slice(0, 4).join(", ") || "–"}</td>
                          <td className="py-3 pr-5">{d.brandAlongside ? <span className="text-accent">Yes</span> : <span className="text-subtle">No</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}
            </section>

            {/* 6 */}
            <section>
              <H n={6} id="gaps" title="Content gaps" />
              {r.contentGaps.length === 0 ? (
                <p className="mt-5 text-sm text-subtle">No content gaps detected from the pages we could fetch.</p>
              ) : (
                <div className="mt-6 grid gap-3 md:grid-cols-2">
                  {r.contentGaps.map((g) => (
                    <Card key={g.title} className="p-5">
                      <KindBadge kind={g.kind} />
                      <p className="mt-3 font-display text-[17px] font-medium tracking-[-0.005em]">{g.title}</p>
                      <p className="mt-1.5 text-sm text-muted">{g.detail}</p>
                      <ul className="mt-3 space-y-1 text-xs text-subtle">
                        {g.evidence.map((e) => (
                          <li key={e} className="break-words">
                            {e}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* 7 */}
            <section>
              <H n={7} id="weaknesses" title="Competitor weaknesses" kind="observed" />
              <p className="mt-3 text-sm text-subtle">Sentences from AI answers that name a competitor together with a limitation. Quoted, not inferred.</p>
              {r.weaknesses.length === 0 ? (
                <p className="mt-5 text-sm text-subtle">No weaknesses were stated in the collected answers.</p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {r.weaknesses.map((w) => (
                    <li key={w.quote} className="rounded-[12px] border border-line bg-surface p-4">
                      <p className="font-display text-[15px] font-medium tracking-[-0.005em]">{w.competitor}</p>
                      <blockquote className="mt-1.5 border-l-2 border-line-strong pl-3 text-sm text-muted">“{w.quote}”</blockquote>
                      <p className="mt-2 text-xs text-subtle">
                        {PLATFORM[w.platform] ?? w.platform} ·{" "}
                        <a href={`#ans-${w.queryId}`} className="underline underline-offset-2 hover:text-fg">
                          answer #{w.queryId}
                        </a>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 8 */}
            <section>
              <H n={8} id="opportunities" title="Opportunity ranking" kind="calculated" />
              <p className="mt-3 text-sm text-subtle">
                Index = 100 × ({r.scoring.weights.competitorVisibility} × competitor visibility + {r.scoring.weights.sourceAccessibility} × source accessibility + {r.scoring.weights.intent} × buyer intent + {r.scoring.weights.contentGap} × content gap). A relative priority, not a probability of being recommended.{" "}
                <Link href="/methodology" className="underline underline-offset-2 hover:text-fg">
                  Methodology
                </Link>
              </p>
              {r.opportunities.length === 0 ? (
                <p className="mt-5 text-sm text-subtle">No answers where competitors were recommended without you. Nothing to take back in this sample.</p>
              ) : (
                <ol className="mt-6 space-y-3">
                  {r.opportunities.slice(0, 30).map((o, i) => (
                    <li key={o.id} className="rounded-[12px] border border-line bg-surface p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs text-subtle">
                            #{i + 1} · {o.type === "question" ? `Question · ${INTENT_LABELS[o.intent ?? "best"]}` : "Source"}
                          </p>
                          <p className="mt-1 font-display text-[16.5px] font-medium tracking-[-0.005em]">{o.title}</p>
                          <p className="mt-1.5 text-sm text-muted">{o.explanation}</p>
                        </div>
                        <span className="flex-none rounded-[10px] bg-surface-2 px-3 py-1 font-display text-lg text-fg ring-1 ring-line">{o.score}</span>
                      </div>
                      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                        {(
                          [
                            ["Competitor visibility", o.factors.competitorVisibility],
                            ["Source accessibility", o.factors.sourceAccessibility],
                            ["Buyer intent", o.factors.intent],
                            ["Content gap", o.factors.contentGap],
                          ] as const
                        ).map(([l, v]) => (
                          <div key={l}>
                            <dt className="text-subtle">{l}</dt>
                            <dd className="mt-1 flex items-center gap-2">
                              <span className="w-8 tabular-nums">{v.toFixed(2)}</span>
                              <Bar value={v} max={1} tone="muted" />
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {o.evidence.length > 0 && (
                        <p className="mt-3 text-xs text-subtle">
                          Evidence:{" "}
                          {o.evidence.slice(0, 6).map((e, j) => (
                            <a key={`${e.queryId}-${j}`} href={`#ans-${e.queryId}`} className="mr-2 underline underline-offset-2 hover:text-fg">
                              {PLATFORM[e.platform] ?? e.platform} #{e.queryId}
                            </a>
                          ))}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* 9 */}
            <section>
              <H n={9} id="actions" title="Recommended actions" kind="recommendation" />
              <div className="mt-6 space-y-3">
                {r.actions.map((a) => (
                  <Card key={a.id} className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-accent">{a.id.toUpperCase()}</span>
                      <p className="font-display text-[17px] font-medium tracking-[-0.005em]">{a.title}</p>
                      <span className={cx("rounded-full border px-2 py-0.5 text-[11px]", a.effort === "low" ? "border-accent/40 text-accent" : a.effort === "medium" ? "border-line-strong text-muted" : "border-warn/40 text-warn")}>{a.effort} effort</span>
                    </div>
                    <p className="mt-2 text-sm text-subtle">Why: {a.why}</p>
                    <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
                      {a.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </Card>
                ))}
              </div>
            </section>

            {/* 10 */}
            <section>
              <H n={10} id="plan7" title="Seven-day execution plan" kind="recommendation" />
              <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {r.plan7.map((d) => (
                  <li key={d.day} className="rounded-[12px] border border-line bg-surface p-4">
                    <p className="font-mono text-xs text-accent">{d.day}</p>
                    <ul className="mt-2 space-y-2 text-sm text-muted">
                      {d.tasks.map((t, i) => (
                        <li key={i}>{t.task}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>

            {/* 11 */}
            <section>
              <H n={11} id="plan30" title="Thirty-day execution plan" kind="recommendation" />
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {r.plan30.map((w) => (
                  <Card key={w.week} className="p-5">
                    <p className="font-mono text-xs text-accent">{w.week}</p>
                    <p className="mt-1 font-display text-[17px] font-medium tracking-[-0.005em]">{w.focus}</p>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {w.tasks.map((t, i) => (
                        <li key={i} className="flex gap-2">
                          {t.actionId && <span className="font-mono text-xs text-subtle">{t.actionId.toUpperCase()}</span>}
                          <span>{t.task}</span>
                          {t.actionId && actionById.get(t.actionId)?.effort === "low" && <span className="text-xs text-accent">quick</span>}
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </section>

            <section id="limitations" className="scroll-mt-24 border-t border-line pt-10">
              <h2 className="font-display text-xl font-medium tracking-[-0.005em]">Limitations</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-subtle">
                {r.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-subtle">Generated {new Date(r.generatedAt).toLocaleString()} · scoring model v{r.scoring.version}</p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
