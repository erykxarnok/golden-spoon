"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#what-you-get", label: "What you get" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="grid size-9 place-items-center rounded-lg border border-line text-muted hover:text-fg"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" /> : <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-16 border-b border-line bg-bg px-4 pb-6 pt-2">
          <nav className="flex flex-col" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line/60 py-3.5 text-[15px] text-fg">
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/investigate" onClick={() => setOpen(false)} className="mt-5 flex h-12 items-center justify-center rounded-[10px] bg-lime text-[15px] font-medium text-lime-ink">
            Check My Competitors
          </Link>
        </div>
      )}
    </div>
  );
}
