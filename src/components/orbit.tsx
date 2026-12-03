// Hero visual: your business at the centre, the AI platforms ("worlds") orbiting it, and the competitors
// they recommend on the outer ring. Illustrative only: fictional competitors, no measured numbers.
// Pure CSS animation; reduced-motion users get a still frame (globals.css).

type Body = { angle: number; node: React.ReactNode };
type Ring = { size: string; dur: number; reverse?: boolean; dashed?: boolean; bodies: Body[] };

function Platform({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-ink-2/90 px-3 py-1.5 text-[12px] font-medium text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] backdrop-blur">
      <span className="size-2 rounded-full bg-brand shadow-[0_0_10px_var(--color-brand)]" />
      {name}
    </span>
  );
}

function Rival({ name, share }: { name: string; share: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-violet-soft/30 bg-violet/20 px-2.5 py-1 text-[11px] text-white/85 backdrop-blur">
      <span className="size-1.5 rounded-full bg-violet-soft" />
      {name}
      <span className="font-mono text-[10px] text-violet-soft">{share}</span>
    </span>
  );
}

const RINGS: Ring[] = [
  {
    size: "52%",
    dur: 48,
    bodies: [
      { angle: 20, node: <Platform name="ChatGPT" /> },
      { angle: 200, node: <Platform name="Claude" /> },
    ],
  },
  {
    size: "76%",
    dur: 70,
    reverse: true,
    bodies: [
      { angle: 110, node: <Platform name="Gemini" /> },
      { angle: 290, node: <Platform name="Perplexity" /> },
    ],
  },
  {
    size: "98%",
    dur: 110,
    dashed: true,
    bodies: [
      { angle: 60, node: <Rival name="Northwind" share="11/24" /> },
      { angle: 165, node: <Rival name="Contoso" share="8/24" /> },
      { angle: 250, node: <Rival name="Fabrikam" share="5/24" /> },
      { angle: 330, node: <Rival name="Tailspin" share="3/24" /> },
    ],
  },
];

export function OrbitHero() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]" role="img" aria-label="Illustration: AI platforms orbiting your business, with the competitors they recommend on the outer ring">
      {/* Glow behind the centre world */}
      <div className="animate-glow absolute left-1/2 top-1/2 size-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(87_242_200/0.35),transparent_65%)] blur-2xl" aria-hidden />
      {RINGS.map((ring, ri) => {
        const style = { width: ring.size, height: ring.size, "--orbit-dur": `${ring.dur}s` } as React.CSSProperties;
        return (
          <div
            key={ri}
            aria-hidden
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${ring.dashed ? "border-dashed border-white/15" : "border-white/10"} ${ring.reverse ? "orbit-rev" : "orbit"}`}
            style={style}
          >
            {ring.bodies.map((b) => (
              <div key={b.angle} className="absolute inset-0" style={{ transform: `rotate(${b.angle}deg)` }}>
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                  <div style={{ transform: `rotate(${-b.angle}deg)` }}>
                    {/* Counter-spin so labels stay upright while the ring turns. */}
                    <div className={ring.reverse ? "orbit" : "orbit-rev"} style={{ "--orbit-dur": `${ring.dur}s` } as React.CSSProperties}>
                      {b.node}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })}
      {/* The centre world: you */}
      <div className="absolute left-1/2 top-1/2 grid size-[25%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#d6fff2,var(--color-brand)_42%,#0b7458_100%)] shadow-[0_0_0_10px_rgb(87_242_200/0.08),0_0_60px_rgb(87_242_200/0.45)]">
        <div className="text-center text-brand-ink">
          <p className="text-[clamp(13px,2.4vw,17px)] font-semibold leading-none">You</p>
          <p className="mt-1 font-mono text-[clamp(8px,1.4vw,10px)] uppercase tracking-wider opacity-70">2 / 24 answers</p>
        </div>
      </div>
      <p className="absolute bottom-0 right-0 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">Illustrative</p>
    </div>
  );
}
