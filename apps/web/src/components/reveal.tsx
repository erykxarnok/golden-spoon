"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * All site motion in one place (styles in globals.css):
 * - Page change: after a client navigation the new page's <main> fades in (240ms). Never on first load, so it
 *   can't delay the first paint. Runs before paint (layout effect), so the new page never flashes at full opacity.
 * - Scroll reveal: [data-reveal] elements that start below the fold wait hidden and fade in as they scroll into
 *   view. Anything already on screen is never hidden. `data-reveal="80"` staggers by 80ms (capped at 160ms).
 */
export function Motion() {
  const path = usePathname();
  const firstLoad = useRef(true);

  useLayoutEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    const main = document.getElementById("main");
    if (!main || reducedMotion()) return;
    main.classList.add("page-in");
    main.addEventListener("animationend", () => main.classList.remove("page-in"), { once: true });
  }, [path]);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || reducedMotion()) return;
    const fold = window.innerHeight;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > fold);
    if (!waiting.length) return;
    for (const el of waiting) el.classList.add("reveal-wait");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(Number(el.dataset.reveal) || 0, 160)}ms`;
          el.classList.remove("reveal-wait");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of waiting) io.observe(el);
    return () => {
      io.disconnect();
      for (const el of waiting) el.classList.remove("reveal-wait");
    };
  }, [path]);

  return null;
}
