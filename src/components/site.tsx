import Link from "next/link";
import { ButtonLink } from "./ui";
import { MobileNav } from "./mobile-nav";

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="StealMySpot home">
      <span className="relative grid size-7 place-items-center rounded-[8px] bg-lime">
        <svg viewBox="0 0 16 16" className="size-4 text-lime-ink" aria-hidden>
          <path d="M8 1.5 14 5v6l-6 3.5L2 11V5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="8" cy="8" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-fg">StealMySpot</span>
    </Link>
  );
}

export const NAV = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#what-you-get", label: "What you get" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-fg">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {/* Wrapper carries the breakpoint: the button's own inline-flex would override `hidden`. */}
          <span className="hidden sm:inline-flex">
            <ButtonLink href="/investigate" size="sm">
              Check My Competitors
            </ButtonLink>
          </span>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const cols = [
    { title: "Product", links: [["How it works", "/#how-it-works"], ["Pricing", "/pricing"], ["Methodology", "/methodology"], ["Start an investigation", "/investigate"]] },
    { title: "Help", links: [["FAQ", "/faq"], ["Refund policy", "/refunds"]] },
    { title: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
  ];
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-subtle">Your competitors own the answers. Take your spot.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-medium text-fg">{c.title}</p>
            <ul className="mt-3 space-y-2">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-subtle transition-colors hover:text-fg">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-subtle sm:px-6">
          © {new Date().getFullYear()} StealMySpot. Not affiliated with OpenAI, Google or Perplexity. Results come from their official APIs and may differ from consumer apps.
        </p>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <SiteFooter />
    </>
  );
}
