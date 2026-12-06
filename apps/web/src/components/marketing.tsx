import Link from "next/link";
import { ENGAGEMENT, EXAMPLE_QUESTIONS, PILLARS, SEGMENTS, SERVICES, type Service } from "@/lib/services";
import { Arrow, Sticker, btnClass, cx } from "./ui";
import { Bars, ChatBubble, Magnifier, Medal } from "./art";
import { freeCheckOpen } from "@/lib/free-check";

const PILLAR_ART = [Magnifier, ChatBubble, Medal, Bars];

/** What we do: the four capabilities, each with its clay illustration. */
export function Pillars() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {PILLARS.map((p, i) => {
        const Art = PILLAR_ART[i % PILLAR_ART.length];
        return (
          <div key={p.t} className="flex flex-col rounded-[var(--radius-card)] bg-surface p-7 shadow-[var(--shadow-soft)] ring-1 ring-line">
            <div className="flex items-start justify-between">
              <Art id={`pillar-${i}`} className="size-[76px]" />
              <span className="font-mono text-[11px] text-subtle">{p.n}</span>
            </div>
            <h3 className="mt-8 font-display text-[1.4rem] font-medium leading-[1.05] tracking-[-0.005em]">{p.t}</h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{p.d}</p>
          </div>
        );
      })}
    </div>
  );
}

const STEP_TONES = ["bg-white text-fg ring-1 ring-line-strong", "bg-white text-fg ring-1 ring-line-strong", "bg-white text-fg ring-1 ring-line-strong", "bg-white text-fg ring-1 ring-line-strong", "bg-ink text-white"];

/** The five-step engagement, told with a fictional client. */
export function EngagementSteps() {
  return (
    <div>
      <p className="mb-8 inline-flex rounded-full bg-surface-3 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-muted">Illustrative client · “ABC CRM”, a software company</p>
      <ol>
        {ENGAGEMENT.map((s, i) => (
          <li key={s.t} className="relative grid grid-cols-[3rem_1fr] gap-5 pb-9 last:pb-0">
            {i < ENGAGEMENT.length - 1 && <span className="absolute bottom-0 left-6 top-12 border-l-2 border-dashed border-line-strong" aria-hidden />}
            <span className={cx("relative grid size-12 place-items-center rounded-full font-display text-[17px] font-medium", STEP_TONES[i % STEP_TONES.length])}>{i + 1}</span>
            <div className="pt-2">
              <h3 className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.005em] sm:text-[1.55rem]">{s.t}</h3>
              <p className={cx("mt-2 max-w-xl text-[15px] leading-relaxed", s.quote ? "font-medium text-fg" : "text-muted")}>{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 rounded-[16px] border border-line bg-white p-6 text-[15px] leading-relaxed text-fg shadow-[var(--shadow-soft)]">
        <p className="font-display text-[17px] font-medium tracking-[-0.005em]">What we can and can’t promise</p>
        <p className="mt-1.5">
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
      <Link href={open ? "/investigate" : "/services?service=audit#enquire"} className={btnClass({ variant: "brand", size: "lg", className: "w-full" })}>
        {open ? "Start with a free check" : "Request an audit"} <Arrow />
      </Link>
      <Link href="/pricing" className={btnClass({ variant: "inverse", size: "lg", className: "w-full" })}>
        See audit packages
      </Link>
    </div>
  ) : (
    <Link href={`/services?service=${s.id}#enquire`} className={btnClass({ variant: "secondary", size: "lg", className: "mt-8 w-full" })}>
      {s.price === "Custom" ? "Talk to us" : "Request a proposal"}
    </Link>
  );
}

const SERVICE_DOTS = ["bg-sun", "bg-bubble", "bg-sky", "bg-mint"];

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
            className={cx(
              "relative flex scroll-mt-28 flex-col rounded-[var(--radius-card)] p-7",
              dark ? "space dark-panel text-white shadow-[var(--shadow-float)]" : "bg-surface shadow-[var(--shadow-soft)] ring-1 ring-line",
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cx("inline-flex items-center gap-2 font-mono text-[11px]", dark ? "text-white/65" : "text-subtle")}>
                <span className={cx("size-2.5 rounded-full", SERVICE_DOTS[i % SERVICE_DOTS.length])} aria-hidden />
                {s.n}
              </span>
              {dark && <Sticker>Start here</Sticker>}
            </div>
            <h3 className="mt-7 font-display text-[1.4rem] font-medium leading-[1.05] tracking-[-0.005em] xl:min-h-[2.95rem]">{s.name}</h3>
            <p className={cx("mt-2 text-sm xl:min-h-10", dark ? "text-white/70" : "text-subtle")}>{s.bestFor}</p>
            <p className="mt-7 whitespace-nowrap font-display text-[2rem] font-medium leading-none tracking-[-0.01em]">{s.price}</p>
            <p className={cx("mt-2 text-xs", dark ? "text-white/65" : "text-subtle")}>{s.priceNote}</p>
            <p className={cx("mt-5 text-sm leading-relaxed", dark ? "text-white/80" : "text-muted")}>{s.summary}</p>
            {detailed && (
              <ul className={cx("mt-6 space-y-2.5 border-t pt-6 text-sm", dark ? "border-white/15 text-white/85" : "border-line text-muted")}>
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <svg viewBox="0 0 12 12" className={cx("mt-1 size-3 flex-none", dark ? "text-sand" : "text-accent")} aria-hidden>
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
  ["Where it works", "Ranked links in conventional search results", "AI answers (we measure Google Gemini today)"],
  ["What it measures", "Rankings, clicks, impressions", "Mentions, recommendations, sources named, competitor share"],
  ["What it changes", "Keywords, pages, backlinks", "How AI understands, describes and trusts your brand"],
  ["How you see results", "Search Console and analytics", "The same buyer questions, re-asked and compared"],
];

/** Not another SEO agency. */
export function SeoComparison() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
      <div className="grid grid-cols-[1fr_1fr] text-[14.5px] sm:grid-cols-[0.8fr_1fr_1fr]">
        <div className="hidden px-5 py-4 sm:block" />
        <div className="px-5 py-4 font-display font-medium text-subtle">Traditional SEO agency</div>
        <div className="bg-ink px-5 py-4 font-display text-white">Fifty Worlds</div>
        {SEO_ROWS.map(([label, a, b]) => (
          <div key={label} className="contents">
            <div className="col-span-2 border-t border-line px-5 pt-4 font-mono text-[11px] tracking-[0.1em] text-subtle sm:col-span-1 sm:py-4">{label}</div>
            <div className="border-line px-5 py-3 text-muted sm:border-t sm:py-4">{a}</div>
            <div className="border-line bg-surface-2 px-5 py-3 font-medium text-fg sm:border-t sm:py-4">{b}</div>
          </div>
        ))}
      </div>
      <p className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">SEO can be one of our capabilities. The larger job is helping your brand compete for attention and trust as the way people discover businesses changes.</p>
    </div>
  );
}

const SEGMENT_DOTS = ["bg-sun-deep", "bg-bubble-deep", "bg-sky", "bg-mint", "bg-tangerine", "bg-fg"];

export function Segments() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {SEGMENTS.map((s, i) => (
        <div key={s.t} className="rounded-[16px] bg-surface p-6 ring-1 ring-line">
          <p className="flex items-center gap-2.5 font-display text-[17px] font-medium tracking-[-0.005em]">
            <span className={cx("size-2.5 flex-none rounded-full", SEGMENT_DOTS[i % SEGMENT_DOTS.length])} aria-hidden />
            {s.t}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
        </div>
      ))}
    </div>
  );
}

/** "Now people ask AI": the example buyer questions as a chat. */
export function AskAiBubbles() {
  return (
    <div className="relative rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-7" aria-label="Examples of questions people now ask AI">
      <ChatBubble id="ask-bubble" className="pointer-events-none absolute -right-2 -top-8 w-16 rotate-[10deg] sm:-right-6 sm:-top-11 sm:w-[88px]" />
      <p className="inline-flex rounded-full bg-pill px-3 py-1 font-mono text-[11px] tracking-[0.1em] text-muted">Now people ask AI</p>
      <ul className="mt-5 space-y-2.5">
        {EXAMPLE_QUESTIONS.map((q, i) => (
          <li key={q} className={cx("flex", i % 2 ? "justify-end" : "justify-start")}>
            <span className={cx("max-w-[85%] rounded-[14px] px-4 py-3 text-[15px] leading-snug", i % 2 ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-pill text-fg")}>“{q}”</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-2.5 border-t border-line pt-4 font-display text-[15px] font-medium tracking-[-0.005em] text-fg">
        <span className="size-2.5 rounded-full bg-sun-deep" aria-hidden />
        AI answers with a shortlist. Are you on it?
      </p>
    </div>
  );
}
