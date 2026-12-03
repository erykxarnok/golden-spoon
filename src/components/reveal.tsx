"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Adds `is-in` to every [data-reveal] element as it enters the viewport. */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")];
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${Number(el.dataset.reveal || 0)}ms`;
          el.classList.add("is-in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
}

/**
 * Headline whose letters fill in from muted to ink as it scrolls through the viewport.
 * Screen readers get the plain text; reduced-motion users see it fully filled.
 */
export function ScrollFillText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the heading's top hits 85% of the viewport, 1 when it reaches 40%.
      const p = (vh * 0.85 - r.top) / (vh * 0.45);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const chars = [...text];
  const filled = Math.round(progress * chars.length);
  return (
    <h2 ref={ref} className={className} aria-label={text}>
      {chars.map((c, i) => (
        <span key={i} aria-hidden className="transition-colors duration-300" style={{ color: i < filled ? "var(--color-fg)" : "color-mix(in oklab, var(--color-fg) 16%, transparent)" }}>
          {c}
        </span>
      ))}
    </h2>
  );
}
