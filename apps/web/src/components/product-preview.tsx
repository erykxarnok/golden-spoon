// Illustrative product graphics for the marketing pages. Fictional companies and numbers, always labelled
// "Illustrative" in the graphic itself and never presented as research results.
import { LogoMark } from "./site";

/** One buyer question as each platform answered it. "You" is the visitor's business. */
const ANSWERS: { platform: string; named: string[]; you: number | null }[] = [
  { platform: "ChatGPT", named: ["Northwind", "Contoso", "Fabrikam"], you: null },
  { platform: "Claude", named: ["Contoso", "Northwind"], you: null },
  { platform: "Gemini", named: ["Northwind", "Fabrikam", "You"], you: 3 },
  { platform: "Perplexity", named: ["Northwind", "Fabrikam"], you: null },
];

/** How often each business was named across the sample: 6 questions × 4 platforms = 24 answers. */
const NAMED = [
  { name: "Northwind", n: 11 },
  { name: "Contoso", n: 8 },
  { name: "Fabrikam", n: 5 },
  { name: "You", n: 2 },
];

const SOURCES = [
  ["g2.com", 9],
  ["reddit.com", 6],
  ["bestbi.example", 4],
] as const;

function Status({ rank }: { rank: number | null }) {
  return rank ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-accent">
      <span className="size-1.5 rounded-full bg-accent-fill" aria-hidden />
      Named #{rank}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-subtle">
      <span className="size-1.5 rounded-full bg-danger/80" aria-hidden />
      Not named
    </span>
  );
}

/** The home hero's product shot: what a report shows, in one panel. */
export function ReportPreview() {
  return (
    <figure className="relative">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-float)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <p className="flex items-center gap-2 text-[13px] font-medium text-fg">
            <LogoMark className="size-5" />
            AI visibility report
          </p>
          <span className="rounded-full border border-line-strong px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">Illustrative</span>
        </div>

        <div className="px-4 pb-2 pt-4 sm:px-5">
          <p className="text-[12px] text-subtle">Buyer question, asked on four AI platforms</p>
          <p className="mt-1 text-[15px] font-medium leading-snug tracking-tight text-fg">“What’s the best BI tool for a growing startup?”</p>
          <ul className="mt-3 divide-y divide-line">
            {ANSWERS.map((a) => (
              // Phones: platform and status on one line, the names below. Wider screens: one row.
              <li key={a.platform} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 py-2.5 text-[13px] sm:grid-cols-[5.5rem_1fr_auto]">
                <span className="font-medium text-fg">{a.platform}</span>
                <span className="col-span-2 row-start-2 truncate text-muted sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  {a.named.map((n, i) => (
                    <span key={n}>
                      {i > 0 && <span className="text-line-strong"> · </span>}
                      <span className={n === "You" ? "font-medium text-accent" : undefined}>{n}</span>
                    </span>
                  ))}
                </span>
                <span className="col-start-2 row-start-1 sm:col-start-3">
                  <Status rank={a.you} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-5 border-t border-line bg-surface-2/70 px-4 py-4 sm:grid-cols-[1.35fr_1fr] sm:px-5">
          <div>
            <p className="text-[12px] text-subtle">Named in 24 answers</p>
            <ul className="mt-2.5 space-y-2">
              {NAMED.map((b) => (
                <li key={b.name} className="grid grid-cols-[4.75rem_1fr_1.25rem] items-center gap-2 text-[12px]">
                  <span className={b.name === "You" ? "font-medium text-accent" : "text-muted"}>{b.name}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <span className={`animate-bar block h-full rounded-full ${b.name === "You" ? "bg-accent-fill" : "bg-fg/75"}`} style={{ width: `${(b.n / 24) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums text-fg">{b.n}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[12px] text-subtle">Most-cited sources</p>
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
      <figcaption className="mt-3 text-[12px] text-subtle">Illustrative example with fictional companies, not research results.</figcaption>
    </figure>
  );
}

/** Example AI answer with the businesses it names highlighted. */
export function AnswerMock() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-float)] sm:p-6">
      <div className="flex items-center justify-between gap-2 text-[12px] text-subtle">
        <span className="inline-flex items-center gap-2">
          <span className="rounded-full border border-line px-2 py-0.5 font-medium text-fg">Perplexity</span>
          sonar
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider">Illustrative</span>
      </div>
      <p className="mt-4 text-[15px] font-medium tracking-tight">“What is the best BI tool for a growing startup?”</p>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">
        Popular choices include <mark className="rounded bg-accent/[0.1] px-1 text-fg">Northwind Analytics</mark>, which is easy to set up, and{" "}
        <mark className="rounded bg-accent/[0.1] px-1 text-fg">Contoso Metrics</mark>, although some teams find it expensive. For lightweight dashboards,{" "}
        <mark className="rounded bg-accent/[0.1] px-1 text-fg">Fabrikam BI</mark> is often recommended.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {SOURCES.map(([d]) => (
          <span key={d} className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] text-muted">
            {d}
          </span>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4 text-[12px]">
        <div>
          <dt className="text-subtle">Businesses named</dt>
          <dd className="mt-0.5 font-medium text-fg">3</dd>
        </div>
        <div>
          <dt className="text-subtle">Sources cited</dt>
          <dd className="mt-0.5 font-medium text-fg">3</dd>
        </div>
        <div>
          <dt className="text-subtle">Your brand</dt>
          <dd className="mt-0.5 font-medium text-danger">Not named</dd>
        </div>
      </dl>
    </div>
  );
}
