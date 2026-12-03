"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Arrow, cx } from "./ui";

type NavLink = { href: string; label: string };

const isActive = (path: string, href: string) => !href.includes("#") && (path === href || path.startsWith(`${href}/`));

/** Desktop navigation, inside the grey pill. The current page gets a white pill and `aria-current`. */
export function NavLinks({ links }: { links: NavLink[] }) {
  const path = usePathname();
  return links.map((n) => {
    const active = isActive(path, n.href);
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={active ? "page" : undefined}
        className={cx(
          "inline-flex h-10 items-center rounded-full px-4 font-display text-[14.5px] font-semibold tracking-[-0.01em] transition-colors duration-150",
          active ? "bg-white text-fg shadow-[var(--shadow-soft)]" : "text-muted hover:bg-white/60 hover:text-fg",
        )}
      >
        {n.label}
      </Link>
    );
  });
}

export function MobileNav({ links, cta }: { links: NavLink[]; cta: NavLink }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className={cx("relative z-10 grid size-11 place-items-center rounded-full transition-[background-color,color,scale] duration-150 active:scale-95", open ? "bg-ink text-white" : "bg-pill text-fg hover:bg-pill-hover")}
      >
        <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /> : <path d="M3.5 7h13M3.5 13h13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />}
        </svg>
      </button>
      {open && (
        <>
          {/* Tap outside to close. */}
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 top-[72px] cursor-default bg-ink/15 transition-opacity duration-200 starting:opacity-0" />
          <div
            id="mobile-menu"
            className="absolute inset-x-2 top-[76px] rounded-[28px] bg-surface p-2 shadow-[var(--shadow-float)] ring-1 ring-line transition-[opacity,translate] duration-200 ease-out starting:-translate-y-2 starting:opacity-0"
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {links.map((l) => {
                const active = isActive(path, l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cx("flex items-center justify-between rounded-[20px] px-4 py-3.5 font-display text-[22px] font-extrabold tracking-[-0.025em] transition-colors active:bg-pill", active ? "bg-pill text-fg" : "text-fg")}
                  >
                    {l.label}
                    {active && <span className="size-2 rounded-full bg-sun-deep" aria-hidden />}
                  </Link>
                );
              })}
            </nav>
            <Link
              href={cta.href}
              onClick={() => setOpen(false)}
              className="mt-2 flex h-14 items-center justify-center gap-2 rounded-full bg-ink font-display text-[16px] font-bold tracking-[-0.01em] text-white transition-[scale] active:scale-[0.98]"
            >
              {cta.label} <Arrow />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
