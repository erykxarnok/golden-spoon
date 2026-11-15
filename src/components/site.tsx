import Link from "next/link";
import { ButtonLink } from "./ui";
import { MobileNav } from "./mobile-nav";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <span className={`relative grid flex-none place-items-center rounded-[10px] bg-lime ${className}`} aria-hidden>
      <svg viewBox="0 0 20 20" className="size-[58%] text-lime-ink">
        <path d="M10 2.2 16.8 6v8L10 17.8 3.2 14V6z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        <circle cx="10" cy="10" r="2.6" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="StealMySpot home">
      <LogoMark />
      <span className={`text-[17px] font-semibold tracking-tight ${inverted ? "text-white" : "text-fg"}`}>StealMySpot</span>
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
    <header className="sticky top-0 z-40 border-b border-transparent bg-bg/80 backdrop-blur-xl [@supports(backdrop-filter:blur(0))]:bg-bg/70">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-full border border-line bg-surface/80 p-1 shadow-[var(--shadow-soft)] md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg">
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
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-[28px] bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-12 pt-14 sm:px-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h2 className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
              Find out who’s
              <br />
              taking your spot.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">Enter your website to start a free preview. No account, no card, results in minutes.</p>
          </div>
          <form action="/investigate" method="get" className="flex w-full flex-col gap-2 rounded-[22px] bg-white/[0.06] p-2 ring-1 ring-white/10 sm:flex-row sm:rounded-full">
            <label htmlFor="footer-url" className="sr-only">
              Your website
            </label>
            <input id="footer-url" name="url" inputMode="url" placeholder="yourcompany.com" className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-5 text-[15px] text-white placeholder:text-white/40 focus:outline-none" />
            <button className="h-12 flex-none rounded-full bg-lime px-6 text-[15px] font-medium text-lime-ink transition-colors hover:bg-lime-dim">Find My Competitors</button>
          </form>
        </div>
        <div className="mx-6 border-t border-white/10 sm:mx-10" />
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">Your competitors own the answers. Take your spot.</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-medium text-white">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-white/55 transition-colors hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto max-w-6xl px-6 pb-8 text-xs leading-relaxed text-white/45 sm:px-10">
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
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
