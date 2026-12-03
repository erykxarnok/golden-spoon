// Illustrative product graphics for the marketing pages. Fictional companies and numbers,
// always rendered under an "Illustrative example" label — never presented as research results.

function Shell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[20px] border border-line bg-surface p-4 shadow-[var(--shadow-float)] ${className}`}>{children}</div>;
}

function Ring({ value, size = 92, stroke = 9, label }: { value: number; size?: number; stroke?: number; label: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-brand)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      </svg>
      <span className="absolute text-center">{label}</span>
    </div>
  );
}

const CARDS: { x: number; y: number; r: number; w: number; node: React.ReactNode }[] = [
  {
    x: -470, y: 92, r: -9, w: 170,
    node: (
      <Shell>
        <p className="text-[11px] text-subtle">AI answers analysed</p>
        <p className="mt-3 text-[34px] font-medium leading-none tabular-nums">24</p>
        <p className="mt-1 text-[11px] text-subtle">6 questions × 4 platforms</p>
      </Shell>
    ),
  },
  {
    x: -300, y: 38, r: -6, w: 190,
    node: (
      <Shell>
        <div className="flex items-center justify-between">
          <p className="text-[11px] leading-tight text-subtle">Share of
            <br />voice</p>
          <span className="grid size-6 place-items-center rounded-full bg-surface-2 text-[10px]">→</span>
        </div>
        <div className="mt-3 flex h-[70px] items-end gap-2">
          {[42, 31, 19, 8].map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[9px] tabular-nums text-subtle">{v}%</span>
              <div className={`hatch w-full rounded-md ${i === 3 ? "bg-ink" : "bg-brand"}`} style={{ height: `${v * 1.2}px` }} />
            </div>
          ))}
        </div>
      </Shell>
    ),
  },
  {
    x: -128, y: 8, r: -3, w: 150,
    node: (
      <Shell className="grid place-items-center">
        <Ring value={8} size={84} stroke={10} label={<span className="text-[15px] font-medium">8%</span>} />
        <p className="mt-2 text-[11px] text-subtle">Your visibility</p>
      </Shell>
    ),
  },
  {
    x: 30, y: 0, r: 0, w: 190,
    node: (
      <Shell>
        <p className="text-[11px] leading-tight text-subtle">Top opportunity
          <br />index</p>
        <div className="mt-2 grid place-items-center">
          <Ring value={86} size={104} stroke={11} label={<span className="text-lg font-medium">↑ 86</span>} />
        </div>
      </Shell>
    ),
  },
  {
    x: 218, y: 10, r: 3, w: 200,
    node: (
      <Shell>
        <p className="text-[11px] leading-tight text-subtle">Most recommended
          <br />competitor</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-full bg-ink text-[11px] font-medium text-white">NA</span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium">Northwind Analytics</p>
            <p className="text-[10px] text-subtle">named in 11 of 24 answers</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-surface-3">
          <div className="h-full w-[46%] rounded-full bg-brand" />
        </div>
      </Shell>
    ),
  },
  {
    x: 400, y: 44, r: 6, w: 185,
    node: (
      <Shell>
        <p className="text-[11px] text-subtle">Most-cited sources</p>
        <ul className="mt-3 space-y-1.5 font-mono text-[11px]">
          <li className="flex justify-between"><span>g2.com</span><span className="text-subtle">9×</span></li>
          <li className="flex justify-between"><span>reddit.com</span><span className="text-subtle">6×</span></li>
          <li className="flex justify-between"><span>bestbi.example</span><span className="text-subtle">4×</span></li>
        </ul>
      </Shell>
    ),
  },
  {
    x: 570, y: 100, r: 9, w: 160,
    node: (
      <Shell>
        <p className="text-[11px] text-subtle">Platforms</p>
        <div className="mt-3 flex flex-col gap-1.5 text-[11px]">
          {["OpenAI", "Claude", "Gemini", "Perplexity"].map((p, i) => (
            <span key={p} className="inline-flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${["bg-brand", "bg-ink", "bg-brand-dim", "bg-line-strong"][i]}`} /> {p}
            </span>
          ))}
        </div>
      </Shell>
    ),
  },
];

/** Fan of floating report cards for the hero. Scales down on small screens instead of reflowing. */
export function HeroCards() {
  return (
    <div className="relative mx-auto h-[200px] w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] sm:h-[300px] lg:h-[340px]" aria-label="Illustrative example of a Fifty Worlds report" role="img">
      <div className="absolute left-1/2 top-4 h-[300px] w-[1400px] origin-top -translate-x-1/2 scale-[0.64] sm:scale-[0.8] lg:scale-100">
        {CARDS.map((c, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-0"
            style={{ width: c.w, transform: `translateX(calc(${c.x}px - 50%)) translateY(${c.y}px) rotate(${c.r}deg)` }}
          >
            {/* Inner element floats, so the animation's transform does not replace the positioning one. */}
            <div style={{ animation: `float ${6 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}>{c.node}</div>
          </div>
        ))}
        <svg className="absolute left-[80px] top-[240px] h-10 w-28 text-brand-dim" viewBox="0 0 112 40" aria-hidden>
          <path d="M2 30 C 20 2, 34 2, 48 22 S 78 40, 92 14 T 110 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

/** Example AI answer with competitor names highlighted — used in the bento grid. */
export function AnswerMock() {
  return (
    <div className="rounded-[18px] border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center gap-2 text-[11px] text-subtle">
        <span className="rounded-full border border-line px-2 py-0.5">Perplexity</span>
        <span>sonar · example</span>
      </div>
      <p className="mt-3 text-[15px] font-medium">“What is the best BI tool for a growing startup?”</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Popular choices include <mark className="rounded bg-brand/60 px-1 text-fg">Northwind Analytics</mark>, which is easy to set up, and{" "}
        <mark className="rounded bg-brand/60 px-1 text-fg">Contoso Metrics</mark>, although some teams find it expensive. For
        lightweight dashboards, <mark className="rounded bg-brand/60 px-1 text-fg">Fabrikam BI</mark> is often recommended.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {["g2.com", "reddit.com", "bestbi.example"].map((d) => (
          <span key={d} className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] text-muted">
            {d}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2 text-xs">
        <span className="text-muted">Your brand</span>
        <span className="font-medium text-danger">Not mentioned</span>
      </div>
    </div>
  );
}
