import Link from "next/link";
import { ENGAGEMENT, EXAMPLE_QUESTIONS, PILLARS, SEGMENTS, SERVICES, type Service } from "@/lib/services";
import { Arrow, Cell, Sticker, btnClass, cx } from "./ui";
import { ChecklistMock, DescribeMock, QuestionMock, RecheckMock } from "./mini-mocks";
import { freeCheckOpen } from "@/lib/free-check";

const PILLAR_VIEWS = [QuestionMock, DescribeMock, ChecklistMock, RecheckMock];

/** What we do: the four capabilities, each as a grey cell with a small product view. */
export function Pillars() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-10 sm:grid-cols-2">
      {PILLARS.map((p, i) => {
        const View = PILLAR_VIEWS[i % PILLAR_VIEWS.length];
        return (
          <Cell key={p.t} title={p.t} text={p.d}>
            <View />
          </Cell>
        );
      })}
    </div>
  );
}

const STEP_TONES = ["bg-white text-fg ring-1 ring-line", "bg-white text-fg ring-1 ring-line", "bg-white text-fg ring-1 ring-line", "bg-white text-fg ring-1 ring-line", "bg-ink text-white"];

/** The five-step engagement, told with a fictional client. */
export function EngagementSteps() {
  return (
    <div>
      <p className="mb-8 inline-flex rounded-[7px] bg-surface px-2.5 py-1 text-[12px] text-muted ring-1 ring-line">Illustrative client · “ABC CRM”, a software company</p>
      <ol>
        {ENGAGEMENT.map((s, i) => (
          <li key={s.t} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-8 last:pb-0">
            {i < ENGAGEMENT.length - 1 && <span className="absolute bottom-0 left-[1.2rem] top-10 border-l border-line-strong" aria-hidden />}
            <span className={cx("relative grid size-10 place-items-center rounded-[10px] font-display text-[15px]", STEP_TONES[i % STEP_TONES.length])}>{i + 1}</span>
            <div className="pt-1.5">
              <h3 className="font-display text-[1.2rem] leading-tight tracking-[-0.005em] sm:text-[1.35rem]">{s.t}</h3>
              <p className={cx("mt-2 max-w-xl text-[15px] leading-relaxed", s.quote ? "font-medium text-fg" : "text-muted")}>{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 rounded-[16px] bg-white p-6 text-[15px] leading-relaxed text-fg ring-1 ring-line">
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
      <Link href={open ? "/investigate" : "/services?service=audit#enquire"} className={btnClass({ size: "lg", className: "w-full" })}>
        {open ? "Start with a free check" : "Request an audit"} <Arrow />
      </Link>
      <Link href="/pricing" className={btnClass({ variant: "outline", size: "lg", className: "w-full" })}>
        See audit packages
      </Link>
    </div>
  ) : (
    <Link href={`/services?service=${s.id}#enquire`} className={btnClass({ variant: "secondary", size: "lg", className: "mt-8 w-full" })}>
      {s.price === "Custom" ? "Talk to us" : "Request a proposal"}
    </Link>
  );
}

/** The service ladder. `detailed` shows every inclusion (services page). */
export function ServiceCards({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {SERVICES.map((s) => {
        const featured = s.selfServe;
        return (
          <div
            key={s.id}
            id={`service-${s.id}`}
            className={cx("relative flex scroll-mt-28 flex-col rounded-[var(--radius-card)] bg-surface p-7", featured ? "shadow-[var(--shadow-float)] ring-2 ring-ink" : "ring-1 ring-line")}
          >
            <div className="flex h-6 items-center justify-between">
              <span className="font-mono text-[11px] text-subtle">{s.n}</span>
              {featured && <Sticker>Start here</Sticker>}
            </div>
            <h3 className="mt-6 font-display text-[1.4rem] leading-[1.05] tracking-[-0.005em] xl:min-h-[2.95rem]">{s.name}</h3>
            <p className="mt-2 text-sm text-subtle xl:min-h-10">{s.bestFor}</p>
            <p className="mt-7 whitespace-nowrap font-display text-[2rem] leading-none tracking-[-0.01em]">{s.price}</p>
            <p className="mt-2 text-xs text-subtle">{s.priceNote}</p>
            <p className="mt-5 text-sm leading-relaxed text-muted">{s.summary}</p>
            {detailed && (
              <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-sm text-muted">
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <svg viewBox="0 0 12 12" className="mt-1 size-3 flex-none text-fg" aria-hidden>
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
        <div className="px-5 py-4 font-display text-subtle">Traditional SEO agency</div>
        <div className="bg-surface-2 px-5 py-4 font-display text-fg">Fifty Worlds</div>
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

export function Segments() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SEGMENTS.map((s) => (
        <div key={s.t} className="rounded-[16px] bg-surface-2 p-6">
          <p className="font-display text-[16.5px] tracking-normal">{s.t}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
        </div>
      ))}
    </div>
  );
}

/** "Now people ask AI": the example buyer questions as a chat. */
export function AskAiBubbles() {
  return (
    <div className="relative w-full rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-6" aria-label="Examples of questions people now ask AI">
      <p className="inline-flex rounded-full bg-pill px-3 py-1 font-mono text-[11px] tracking-[0.1em] text-muted">Now people ask AI</p>
      <ul className="mt-5 space-y-2.5">
        {EXAMPLE_QUESTIONS.map((q, i) => (
          <li key={q} className={cx("flex", i % 2 ? "justify-end" : "justify-start")}>
            <span className={cx("max-w-[85%] rounded-[14px] px-4 py-3 text-[15px] leading-snug", i % 2 ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-pill text-fg")}>“{q}”</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 border-t border-line pt-4 font-display text-[15px] tracking-normal text-fg">
        AI answers with a shortlist. Are you on it?
      </p>
    </div>
  );
}
