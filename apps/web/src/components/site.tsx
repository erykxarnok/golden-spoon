import Link from "next/link";
import { ButtonLink } from "./ui";
import { MobileNav } from "./mobile-nav";

/** A world with its orbit: the ring passes behind the planet and back in front of it. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`flex-none ${className}`} aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--color-ink)" />
      <g transform="rotate(-22 16 16)">
        <ellipse cx="16" cy="16" rx="12.2" ry="4.4" fill="none" stroke="var(--color-violet-soft)" strokeOpacity="0.55" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="6.4" fill="var(--color-brand)" />
        <path d="M3.8 16 A12.2 4.4 0 0 0 28.2 16" fill="none" stroke="var(--color-violet-soft)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="27.4" cy="13.4" r="1.6" fill="#fff" />
      </g>
    </svg>
  );
}

export function Wordmark({ inverted = false, className = "text-[17px]" }: { inverted?: boolean; className?: string }) {
  return (
    <span className={`font-semibold tracking-tight ${inverted ? "text-white" : "text-fg"} ${className}`}>
      Fifty <span className="serif-accent text-[1.12em]">Worlds</span>
    </span>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Fifty Worlds home">
      <LogoMark />
      <Wordmark inverted={inverted} />
    </Link>
  );
}

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Audit pricing" },
  { href: "/company", label: "Company" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-0.5 rounded-full border border-line bg-surface/70 p-1 shadow-[var(--shadow-soft)] lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-fg lg:px-4">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {/* Wrapper carries the breakpoint: the button's own inline-flex would override `hidden`. */}
          <span className="hidden sm:inline-flex">
            <ButtonLink href="/investigate" size="sm">
              Free AI check
              <span aria-hidden>→</span>
            </ButtonLink>
          </span>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

/** `cta: false` hides the "run my free check" band, e.g. on the investigate page while the check is closed. */
export function SiteFooter({ cta = true }: { cta?: boolean }) {
  const cols = [
    { title: "Services", links: [["AI Visibility Audit", "/pricing"], ["Improvement projects", "/services#service-improvement"], ["Monthly management", "/services#service-management"], ["Enterprise", "/services#service-enterprise"], ["Free AI check", "/investigate"]] },
    { title: "Company", links: [["About Fifty Worlds", "/company"], ["Methodology", "/methodology"], ["Talk to us", "/services#enquire"], ["FAQ", "/faq"], ["Refund policy", "/refunds"]] },
    { title: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
  ];
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="space mx-auto max-w-[1400px] overflow-hidden rounded-[28px] text-white">
        {cta && (
          <>
            <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-12 pt-14 sm:px-10 md:grid-cols-[1fr_1.1fr] md:items-center">
              <div>
                <h2 className="text-3xl font-medium leading-tight tracking-tight sm:text-[2.6rem]">
                  Who does AI recommend
                  <br />
                  <span className="serif-accent text-aurora">instead of you?</span>
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">Enter your website for a free preview. No account, no card, results in minutes.</p>
              </div>
              <form action="/investigate" method="get" className="flex w-full flex-col gap-2 rounded-[22px] bg-white/[0.06] p-2 ring-1 ring-white/10 backdrop-blur sm:flex-row sm:rounded-full">
                <label htmlFor="footer-url" className="sr-only">
                  Your website
                </label>
                <input id="footer-url" name="url" inputMode="url" placeholder="yourcompany.com" className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-5 text-[15px] text-white placeholder:text-white/40 focus:outline-none" />
                <button className="h-12 flex-none rounded-full bg-brand px-6 text-[15px] font-medium text-brand-ink shadow-[var(--shadow-glow)] transition-colors hover:bg-brand-dim">Run my free check</button>
              </form>
            </div>
            <div className="mx-6 border-t border-white/10 sm:mx-10" />
          </>
        )}
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">AI visibility, brand intelligence and growth. We help brands become visible, trusted and recommended in the age of AI.</p>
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
          © {new Date().getFullYear()} Fifty Worlds. Not affiliated with OpenAI, Anthropic, Google or Perplexity. Results come from their official APIs and may differ from consumer apps.
        </p>
        <p aria-hidden className="pointer-events-none -mb-[0.22em] select-none text-center text-[clamp(4rem,17vw,15rem)] font-semibold leading-none tracking-[-0.06em] text-white/[0.05]">
          Fifty <span className="serif-accent">Worlds</span>
        </p>
      </div>
    </footer>
  );
}

export function PageShell({ children, footerCta = true }: { children: React.ReactNode; footerCta?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter cta={footerCta} />
    </>
  );
}
