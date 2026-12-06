"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { JourneySteps } from "@/components/journey";
import { Badge, Bar, Button, Card, KindBadge, Notice, btnClass, cx } from "@/components/ui";
import type { InvestigationState } from "@/lib/investigations";
import { PACKAGE_LIST, RECHECK_ADDON, type PackageId } from "@/lib/packages";
import { ASKING_STEP, PROGRESS_STEPS } from "@/lib/progress-steps";

const STEPS: readonly string[] = PROGRESS_STEPS;
// Display names for stored answers. Reports made before the Gemini-only version may contain the others.
const PLATFORM: Record<string, string> = { gemini: "Gemini", simulated: "Simulated", openai: "OpenAI", claude: "Claude", perplexity: "Perplexity" };
type Method = "card" | "crypto";
const METHOD_LABEL: Record<Method, string> = { card: "Card", crypto: "Crypto (USDC)" };

/** Creates an order and sends the buyer to the processor's checkout page. */
async function startCheckout(token: string, body: Record<string, unknown>): Promise<void> {
  const res = await fetch(`/api/i/${token}/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.invoiceUrl) throw new Error(data.error ?? "Could not start checkout.");
  try {
    const map = JSON.parse(localStorage.getItem("sms:orders") ?? "{}");
    map[data.orderId] = token;
    localStorage.setItem("sms:orders", JSON.stringify(map));
  } catch {
    /* storage unavailable: the return page explains how to come back */
  }
  window.location.assign(data.invoiceUrl);
}

/** Lets the buyer check the finding in Gemini themselves (the panel's top doubt). */
function CheckYourself({ question }: { question: string }) {
  const [copied, setCopied] = useState(false);
  const q = question.replace(/\s*\(I am based in [^)]*\)\s*$/, "");
  return (
    <div className="mt-4 flex flex-col gap-2 rounded-[12px] bg-surface px-4 py-3 text-sm ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted">
        Check it yourself: ask <span className="text-fg">{"\u201c"}{q}{"\u201d"}</span> in Gemini. The Gemini app can search the web and personalise its answers, so expect some differences from the Gemini API answers measured here.
      </p>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(q);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked: the question is visible to copy by hand */
          }
        }}
        className="flex-none rounded-[8px] border border-line-strong bg-white px-3 py-1 text-xs text-fg hover:bg-surface-2"
      >
        {copied ? "Copied" : "Copy question"}
      </button>
    </div>
  );
}

function MethodPicker({ methods, value, onChange }: { methods: Method[]; value: Method; onChange: (m: Method) => void }) {
  if (methods.length < 2) return null;
  return (
    <div className="inline-flex rounded-full border border-line bg-surface p-1" role="radiogroup" aria-label="Payment method">
      {methods.map((m) => (
        <button key={m} type="button" role="radio" aria-checked={value === m} onClick={() => onChange(m)} className={cx("rounded-full px-4 py-1.5 text-sm transition-colors", value === m ? "bg-ink text-white" : "text-muted hover:text-fg")}>
          {METHOD_LABEL[m]}
        </button>
      ))}
    </div>
  );
}

export function InvestigationView({ token, initial }: { token: string; initial: InvestigationState }) {
  const [s, setS] = useState(initial);
  const [pollError, setPollError] = useState(false);
  const running = s.status === "queued" || s.status === "running" || s.status === "full_running" || (s.package !== null && !s.fullReady && s.status !== "failed");
  const awaitingPayment = s.orders.some((o) => ["pending", "waiting", "confirming", "partially_paid"].includes(o.status)) && !s.package;
  const fails = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/i/${token}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      setS(await res.json());
      fails.current = 0;
      setPollError(false);
    } catch {
      fails.current++;
      if (fails.current >= 3) setPollError(true);
    }
  }, [token]);

  useEffect(() => {
    if (!running && !awaitingPayment) return;
    const t = setInterval(refresh, running ? 3000 : 5000);
    return () => clearInterval(t);
  }, [running, awaitingPayment, refresh]);

  const stage = s.status === "failed" ? 1 : s.fullReady ? 3 : s.preview ? 2 : 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <JourneySteps current={stage} />
      <div className="mt-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-subtle">{s.websiteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
          <h1 className="mt-1 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.01em] sm:text-[3.6rem]">{s.businessName}</h1>
        </div>
        {s.packageName && (
          <span className="self-start sm:self-auto">
            <Badge tone="brand">{s.packageName}</Badge>
          </span>
        )}
      </div>

      <div className="mt-6 space-y-3">
        {s.simulated && (
          <Notice tone="warn" title="Simulated data: development mode">
            This investigation used the synthetic development connector. The answers, competitors and sources below are not real AI research.
          </Notice>
        )}
        {pollError && <Notice tone="danger" title="Connection problem">We could not refresh the status. We will keep trying; your investigation continues on our servers.</Notice>}
        <SaveLink token={token} expiresAt={s.linkExpiresAt} />
      </div>

      {s.status === "failed" && (
        <div className="mt-8">
          <Notice tone="danger" title={s.package ? "Your report is delayed" : "This investigation could not be completed"}>
            {s.error}
            {!s.package && (
              <div className="mt-3">
                <Link href="/investigate" className={btnClass({ variant: "secondary", size: "sm" })}>
                  Start a new investigation
                </Link>
              </div>
            )}
          </Notice>
        </div>
      )}

      {(s.status === "queued" || s.status === "running") && <Progress s={s} />}
      {s.package && !s.fullReady && s.status !== "failed" && <Progress s={s} paid />}

      {s.fullReady && <FullReady token={token} s={s} onRecheck={refresh} />}

      {s.preview && <Preview s={s} />}

      {s.preview && !s.package && s.status === "preview_ready" && <Checkout token={token} s={s} onChange={refresh} />}
    </div>
  );
}

function SaveLink({ token, expiresAt }: { token: string; expiresAt: string | null }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState(`/i/${token}`);
  const [rotated, setRotated] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [rotateError, setRotateError] = useState<string | null>(null);
  useEffect(() => {
    setUrl(`${window.location.origin}/i/${token}`);
    setRotated(new URLSearchParams(window.location.search).has("rotated"));
  }, [token]);

  async function rotate() {
    if (!confirm("Create a new private link? Your current link, and any copy of it you have shared, will stop working immediately.")) return;
    setRotating(true);
    setRotateError(null);
    const res = await fetch(`/api/i/${token}/rotate`, { method: "POST" }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok || !data?.token) {
      setRotateError(data?.error ?? "Could not create a new link. Please try again.");
      setRotating(false);
      return;
    }
    try {
      const map = JSON.parse(localStorage.getItem("sms:orders") ?? "{}");
      for (const k of Object.keys(map)) if (map[k] === token) map[k] = data.token;
      localStorage.setItem("sms:orders", JSON.stringify(map));
    } catch {
      /* storage unavailable */
    }
    window.location.replace(`/i/${data.token}?rotated=1`);
  }
  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Save your private link</p>
        <p className="text-xs text-subtle">
          No account needed. This link is the only way back to your preview and report. Keep it private.
          {expiresAt && ` Valid until ${new Date(expiresAt).toLocaleDateString()}.`}
        </p>
        {rotated && <p className="mt-1 text-xs font-medium text-accent">New link created. Your old link no longer works. Save this one.</p>}
        {rotateError && <p className="mt-1 text-xs text-danger" role="alert">{rotateError}</p>}
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <code className="min-w-0 truncate rounded-md bg-surface-3 px-2 py-1.5 font-mono text-xs text-muted sm:max-w-[16rem]">{url}</code>
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* clipboard blocked; the link is visible to copy manually */
            }
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button size="sm" variant="ghost" onClick={rotate} disabled={rotating} title="Replace this link if you think someone else has it">
          {rotating ? "Replacing…" : "Replace link"}
        </Button>
      </div>
    </div>
  );
}

function Progress({ s, paid }: { s: InvestigationState; paid?: boolean }) {
  const step = s.progress.step ?? (paid ? "Queued" : "Queued");
  const idx = STEPS.indexOf(step);
  const pctDone = s.progress.total ? Math.round((100 * (s.progress.done ?? 0)) / s.progress.total) : null;
  return (
    <Card className="mt-8 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="size-2.5 animate-pulse-dot rounded-full bg-sky-deep" aria-hidden />
        <h2 className="font-display text-xl font-medium tracking-[-0.005em]">{paid ? "Payment confirmed. Building your full report." : "Investigating…"}</h2>
      </div>
      <p className="mt-1 text-sm text-muted">
        {paid
          ? "We are asking Gemini the full question set. This usually takes 5–20 minutes. You can close this page and come back with your link."
          : "We read the pages your robots.txt allows, then ask Gemini a few buyer questions. This usually takes 1–3 minutes. You can leave this page open."}
      </p>
      <ol className="mt-6 space-y-3" aria-live="polite">
        {STEPS.map((label, i) => {
          const state = idx < 0 ? (i === 0 && step !== "Queued" ? "active" : "todo") : i < idx ? "done" : i === idx ? "active" : "todo";
          return (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span className={cx("grid size-5 place-items-center rounded-full border text-[10px]", state === "done" ? "border-ink bg-ink text-white" : state === "active" ? "border-sky-deep font-medium text-sky-deep" : "border-line-strong text-subtle")} aria-hidden>
                {state === "done" ? "✓" : i + 1}
              </span>
              <span className={state === "todo" ? "text-subtle" : "text-fg"}>
                {label}
                {state === "active" && label === ASKING_STEP && s.progress.total ? ` (${s.progress.done ?? 0}/${s.progress.total})` : ""}
              </span>
            </li>
          );
        })}
      </ol>
      {pctDone !== null && (
        <div className="mt-6">
          <Bar value={pctDone} />
        </div>
      )}
      {idx < 0 && step !== "Queued" && <p className="mt-4 text-sm text-warn">{step}</p>}
      {s.progress.note && (
        <p className="mt-4 text-sm text-warn" role="status">
          {s.progress.note}
        </p>
      )}
      {step === "Queued" && <p className="mt-4 text-sm text-subtle">Waiting for a free research worker…</p>}
    </Card>
  );
}

function Preview({ s }: { s: InvestigationState }) {
  const p = s.preview!;
  const maxComp = Math.max(1, ...p.competitors.map((c) => c.answers), p.brandVisibility.mentioned);
  return (
    <section className="mt-10" aria-labelledby="preview-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="preview-h" className="font-display text-[2rem] font-medium tracking-[-0.01em] sm:text-[2.4rem]">
          Free preview
        </h2>
        <p className="text-xs text-subtle">
          {p.coverage.questions} questions · {p.coverage.answers} answers · {p.coverage.platforms.map((x) => PLATFORM[x.platform] ?? x.platform).join(", ")} · {new Date(p.generatedAt).toLocaleString()}
        </p>
      </div>
      <p className="mt-2 text-lg text-muted">{p.headline}</p>

      {p.heroFinding && (
        <div className="mt-6 rounded-[var(--radius-card)] bg-surface-2 p-6 text-fg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex h-6 items-center rounded-[6px] bg-white px-2 text-[12px] font-medium text-muted ring-1 ring-line">Your biggest gap</p>
            <span className="rounded-[7px] bg-white px-2.5 py-1 font-mono text-xs tabular-nums ring-1 ring-line">Opportunity index {p.heroFinding.score}</span>
          </div>
          <p className="mt-3 text-balance font-display text-xl leading-snug tracking-[-0.005em] sm:text-2xl">{p.heroFinding.headline}</p>
          {p.heroFinding.evidence && (
            <blockquote className="mt-4 border-l-2 border-line-strong pl-3 text-sm text-muted">
              {p.heroFinding.evidence.quote.slice(0, 260)}
              {p.heroFinding.evidence.quote.length > 260 ? "\u2026" : ""}
              <span className="mt-1 block text-xs text-subtle">{PLATFORM[p.heroFinding.evidence.platform] ?? p.heroFinding.evidence.platform} answer, quoted as returned</span>
            </blockquote>
          )}
          {p.heroFinding.question && <CheckYourself question={p.heroFinding.question} />}
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            {p.heroFinding.source && (
              <div className="rounded-[12px] bg-surface px-4 py-3 ring-1 ring-line">
                <p className="text-xs text-subtle">Source behind it</p>
                <p className="mt-0.5 font-mono">{p.heroFinding.source}</p>
              </div>
            )}
            {p.heroFinding.firstAction && (
              <div className="rounded-[12px] bg-ink px-4 py-3 text-white">
                <p className="text-xs text-white/70">Do this first</p>
                <p className="mt-0.5 font-medium">{p.heroFinding.firstAction}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.3fr] [&>*]:min-w-0">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Brand visibility</p>
            <KindBadge kind="calculated" />
          </div>
          <p className="mt-4 font-display text-6xl font-medium tracking-[-0.01em]">
            {p.brandVisibility.rate}
            <span className="text-2xl text-subtle">%</span>
          </p>
          <p className="mt-1 text-sm text-subtle">
            Mentioned in {p.brandVisibility.mentioned} of {p.brandVisibility.total} buyer-question answers (preview sample)
          </p>
          <ul className="mt-6 space-y-3">
            {p.brandVisibility.byPlatform.map((b) => (
              <li key={b.platform}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-muted">{PLATFORM[b.platform] ?? b.label}</span>
                  <span className="tabular-nums text-subtle">
                    {b.mentioned}/{b.total}
                  </span>
                </div>
                <Bar value={b.rate} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Competitor mentions</p>
            <KindBadge kind="observed" />
          </div>
          {p.competitors.length === 0 ? (
            <p className="mt-4 text-sm text-subtle">No competitors were named repeatedly in the preview answers, and none were supplied. The full report asks many more questions.</p>
          ) : (
            <ul className="mt-5 space-y-3.5">
              <li>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-semibold text-sky-deep">{s.businessName} (you)</span>
                  <span className="tabular-nums text-subtle">{p.brandVisibility.mentioned} {p.brandVisibility.mentioned === 1 ? "answer" : "answers"}</span>
                </div>
                <Bar value={p.brandVisibility.mentioned} max={maxComp} />
              </li>
              {p.competitors.map((c) => (
                <li key={c.name}>
                  <div className="mb-1 flex justify-between gap-2 text-sm">
                    <span className="truncate text-fg">
                      {c.name} {c.source === "discovered" && <span className="text-xs text-subtle">· found in answers</span>}
                    </span>
                    <span className="flex-none tabular-nums text-subtle">{c.answers} {c.answers === 1 ? "answer" : "answers"}</span>
                  </div>
                  <Bar value={c.answers} max={maxComp} tone="muted" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-4 p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-[15px] font-medium tracking-[-0.005em]">AI recommendation evidence</p>
          <KindBadge kind="observed" />
        </div>
        {p.evidence.length === 0 ? (
          <p className="mt-4 text-sm text-subtle">No tracked competitor was named in the preview answers.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {p.evidence.map((e) => (
              <li key={e.queryId} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
                  <span className="rounded-full bg-pill px-2 py-0.5 font-medium text-muted">{PLATFORM[e.platform] ?? e.platform}</span>
                  <span>{e.model}</span>
                  <span>· {new Date(e.askedAt).toLocaleString()}</span>
                </div>
                <p className="mt-2 text-sm font-medium">“{e.question}”</p>
                <p className="mt-1 text-sm text-muted">
                  Named: {e.named.join(", ")} · {e.brandMentioned ? <span className="text-accent">{s.businessName} mentioned</span> : <span>{s.businessName} not mentioned</span>}
                </p>
                <p className="mt-2 line-clamp-4 whitespace-pre-line border-l-2 border-line-strong pl-3 text-sm text-subtle">{e.excerpt}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Sample sources Gemini named</p>
            <KindBadge kind="observed" />
          </div>
          {p.sampleSources.length === 0 ? (
            <p className="mt-4 text-sm text-subtle">The preview answers named no websites.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {p.sampleSources.map((d) => (
                <li key={d.domain} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-mono text-fg">{d.domain}</span>
                  <span className="flex-none text-subtle">
                    {d.label} · {d.citations}×
                  </span>
                </li>
              ))}
            </ul>
          )}
          {p.locked.sources > p.sampleSources.length && <p className="mt-4 text-xs text-subtle">+ {p.locked.sources - p.sampleSources.length} more domains in the full source analysis</p>}
        </Card>

        <Card className="relative overflow-hidden p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-medium tracking-[-0.005em]">Premium opportunities</p>
            <span className="inline-flex items-center gap-1 text-xs text-subtle">
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              Locked
            </span>
          </div>
          <p className="mt-4 font-display text-6xl font-extralight tracking-[-0.02em]">{p.locked.opportunities}</p>
          <p className="text-sm text-subtle">opportunities found in the preview sample</p>
          {p.locked.opportunityTypes.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.locked.opportunityTypes.map((t) => (
                <span key={t} className="rounded-full bg-pill px-2.5 py-1 text-xs text-muted">
                  {t}
                </span>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-subtle">
            The full report re-runs research with the complete question set, then ranks every opportunity, with {p.locked.contentGaps} content gaps and {p.locked.weaknesses} competitor weaknesses already detected in this sample.
          </p>
        </Card>
      </div>

      <details className="mt-4 rounded-[12px] border border-line bg-surface px-5 py-4 text-sm">
        <summary className="cursor-pointer text-muted">How to read these results</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-subtle">
          {p.limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function Checkout({ token, s, onChange }: { token: string; s: InvestigationState; onChange: () => void }) {
  const [pkg, setPkg] = useState<PackageId>("spot");
  const [method, setMethod] = useState<Method>(s.checkout.methods[0] ?? "card");
  const [preparedBy, setPreparedBy] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const open = s.orders.find((o) => ["pending", "waiting", "confirming", "partially_paid"].includes(o.status));
  const selected = PACKAGE_LIST.find((p) => p.id === pkg)!;

  async function pay() {
    setBusy(true);
    setErr(null);
    try {
      onChange();
      await startCheckout(token, { package: pkg, method, preparedBy: preparedBy || undefined });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start checkout.");
      setBusy(false);
    }
  }

  return (
    <section id="unlock" className="mt-12 scroll-mt-20" aria-labelledby="unlock-h">
      <h2 id="unlock-h" className="font-display text-[2rem] font-medium tracking-[-0.01em] sm:text-[2.4rem]">
        Unlock the full report
      </h2>
      <p className="mt-2 text-muted">
        One-time payment{s.checkout.methods.length > 1 ? " by card or crypto" : s.checkout.methods[0] === "crypto" ? " in crypto (USDC)" : " by card"}, no subscription. Your report unlocks automatically once the payment is verified.
      </p>
      <p className="mt-2 text-sm text-fg">
        <span className="mr-1.5 inline-block size-2 rounded-full bg-accent-fill align-middle ring-2 ring-accent/25" />
        Findings guarantee: if the full report finds no opportunities, you get a full refund.{" "}
        <Link href="/refunds" className="text-muted underline underline-offset-2">
          Details
        </Link>
      </p>

      {open && (
        <div className="mt-6">
          <Notice tone="info" title={open.status === "partially_paid" ? "Partial payment received" : open.status === "confirming" ? "Payment detected, waiting for blockchain confirmation" : "Awaiting payment"}>
            {open.status === "partially_paid" ? "The amount received is lower than the invoice. Complete the payment on the invoice page, or contact support." : "We are watching for your payment. This page updates automatically."}
            {open.invoiceUrl && (
              <div className="mt-3">
                <a href={open.invoiceUrl} className={btnClass({ variant: "secondary", size: "sm" })}>
                  Open invoice{open.testMode ? " (test mode)" : ""}
                </a>
              </div>
            )}
          </Notice>
        </div>
      )}

      <div className="mt-6 grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="Choose a package">
        {PACKAGE_LIST.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={pkg === p.id}
            onClick={() => setPkg(p.id)}
            className={cx("rounded-[var(--radius-card)] border-2 p-5 text-left transition-colors", pkg === p.id ? "border-fg bg-surface-2" : "border-line bg-surface hover:border-line-strong")}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[16px] font-medium tracking-[-0.005em]">{p.name}</span>
              <span className={cx("grid size-5 place-items-center rounded-full border-2", pkg === p.id ? "border-fg" : "border-field")} aria-hidden>
                {pkg === p.id && <span className="size-2.5 rounded-full bg-fg" />}
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-medium tracking-[-0.01em]">${p.priceUsd}</p>
            <p className="mt-1 text-xs text-subtle">
              {p.limits.questions} questions · {p.limits.competitors} competitors{p.limits.rechecks ? ` · ${p.limits.rechecks} re-check${p.limits.rechecks > 1 ? "s" : ""}` : ""}
            </p>
          </button>
        ))}
      </div>
      <ul className="mt-4 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
        {selected.includes.map((i) => (
          <li key={i} className="flex gap-2">
            <span className="text-accent" aria-hidden>
              ✓
            </span>
            {i}
          </li>
        ))}
      </ul>

      {selected.limits.preparedBy && (
        <div className="mt-6 max-w-md">
          <label htmlFor="preparedBy" className="mb-2 block font-display text-[14.5px] font-medium">
            “Prepared by” name on the PDF <span className="font-normal text-subtle">(optional)</span>
          </label>
          <input id="preparedBy" maxLength={80} value={preparedBy} onChange={(e) => setPreparedBy(e.target.value)} placeholder="Your agency name" className="block w-full rounded-[10px] border border-field bg-surface px-4 py-3 text-[16px] focus:border-fg focus:outline-none focus:ring-4 focus:ring-fg/[0.14]" />
        </div>
      )}

      {err && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {err}
        </p>
      )}
      {!s.checkout.open && (
        <div className="mt-6">
          <Notice tone="info" title="Paid reports open soon">
            Checkout is not available yet. Your free preview and this private link stay valid; come back to unlock the full report.
          </Notice>
        </div>
      )}
      <div className={cx("mt-6 flex flex-col gap-3 sm:flex-row sm:items-center", !s.checkout.open && "hidden")}>
        <Button size="lg" onClick={pay} disabled={busy || !s.checkout.open}>
          {busy ? "Opening checkout\u2026" : `Pay $${selected.priceUsd} ${method === "card" ? "by card" : "in crypto"}${s.checkout.testMode ? " (test mode)" : ""} \u2192`}
        </Button>
        <MethodPicker methods={s.checkout.methods} value={method} onChange={setMethod} />
        <p className="text-xs text-subtle">
          Secure checkout by our payment processor. See the <Link href="/refunds" className="underline underline-offset-2">refund policy</Link>.
        </p>
      </div>
    </section>
  );
}

function FullReady({ token, s, onRecheck }: { token: string; s: InvestigationState; onRecheck: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [addonMethod, setAddonMethod] = useState<Method>(s.checkout.methods[0] ?? "card");
  const canRecheck = s.rechecksLeft > 0 && s.status === "full_ready" && (!s.recheckUntil || new Date(s.recheckUntil) > new Date());
  const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  return (
    <Card className="mt-8 border-2 border-fg p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-accent">Payment verified{s.testPayment ? " (TEST MODE: no real payment)" : ""}</p>
          <h2 className="mt-1 font-display text-[2rem] font-medium tracking-[-0.01em]">Your full report is ready</h2>
          {s.status === "full_running" && <p className="mt-1 text-sm text-muted">A re-check run is in progress. You are viewing the previous report until it finishes.</p>}
          {s.status === "full_running" && s.progress.note && <p className="mt-1 text-sm text-warn">{s.progress.note}</p>}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href={`/i/${token}/report`} className={btnClass({ size: "lg" })}>
            Open full report
          </Link>
          <a href={`/api/i/${token}/report.pdf`} className={btnClass({ variant: "secondary", size: "lg" })}>
            Download PDF
          </a>
        </div>
      </div>
      {s.recheckProblem && (
        <div className="mt-5">
          <Notice tone="warn" title="Re-check delayed">
            {s.recheckProblem}
          </Notice>
        </div>
      )}
      {s.rechecksLeft > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted">
            <p>
              {s.rechecksLeft} re-check run{s.rechecksLeft > 1 ? "s" : ""} left{s.recheckUntil ? ` until ${date(s.recheckUntil)}` : ""}. Each one asks Gemini the same questions again and shows what changed.
            </p>
            <p className="mt-1">
              {s.autoRecheck
                ? s.nextRecheckAt
                  ? `Next automatic re-check: ${date(s.nextRecheckAt)}.`
                  : s.status === "full_running"
                    ? "The next automatic re-check is scheduled when this run finishes."
                    : "Automatic re-checks are on."
                : "Automatic re-checks are off. You can start a re-check yourself."}{" "}
              <button
                type="button"
                className="font-medium text-fg underline underline-offset-2 disabled:opacity-50"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setMsg(null);
                  const res = await fetch(`/api/i/${token}/schedule`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ auto: !s.autoRecheck }) }).catch(() => null);
                  const data = await res?.json().catch(() => ({}));
                  if (!res?.ok) setMsg(data?.error ?? "Could not change the schedule. Please try again.");
                  setBusy(false);
                  onRecheck();
                }}
              >
                {s.autoRecheck ? "Turn off" : "Turn on"}
              </button>
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canRecheck || busy}
            onClick={async () => {
              if (!confirm("Start a re-check run now? This uses one of your re-checks.")) return;
              setBusy(true);
              const res = await fetch(`/api/i/${token}/recheck`, { method: "POST" });
              const data = await res.json().catch(() => ({}));
              setMsg(res.ok ? "Re-check started." : data.error ?? "Could not start a re-check.");
              setBusy(false);
              onRecheck();
            }}
          >
            Start re-check now
          </Button>
        </div>
      )}
      {s.checkout.open && s.status !== "full_running" && (
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            {s.rechecksLeft > 0 ? "Need more?" : "No re-checks left."} Buy an extra re-check for <strong className="text-fg">${RECHECK_ADDON.priceUsd}</strong>: same questions, fresh answers, and a before/after comparison.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <MethodPicker methods={s.checkout.methods} value={addonMethod} onChange={setAddonMethod} />
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setMsg(null);
                try {
                  await startCheckout(token, { package: "recheck", method: addonMethod });
                } catch (e) {
                  setMsg(e instanceof Error ? e.message : "Could not start checkout.");
                  setBusy(false);
                }
              }}
            >
              Buy re-check
            </Button>
          </div>
        </div>
      )}
      {msg && <p className="mt-3 text-sm text-muted" role="status">{msg}</p>}
    </Card>
  );
}
