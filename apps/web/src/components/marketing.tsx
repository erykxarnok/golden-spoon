import Link from "next/link";
import { ENGAGEMENT, EXAMPLE_QUESTIONS, PILLARS, SEGMENTS, SERVICES, type Service } from "@/lib/services";
import { btnClass, cx } from "./ui";
import { freeCheckOpen } from "@/lib/free-check";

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

/** What we do: the four capabilities, as one hairline grid. */
export function Pillars() {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {PILLARS.map((p, i) => (
        <div key={p.t} className="flex flex-col bg-surface p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-surface-2 text-fg">
              <PillarIcon i={i} />
            </span>
            <span className="font-mono text-[11px] text-subtle">{p.n}</span>
          </div>
          <h3 className="mt-8 text-[17px] font-medium tracking-tight">{p.t}</h3>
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
      <p className="mb-7 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">Illustrative client · “ABC CRM”, a software company</p>
      <ol>
        {ENGAGEMENT.map((s, i) => (
          <li key={s.t} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-8 last:pb-0">
            {i < ENGAGEMENT.length - 1 && <span className="absolute bottom-0 left-[1.25rem] top-10 w-px bg-line-strong" aria-hidden />}
            <span className={cx("relative grid size-10 place-items-center rounded-full font-mono text-[11px]", i === ENGAGEMENT.length - 1 ? "bg-fg text-white" : "border border-line-strong bg-surface text-fg")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="pt-1.5">
              <h3 className="text-lg font-medium tracking-tight sm:text-xl">{s.t}</h3>
              <p className={cx("mt-1.5 max-w-xl text-[15px] leading-relaxed", s.quote ? "text-fg" : "text-muted")}>{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 rounded-2xl border border-line bg-surface p-5 text-sm leading-relaxed text-muted">
        <p className="font-medium text-fg">What we can and can’t promise</p>
        <p className="mt-1">
          We cannot guarantee that an AI platform will recommend you. We can improve the signals and information that help it understand and discover your business, and show you, with the same questions, what changed.
        </p>
      </div>
    </div>
  );
}

function ServiceCta({ s }: { s: Service }) {
  const open = freeCheckOpen();
  return s.selfServe ? (
    <div className="mt-8 flex flex-col gap-2">
      <Link href={open ? "/investigate" : "/services?service=audit#enquire"} className={btnClass({ variant: "brand", className: "w-full" })}>
        {open ? "Start with a free check" : "Request an audit"}
      </Link>
      <Link href="/pricing" className={btnClass({ variant: "inverse", className: "w-full" })}>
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
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {SERVICES.map((s) => {
        const dark = s.selfServe;
        return (
          <div
            key={s.id}
            id={`service-${s.id}`}
            className={cx("flex scroll-mt-24 flex-col rounded-2xl p-6 sm:p-7", dark ? "space dark-panel text-white shadow-[var(--shadow-float)]" : "border border-line bg-surface")}
          >
            <div className="flex items-center justify-between">
              <span className={cx("font-mono text-[11px]", dark ? "text-white/50" : "text-subtle")}>{s.n}</span>
              {dark && <span className="rounded-full border border-brand/40 px-2.5 py-0.5 text-[11px] font-medium text-brand">Start here</span>}
            </div>
            <h3 className="mt-6 text-lg font-medium leading-snug tracking-tight xl:min-h-[3.1rem]">{s.name}</h3>
            <p className={cx("mt-1 text-sm xl:min-h-10", dark ? "text-white/55" : "text-subtle")}>{s.bestFor}</p>
            <p className="mt-6 whitespace-nowrap text-[1.6rem] font-medium leading-none tracking-tight tabular-nums">{s.price}</p>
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
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="grid grid-cols-[1fr_1fr] text-sm sm:grid-cols-[0.8fr_1fr_1fr]">
        <div className="hidden border-b border-line px-5 py-4 sm:block" />
        <div className="border-b border-line px-5 py-4 font-medium text-subtle">Traditional SEO agency</div>
        <div className="border-b border-line bg-surface-2 px-5 py-4 font-medium text-fg">Fifty Worlds</div>
        {SEO_ROWS.map(([label, a, b]) => (
          <div key={label} className="contents">
            <div className="col-span-2 border-t border-line px-5 pt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-subtle sm:col-span-1 sm:py-4">{label}</div>
            <div className="border-line px-5 py-3 text-muted sm:border-t sm:py-4">{a}</div>
            <div className="border-line bg-surface-2 px-5 py-3 text-fg sm:border-t sm:py-4">{b}</div>
          </div>
        ))}
      </div>
      <p className="border-t border-line px-5 py-4 text-sm text-muted">SEO can be one of our capabilities. The larger job is helping your brand compete for attention and trust as the way people discover businesses changes.</p>
    </div>
  );
}

export function Segments() {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      {SEGMENTS.map((s) => (
        <div key={s.t} className="bg-surface p-5 sm:p-6">
          <p className="font-medium tracking-tight">{s.t}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
        </div>
      ))}
    </div>
  );
}

/** "Now people ask AI": the example buyer questions as a chat. */
export function AskAiBubbles() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-float)] sm:p-7" aria-label="Examples of questions people now ask AI">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">Now people ask AI</p>
      <ul className="mt-5 space-y-2.5">
        {EXAMPLE_QUESTIONS.map((q, i) => (
          <li key={q} className={cx("flex", i % 2 ? "justify-end" : "justify-start")}>
            <span className={cx("max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-snug", i % 2 ? "rounded-br-md bg-fg text-white" : "rounded-bl-md bg-surface-2 text-fg")}>“{q}”</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-sm text-muted">
        <span className="size-1.5 rounded-full bg-accent-fill" aria-hidden />
        AI answers with a shortlist. Are you on it?
      </p>
    </div>
  );
}
