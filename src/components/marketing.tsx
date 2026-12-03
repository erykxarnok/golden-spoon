import Link from "next/link";
import { ENGAGEMENT, EXAMPLE_QUESTIONS, PILLARS, SEGMENTS, SERVICES, type Service } from "@/lib/services";
import { btnClass, cx } from "./ui";

const PILLAR_ICONS = [
  // analysis (radar), intelligence (brain/node), authority (shield), growth (chart)
  "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l6-6",
  "M7 8a3 3 0 1 1 6 0M12 8a3 3 0 1 1 5 2M5 13a3 3 0 0 1 3-3h1M19 13a3 3 0 0 0-3-3M8 16h8M12 12v8",
  "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4",
  "M4 19h16M6 16l4-5 3 3 5-7M15 7h3v3",
];

export function PillarIcon({ i, className }: { i: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("size-5", className)} aria-hidden>
      <path d={PILLAR_ICONS[i % PILLAR_ICONS.length]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** What we do: the four capabilities. */
export function Pillars() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {PILLARS.map((p, i) => (
        <div key={p.t} data-reveal={String(i * 70)} className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-2xl bg-ink text-brand transition-colors group-hover:bg-brand group-hover:text-brand-ink">
              <PillarIcon i={i} />
            </span>
            <span className="font-mono text-xs text-subtle">{p.n}</span>
          </div>
          <h3 className="mt-8 text-lg font-medium tracking-tight">{p.t}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{p.d}</p>
        </div>
      ))}
    </div>
  );
}

/** The five-step engagement, told with a fictional client. */
export function EngagementSteps() {
  return (
    <div>
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
        Illustrative client · “ABC CRM”, a software company
      </p>
      <ol className="relative space-y-0">
        {ENGAGEMENT.map((s, i) => (
          <li key={s.t} data-reveal={String(i * 70)} className="relative grid grid-cols-[2.75rem_1fr] gap-4 pb-9 last:pb-0">
            {i < ENGAGEMENT.length - 1 && <span className="absolute left-[1.35rem] top-11 bottom-0 w-px bg-gradient-to-b from-violet/50 to-line" aria-hidden />}
            <span className={cx("relative grid size-11 place-items-center rounded-full font-mono text-xs", i === ENGAGEMENT.length - 1 ? "bg-brand text-brand-ink shadow-[var(--shadow-glow)]" : "border border-line-strong bg-surface text-fg")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="pt-2">
              <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{s.t}</h3>
              <p className={cx("mt-1.5 max-w-xl text-[15px] leading-relaxed", s.quote ? "serif-accent text-lg text-violet" : "text-muted")}>{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 rounded-2xl border border-warn/30 bg-warn/[0.05] p-5 text-sm leading-relaxed text-muted">
        <p className="font-medium text-fg">What we can and can’t promise</p>
        <p className="mt-1">
          We cannot guarantee that an AI platform will recommend you. We can improve the signals and information that help it understand and discover your business, and show you, with the same questions, what changed.
        </p>
      </div>
    </div>
  );
}

function ServiceCta({ s }: { s: Service }) {
  return s.selfServe ? (
    <div className="mt-8 flex flex-col gap-2">
      <Link href="/investigate" className={btnClass({ variant: "brand", className: "w-full" })}>
        Start with a free check
      </Link>
      <Link href="/pricing" className={btnClass({ variant: "ghost", size: "sm", className: "w-full text-white/70 hover:bg-white/10 hover:text-white" })}>
        See audit packages
      </Link>
    </div>
  ) : (
    <Link href={`/services?service=${s.id}#enquire`} className={btnClass({ variant: "secondary", className: "mt-8 w-full" })}>
      {s.price === "Custom" ? "Talk to us" : "Request a proposal"}
    </Link>
  );
}

/** The service ladder. `detailed` shows every inclusion (services page). */
export function ServiceCards({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {SERVICES.map((s, i) => {
        const dark = s.selfServe;
        return (
          <div
            key={s.id}
            id={`service-${s.id}`}
            data-reveal={String(i * 70)}
            className={cx(
              "flex scroll-mt-28 flex-col rounded-[26px] p-6 sm:p-7",
              dark ? "space text-white shadow-[var(--shadow-float)]" : "ring-aurora border border-transparent bg-surface shadow-[var(--shadow-soft)]",
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cx("font-mono text-xs", dark ? "text-white/50" : "text-subtle")}>{s.n}</span>
              {dark && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-medium text-brand-ink">Start here</span>}
            </div>
            <h3 className="mt-6 text-xl font-medium leading-snug tracking-tight">{s.name}</h3>
            <p className={cx("mt-1 text-sm", dark ? "text-white/55" : "text-subtle")}>{s.bestFor}</p>
            <p className={cx("mt-6 whitespace-nowrap text-[1.7rem] font-medium leading-none tracking-tight tabular-nums", dark && "text-aurora")}>{s.price}</p>
            <p className={cx("mt-1.5 text-xs", dark ? "text-white/50" : "text-subtle")}>{s.priceNote}</p>
            <p className={cx("mt-5 text-sm leading-relaxed", dark ? "text-white/70" : "text-muted")}>{s.summary}</p>
            {detailed && (
              <ul className={cx("mt-6 space-y-2.5 border-t pt-6 text-sm", dark ? "border-white/10 text-white/80" : "border-line text-muted")}>
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <svg viewBox="0 0 12 12" className={cx("mt-1 size-3 flex-none", dark ? "text-brand" : "text-accent")} aria-hidden>
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {x}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto">
              <ServiceCta s={s} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

const SEO_ROWS: [string, string, string][] = [
  ["Where it works", "Ranked links in conventional search results", "Answers from ChatGPT, Claude, Gemini, Perplexity"],
  ["What it measures", "Rankings, clicks, impressions", "Mentions, recommendations, citations, competitor share"],
  ["What it changes", "Keywords, pages, backlinks", "How AI understands, describes and trusts your brand"],
  ["How you see results", "Search Console and analytics", "The same buyer questions, re-asked and compared"],
];

/** Not another SEO agency. */
export function SeoComparison() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)]">
      <div className="grid grid-cols-[1fr_1fr] text-sm sm:grid-cols-[0.8fr_1fr_1fr]">
        <div className="hidden border-b border-line bg-surface-2 px-5 py-4 sm:block" />
        <div className="border-b border-line bg-surface-2 px-5 py-4 font-medium text-muted">Traditional SEO agency</div>
        <div className="space border-b border-white/10 px-5 py-4 font-medium text-white">
          Fifty <span className="serif-accent text-brand">Worlds</span>
        </div>
        {SEO_ROWS.map(([label, a, b]) => (
          <div key={label} className="contents">
            <div className="col-span-2 border-t border-line px-5 pt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle sm:col-span-1 sm:py-4">{label}</div>
            <div className="border-line px-5 py-3 text-muted sm:border-t sm:py-4">{a}</div>
            <div className="border-line bg-brand/[0.06] px-5 py-3 font-medium text-fg sm:border-t sm:py-4">{b}</div>
          </div>
        ))}
      </div>
      <p className="border-t border-line px-5 py-4 text-sm text-muted">SEO can be one of our capabilities. The larger job is helping your brand compete for attention and trust as the way people discover businesses changes.</p>
    </div>
  );
}

export function Segments() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SEGMENTS.map((s, i) => (
        <div key={s.t} data-reveal={String((i % 3) * 70)} className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-medium tracking-tight">{s.t}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
        </div>
      ))}
    </div>
  );
}

/** "Now people ask AI": the example buyer questions as chat bubbles. */
export function AskAiBubbles() {
  return (
    <div className="space relative overflow-hidden rounded-[var(--radius-card)] p-5 text-white sm:p-7" aria-label="Examples of questions people now ask AI">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Now people ask AI</p>
      <ul className="mt-5 space-y-3">
        {EXAMPLE_QUESTIONS.map((q, i) => (
          <li key={q} data-reveal={String(i * 90)} className={cx("flex", i % 2 ? "justify-end" : "justify-start")}>
            <span className={cx("max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px]", i % 2 ? "rounded-br-md bg-brand text-brand-ink" : "rounded-bl-md border border-white/10 bg-white/[0.07] text-white/90")}>“{q}”</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-2 text-sm text-white/60">
        <span className="size-1.5 animate-pulse-dot rounded-full bg-violet-soft" aria-hidden />
        AI answers with a shortlist. Are you on it?
      </p>
    </div>
  );
}
