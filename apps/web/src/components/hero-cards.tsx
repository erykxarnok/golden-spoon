"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Bars, ChatBubble, CheckBadge, Magnifier, Medal } from "./art";
import { Arrow, SideArrow, cx } from "./ui";

/** What an audit shows, one card each. Wording matches the deliverables on the home page; no numbers, nothing simulated. */
const CARDS = [
  { t: "Visibility", d: "How often Gemini names you when buyers ask who to choose, and how high.", bg: "bg-sun", Art: Bars, link: "Inside the audit", href: "/#what-you-get" },
  { t: "Competitors", d: "Who Gemini recommends instead of you, for which questions, and how often.", bg: "bg-bubble", Art: Medal, link: "Inside the audit", href: "/#what-you-get" },
  { t: "Sources", d: "The review sites, communities and articles Gemini names in its answers.", bg: "bg-sky", Art: Magnifier, link: "How we measure", href: "/methodology" },
  { t: "Evidence", d: "Every answer Gemini gave, word for word, with the model and the time.", bg: "bg-tangerine", Art: ChatBubble, link: "How we measure", href: "/methodology" },
  { t: "Action plan", d: "Your biggest gap first, then a 7-day and a 30-day plan.", bg: "bg-mint", Art: CheckBadge, link: "Audit packages", href: "/pricing" },
] as const;

const N = CARDS.length;
/** Position of card `i` when card `a` is in front: -2..2, wrapping around. */
const offsetOf = (i: number, a: number) => ((i - a + N + 2) % N) - 2;

/**
 * The fan of cards under the home headline. The front card stands upright with its illustration popping out of
 * the top; the others lean away. Only `translate`, `rotate`, `scale` and `opacity` change, so moving it is cheap.
 */
export function HeroCards() {
  const [active, setActive] = useState(2);
  // The card that wraps from one end of the fan to the other jumps instead of sliding behind the rest.
  const shown = useRef(active);
  const before = shown.current;
  useEffect(() => {
    shown.current = active;
  }, [active]);

  const go = (i: number) => setActive(((i % N) + N) % N);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(active - 1);
    else if (e.key === "ArrowRight") go(active + 1);
    else return;
    e.preventDefault();
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="What an audit shows" onKeyDown={onKey}>
      <div className="relative h-[372px] [--step:136px] [--tilt:6deg] sm:h-[392px] sm:[--step:200px] sm:[--tilt:5deg] lg:[--step:234px]">
        {CARDS.map((c, i) => {
          const o = offsetOf(i, active);
          const front = o === 0;
          const jumped = Math.abs(o - offsetOf(i, before)) > 1;
          const style = {
            translate: `calc(-50% + ${o} * var(--step)) ${front ? -6 : Math.abs(o) * 16}px`,
            rotate: `calc(${o} * var(--tilt))`,
            zIndex: 10 - Math.abs(o),
          } as CSSProperties;
          return (
            <div
              key={c.t}
              role={front ? "group" : undefined}
              aria-roledescription={front ? "card" : undefined}
              aria-label={front ? `${i + 1} of ${N}: ${c.t}` : undefined}
              aria-hidden={front ? undefined : true}
              onClick={front ? undefined : () => go(i)}
              style={style}
              className={cx(
                "absolute left-1/2 top-[64px] h-[292px] w-[228px] rounded-[28px] text-ink ring-1 ring-white/[0.06] sm:top-[72px] sm:h-[300px] sm:w-[218px]",
                c.bg,
                front ? "shadow-[var(--shadow-float)]" : "cursor-pointer",
                Math.abs(o) === 2 && "max-sm:opacity-0",
                jumped ? "animate-pop transition-none" : "transition-[translate,rotate,opacity,box-shadow] duration-300 ease-out",
              )}
            >
              {/* Illustration: tucked into the corner on the cards behind, popping out of the top on the front card. */}
              <div
                className={cx(
                  "pointer-events-none absolute right-3 top-3 size-[120px] origin-top-right transition-[translate,scale,rotate] duration-[420ms] ease-spring",
                  front ? "-translate-y-[74px] translate-x-1 scale-100 rotate-[6deg]" : "scale-[0.46] rotate-0",
                )}
              >
                <c.Art id={`hc-${i}`} className="size-full" />
              </div>

              <span className="absolute left-5 top-5 font-mono text-[11px] font-medium tabular-nums">
                {String(i + 1).padStart(2, "0")}
                <span className={cx("transition-opacity duration-200", front ? "opacity-100" : "opacity-0")}> / {String(N).padStart(2, "0")}</span>
              </span>

              {/* Behind: the title runs up the spine. */}
              <p
                aria-hidden
                className={cx(
                  "absolute bottom-5 left-3.5 rotate-180 font-display text-[36px] font-medium leading-none tracking-[-0.02em] whitespace-nowrap [writing-mode:vertical-rl] transition-opacity duration-200",
                  front ? "opacity-0" : "opacity-100",
                )}
              >
                {c.t}
              </p>

              {/* In front: the full card. Inert while behind, so it is never focused or read out. */}
              <div inert={!front} className={cx("absolute inset-x-0 bottom-0 p-5 pb-6 transition-[opacity,translate] duration-300 ease-out", front ? "opacity-100" : "translate-y-2 opacity-0")}>
                <p className="font-display text-[30px] font-medium leading-[0.95] tracking-[-0.02em]">{c.t}</p>
                <p className="mt-2.5 text-[14.5px] leading-snug">{c.d}</p>
                <Link href={c.href} className="group/link mt-4 inline-flex items-center gap-1.5 rounded-full font-display text-[14px] font-medium underline decoration-2 underline-offset-[5px]">
                  {c.link} <Arrow />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button type="button" onClick={() => go(active - 1)} aria-label="Previous card" className={ARROW_BTN}>
          <SideArrow dir="left" />
        </button>
        <p className="min-w-[5.5rem] text-center font-display text-[15px] font-medium tabular-nums" aria-hidden>
          {String(active + 1).padStart(2, "0")} <span className="text-subtle">/ {String(N).padStart(2, "0")}</span>
        </p>
        <button type="button" onClick={() => go(active + 1)} aria-label="Next card" className={ARROW_BTN}>
          <SideArrow />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${CARDS[active].t}, card ${active + 1} of ${N}`}
      </p>
    </div>
  );
}

const ARROW_BTN =
  "grid size-14 place-items-center rounded-full border-[1.5px] border-white/35 text-fg transition-[background-color,border-color,color,scale] duration-150 ease-out hover:border-fg hover:bg-fg hover:text-ink active:scale-90";
