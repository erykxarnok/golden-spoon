import Link from "next/link";
import { Arrow, ButtonLink, cx } from "./ui";
import { MobileNav, NavLinks } from "./mobile-nav";
import { CheckForm } from "./check-form";
import { freeCheckOpen, primaryCta } from "@/lib/free-check";

/** A small world with its ring: the ring passes behind the planet and back in front of it. Reads at 16px. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx("flex-none overflow-visible", className)} aria-hidden>
      <g transform="rotate(-24 16 16)">
        <path d="M1.6 16 A14.4 5.2 0 0 1 30.4 16" fill="none" stroke="#e8a900" strokeWidth="2.6" />
        <circle cx="16" cy="16" r="9.6" fill="var(--color-sky)" />
        <circle cx="13" cy="12.6" r="3.3" fill="#fff" opacity="0.5" />
        <path d="M1.6 16 A14.4 5.2 0 0 0 30.4 16" fill="none" stroke="var(--color-sun-deep)" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** "fifty worlds", set heavy and lowercase. */
export function Wordmark({ inverted = false, className = "text-[21px]" }: { inverted?: boolean; className?: string }) {
  return <span className={cx("font-display lowercase leading-none tracking-[-0.02em]", inverted ? "text-white" : "text-fg", className)}>fifty worlds</span>;
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 rounded-full" aria-label="Fifty Worlds home">
      <LogoMark className="size-[30px]" />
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
    // Near-opaque on phones; translucent with blur on desktop, where it is cheap.
    <header className="sticky top-0 z-40 bg-bg/95 px-2 pt-2 sm:px-4 lg:bg-bg/80 lg:backdrop-blur-md">
      <div className="mx-auto grid h-14 max-w-[1240px] grid-cols-[1fr_auto] items-center gap-4 rounded-[14px] bg-pill pl-4 pr-2 lg:grid-cols-[auto_1fr_auto]">
        <div className="justify-self-start">
          <Logo />
        </div>
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          <NavLinks links={NAV} />
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          {/* Wrapper carries the breakpoint: the link's own inline-flex would override `hidden`. */}
          <span className="hidden sm:inline-flex">
            <ButtonLink href={cta.href} size="sm">
              {cta.label}
            </ButtonLink>
          </span>
          <MobileNav links={NAV} cta={cta} />
        </div>
      </div>
    </header>
  );
}

// The last Services link follows the site's main call to action, so the footer never offers a free check that is closed.
const footerCols = (cta: { href: string; label: string }) => [
  { title: "Services", links: [["AI Visibility Audit", "/pricing"], ["Improvement projects", "/services#service-improvement"], ["Monthly management", "/services#service-management"], ["Enterprise", "/services#service-enterprise"], [cta.label, cta.href]] },
  { title: "Company", links: [["About Fifty Worlds", "/company"], ["Methodology", "/methodology"], ["Talk to us", "/services#enquire"], ["FAQ", "/faq"], ["Refund policy", "/refunds"]] },
  { title: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
];

/** `cta: false` hides the call-to-action band, e.g. on the investigate page while the check is closed. */
export function SiteFooter({ cta = true }: { cta?: boolean }) {
  const open = freeCheckOpen();
  return (
    <footer className="bg-ink">
      {/* The white page ends in rounded corners over the black footer, with one last call to action. */}
      <div className="rounded-b-[28px] bg-bg sm:rounded-b-[40px]">
        {cta ? (
          <div className="mx-auto max-w-[1240px] px-4 pb-24 pt-10 text-center sm:px-6 md:pb-32">
            <h2 className="mx-auto max-w-[13em] font-display text-[clamp(2.3rem,10vw,2.9rem)] leading-[1.02] tracking-[-0.02em] text-fg sm:text-[3.75rem] lg:text-[4.25rem]">
              Who does AI recommend instead of you?
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              {open ? "Enter your website for a free preview. No account, no card, results in minutes." : "Tell us about your business and the questions you want to win. We reply by email with what an audit would cover."}
            </p>
            <div className="mt-8 flex flex-col items-center">
              {open ? (
                <CheckForm id="footer-url" className="max-w-lg" />
              ) : (
                <ButtonLink href="/services?service=audit#enquire" size="lg">
                  Request an audit <Arrow />
                </ButtonLink>
              )}
              <Link href="/services#enquire" className="mt-4 text-[13px] text-muted underline-offset-2 hover:text-fg hover:underline">
                or talk to us
              </Link>
            </div>
          </div>
        ) : (
          <div className="h-16" />
        )}
      </div>
      <div className="dark-panel relative overflow-hidden text-white">
        <div className="relative mx-auto grid max-w-[1240px] gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">AI visibility, brand intelligence and growth. We help brands become visible, trusted and recommended in the age of AI.</p>
          </div>
          {footerCols(primaryCta()).map((c) => (
            <div key={c.title}>
              <p className="text-[14px] font-medium text-white">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-white/65 transition-colors hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="relative mx-auto max-w-[1240px] px-6 pb-8 text-xs leading-relaxed text-white/55 sm:px-10">
          © {new Date().getFullYear()} Fifty Worlds. Not affiliated with or endorsed by Google or any other AI provider. Reports measure Google Gemini through the official Gemini API, without web search; results can differ from the Gemini app and from other AI assistants.
        </p>
        <div aria-hidden className="pointer-events-none relative select-none">
          <p className="-mb-[0.22em] text-center font-display text-[clamp(4.5rem,19.5vw,17.5rem)] lowercase leading-none tracking-[-0.025em] text-sand">fifty worlds</p>
        </div>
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
