import Link from "next/link";
import { Arrow, ButtonLink } from "./ui";
import { MobileNav, NavLinks } from "./mobile-nav";
import { CheckForm } from "./check-form";
import { freeCheckOpen, primaryCta } from "@/lib/free-check";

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
  const cta = primaryCta();
  return (
    // Translucent with blur on desktop; near-opaque without blur on phones, where blurring on every scroll frame costs most.
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/95 lg:bg-bg/85 lg:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          <NavLinks links={NAV} />
        </nav>
        <div className="flex items-center gap-2">
          {/* Wrapper carries the breakpoint: the button's own inline-flex would override `hidden`. */}
          <span className="hidden sm:inline-flex">
            <ButtonLink href={cta.href} size="sm">
              {cta.label}
              <Arrow />
            </ButtonLink>
          </span>
          <MobileNav links={NAV} cta={cta} />
        </div>
      </div>
    </header>
  );
}

/** `cta: false` hides the call-to-action band, e.g. on the investigate page while the check is closed. */
export function SiteFooter({ cta = true }: { cta?: boolean }) {
  const open = freeCheckOpen();
  const cols = [
    { title: "Services", links: [["AI Visibility Audit", "/pricing"], ["Improvement projects", "/services#service-improvement"], ["Monthly management", "/services#service-management"], ["Enterprise", "/services#service-enterprise"], ["Free AI check", "/investigate"]] },
    { title: "Company", links: [["About Fifty Worlds", "/company"], ["Methodology", "/methodology"], ["Talk to us", "/services#enquire"], ["FAQ", "/faq"], ["Refund policy", "/refunds"]] },
    { title: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
  ];
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="space dark-panel mx-auto max-w-[1400px] overflow-hidden rounded-[24px] text-white">
        {cta && (
          <>
            <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-14 pt-16 sm:px-10 md:grid-cols-2 md:items-end md:gap-12">
              <h2 className="text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] sm:text-[2.75rem]">
                Who does AI recommend <span className="text-white/45">instead of you?</span>
              </h2>
              <div>
                <p className="mb-5 max-w-md text-[15px] leading-relaxed text-white/60">
                  {open ? "Enter your website for a free preview. No account, no card, results in minutes." : "Tell us about your business and the questions you want to win. We reply by email with what an audit would cover."}
                </p>
                {open ? (
                  <CheckForm id="footer-url" dark />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <ButtonLink href="/services?service=audit#enquire" variant="brand" size="lg">
                      Request an audit <Arrow />
                    </ButtonLink>
                    <ButtonLink href="/pricing" variant="inverse" size="lg">
                      Audit pricing
                    </ButtonLink>
                  </div>
                )}
              </div>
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
          © {new Date().getFullYear()} Fifty Worlds. Not affiliated with or endorsed by Google or any other AI provider. Reports measure Google Gemini through the official Gemini API, without web search; results can differ from the Gemini app and from other AI assistants.
        </p>
        <p aria-hidden className="pointer-events-none -mb-[0.22em] select-none text-center text-[clamp(4rem,17vw,15rem)] font-semibold leading-none tracking-[-0.06em] text-white/[0.04]">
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
