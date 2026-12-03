"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cx } from "./ui";

type NavLink = { href: string; label: string };

const isActive = (path: string, href: string) => !href.includes("#") && (path === href || path.startsWith(`${href}/`));

/** Desktop navigation. Marks the current page for screen readers and with a darker label. */
export function NavLinks({ links }: { links: NavLink[] }) {
  const path = usePathname();
  return links.map((n) => {
    const active = isActive(path, n.href);
    return (
      <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={cx("rounded-full px-3 py-2 text-[14px] transition-colors", active ? "text-fg" : "text-muted hover:text-fg")}>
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
        className="relative z-10 grid size-10 place-items-center rounded-full border border-line-strong bg-surface text-fg transition-[background-color,transform] duration-150 active:scale-95"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /> : <path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
        </svg>
      </button>
      {open && (
        <>
          {/* Tap outside to close. */}
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 top-16 cursor-default bg-fg/10 transition-opacity duration-200 starting:opacity-0" />
          <div
            id="mobile-menu"
            className="absolute inset-x-3 top-[68px] rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-float)] transition-[opacity,transform] duration-200 ease-out starting:-translate-y-1.5 starting:opacity-0"
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(path, l.href) ? "page" : undefined}
                  className="rounded-xl px-3 py-3 text-[16px] text-fg transition-colors active:bg-surface-2"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <Link href={cta.href} onClick={() => setOpen(false)} className="mt-1 flex h-12 items-center justify-center rounded-xl bg-fg text-[15px] font-medium text-white transition-transform active:scale-[0.98]">
              {cta.label}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
