// Illustrative product graphics for the marketing pages. Fictional companies and numbers, always labelled
// "Illustrative" in the graphic itself and never presented as research results.
import { LogoMark } from "./site";

/** Four of the buyer questions, as Gemini answered them. "You" is the visitor's business. */
const ANSWERS: { q: string; named: string[]; you: number | null }[] = [
  { q: "Best BI tool for a growing startup?", named: ["Northwind", "Contoso", "Fabrikam"], you: null },
  { q: "Alternatives to Northwind Analytics?", named: ["Contoso", "Fabrikam", "You"], you: 3 },
  { q: "Most affordable BI software?", named: ["Fabrikam", "Northwind"], you: null },
  { q: "BI tool with the best support?", named: ["Northwind", "Contoso"], you: null },
];

/** How often each business was named across the sample: 15 questions, one Gemini answer each. */
const TOTAL = 15;
const NAMED = [
  { name: "Northwind", n: 11 },
  { name: "Contoso", n: 8 },
  { name: "Fabrikam", n: 6 },
  { name: "You", n: 2 },
];

const SOURCES = [
  ["g2.com", 7],
  ["reddit.com", 4],
  ["bestbi.example", 3],
] as const;

function IllustrativeTag() {
  return <span className="inline-flex h-6 -rotate-2 items-center rounded-full bg-sun px-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink">Illustrative</span>;
}

function Status({ rank }: { rank: number | null }) {
  return rank ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-accent">
      <span className="size-2 rounded-full bg-accent-fill" aria-hidden />
      Named #{rank}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-subtle">
      <span className="size-2 rounded-full bg-danger/80" aria-hidden />
      Not named
    </span>
  );
}

/** What a report shows, in one panel. */
export function ReportPreview() {
  return (
    <figure className="relative">
      <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-float)] ring-1 ring-ink/[0.06]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <p className="flex items-center gap-2 font-display text-[14px] font-bold tracking-[-0.01em] text-fg">
            <LogoMark className="size-5" />
            AI visibility report
          </p>
          <IllustrativeTag />
        </div>

        <div className="px-5 pb-2 pt-4">
          <p className="flex items-center justify-between gap-2 text-[12px] text-subtle">
            <span>Buyer questions, asked to Gemini</span>
            <span className="font-mono text-[10px]">Gemini API</span>
          </p>
          <ul className="mt-2 divide-y divide-line">
            {ANSWERS.map((a) => (
              // The question and whether you were named on one line, the businesses named below it.
              <li key={a.q} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 py-2.5 text-[13px]">
                <span className="truncate font-medium text-fg">“{a.q}”</span>
                <span className="col-span-2 row-start-2 truncate text-muted">
                  {a.named.map((n, i) => (
                    <span key={n}>
                      {i > 0 && <span className="text-line-strong"> · </span>}
                      <span className={n === "You" ? "font-semibold text-sky-deep" : undefined}>{n}</span>
                    </span>
                  ))}
                </span>
                <span className="col-start-2 row-start-1">
                  <Status rank={a.you} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-5 border-t border-line bg-surface-2 px-5 py-4 sm:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="text-[12px] text-subtle">Named in {TOTAL} answers</p>
            <ul className="mt-2.5 space-y-2">
              {NAMED.map((b) => (
                <li key={b.name} className="grid grid-cols-[4.75rem_1fr_1.25rem] items-center gap-2 text-[12px]">
                  <span className={b.name === "You" ? "font-semibold text-sky-deep" : "text-muted"}>{b.name}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-surface-3">
                    <span className={`animate-bar block h-full rounded-full ${b.name === "You" ? "bg-sky-deep" : "bg-ink/80"}`} style={{ width: `${(b.n / TOTAL) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums text-fg">{b.n}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[12px] text-subtle">Sites Gemini named</p>
            <ul className="mt-2.5 space-y-2 font-mono text-[12px]">
              {SOURCES.map(([d, n]) => (
                <li key={d} className="flex justify-between gap-3">
                  <span className="truncate text-fg">{d}</span>
                  <span className="text-subtle">{n}×</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 inline-flex rounded-full bg-surface px-3 py-1 text-[12px] text-fg shadow-[var(--shadow-soft)]">Illustrative example with fictional companies, not research results.</figcaption>
    </figure>
  );
}

/** Example AI answer with the businesses it names highlighted. */
export function AnswerMock() {
  return (
    <div className="rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-float)] ring-1 ring-ink/[0.06] sm:p-6">
      <div className="flex items-center justify-between gap-2 text-[12px] text-subtle">
        <span className="inline-flex items-center gap-2">
          <span className="rounded-full bg-pill px-2.5 py-0.5 font-display font-bold text-fg">Gemini</span>
          Gemini API
        </span>
        <IllustrativeTag />
      </div>
      <p className="mt-4 font-display text-[17px] font-bold leading-snug tracking-[-0.02em]">“What is the best BI tool for a growing startup?”</p>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">
        Popular choices include <mark className="marker text-fg">Northwind Analytics</mark>, which is easy to set up, and <mark className="marker text-fg">Contoso Metrics</mark>, although some teams find it expensive. For
        lightweight dashboards, <mark className="marker text-fg">Fabrikam BI</mark> is often recommended. Comparison sites such as g2.com and discussions on reddit.com are useful for checking reviews.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {SOURCES.slice(0, 2).map(([d]) => (
          <span key={d} className="rounded-full bg-pill px-2.5 py-1 font-mono text-[11px] text-muted">
            {d}
          </span>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4 text-[12px]">
        <div>
          <dt className="text-subtle">Businesses named</dt>
          <dd className="mt-0.5 font-display text-[15px] font-extrabold text-fg">3</dd>
        </div>
        <div>
          <dt className="text-subtle">Sites named</dt>
          <dd className="mt-0.5 font-display text-[15px] font-extrabold text-fg">2</dd>
        </div>
        <div>
          <dt className="text-subtle">Your brand</dt>
          <dd className="mt-0.5 font-display text-[15px] font-extrabold text-danger">Not named</dd>
        </div>
      </dl>
    </div>
  );
}
