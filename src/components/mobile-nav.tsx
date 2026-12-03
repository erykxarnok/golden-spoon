"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#what-you-get", label: "What you get" },
  { href: "/pricing", label: "Pricing" },
  { href: "/methodology", label: "Methodology" },
  { href: "/faq", label: "FAQ" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="grid size-10 place-items-center rounded-full border border-line bg-surface text-fg shadow-[var(--shadow-soft)]"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" /> : <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-3 top-[76px] rounded-[22px] border border-line bg-surface px-4 pb-4 pt-2 shadow-[var(--shadow-float)]">
          <nav className="flex flex-col" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line py-3.5 text-[16px] text-fg last:border-0">
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/investigate" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-full bg-ink text-[15px] font-medium text-white">
            Run my free AI check
          </Link>
        </div>
      )}
    </div>
  );
}
