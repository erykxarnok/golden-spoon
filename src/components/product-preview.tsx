import { Bar } from "./ui";

// Illustrative product UI for the homepage. Fictional companies, clearly labelled as an example.
export function ProductPreview() {
  const comps = [
    { n: "Northwind Analytics", v: 11, you: false },
    { n: "Contoso Metrics", v: 8, you: false },
    { n: "Fabrikam BI", v: 6, you: false },
    { n: "Your brand", v: 2, you: true },
  ];
  const sources = [
    { d: "g2.com", t: "Review platform", c: 9 },
    { d: "reddit.com", t: "Community", c: 6 },
    { d: "bestbitools.example", t: "Editorial", c: 4 },
  ];
  const opps = [
    { t: "“Best alternatives to Northwind Analytics”", s: 86 },
    { t: "Earn a presence on g2.com", s: 79 },
    { t: "“Which BI tool is best for startups?”", s: 71 },
  ];
  return (
    <div className="relative">
      <div className="rounded-[18px] border border-line-strong bg-surface p-1.5 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]">
        <div className="flex items-center justify-between rounded-t-[12px] border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">Illustrative example</span>
        </div>
        <div className="grid gap-1.5 p-1.5 md:grid-cols-[1.1fr_1fr]">
          <div className="space-y-1.5">
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-subtle">Brand visibility</p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums">
                    8<span className="text-lg text-subtle">%</span>
                  </p>
                  <p className="text-xs text-subtle">2 of 24 AI answers</p>
                </div>
                <div className="flex gap-1">
                  {["OpenAI", "Gemini", "Perplexity"].map((p) => (
                    <span key={p} className="rounded-md border border-line px-1.5 py-0.5 text-[10px] text-muted">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <p className="mb-3 text-xs text-subtle">Competitor appearances</p>
              <ul className="space-y-2.5">
                {comps.map((c) => (
                  <li key={c.n}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className={c.you ? "text-lime" : "text-muted"}>{c.n}</span>
                      <span className="tabular-nums text-subtle">{c.v}</span>
                    </div>
                    <Bar value={c.v} max={12} tone={c.you ? "lime" : "muted"} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <p className="mb-3 text-xs text-subtle">Source citations</p>
              <ul className="space-y-2">
                {sources.map((s) => (
                  <li key={s.d} className="flex items-center justify-between text-xs">
                    <span className="font-mono text-fg">{s.d}</span>
                    <span className="text-subtle">
                      {s.t} · {s.c}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <p className="mb-3 text-xs text-subtle">Top opportunities</p>
              <ul className="space-y-2.5">
                {opps.map((o) => (
                  <li key={o.t} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-muted">{o.t}</span>
                    <span className="rounded-md bg-lime/10 px-1.5 py-0.5 font-mono tabular-nums text-lime">{o.s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
