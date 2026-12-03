import Link from "next/link";
import { Arrow, ButtonLink, cx } from "./ui";
import { MobileNav, NavLinks } from "./mobile-nav";
import { CheckForm } from "./check-form";
import { MiniPlanet, Sparkle } from "./art";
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
  return <span className={cx("font-display font-extrabold lowercase leading-none tracking-[-0.06em]", inverted ? "text-white" : "text-fg", className)}>fifty worlds</span>;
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
    <header className="sticky top-0 z-40 bg-bg/95 lg:bg-bg/80 lg:backdrop-blur-md">
      <div className="mx-auto grid h-[72px] max-w-[1240px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:h-20 lg:grid-cols-[1fr_auto_1fr]">
        <div className="justify-self-start">
          <Logo />
        </div>
        <nav className="hidden items-center gap-0.5 rounded-full bg-pill p-1 lg:flex" aria-label="Main">
          <NavLinks links={NAV} />
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          {/* Wrapper carries the breakpoint: the link's own inline-flex would override `hidden`. */}
          <span className="hidden sm:inline-flex">
            <Link href={cta.href} className="group/link inline-flex h-11 items-center gap-2.5 rounded-full pl-1 font-display text-[15px] font-bold tracking-[-0.015em] text-fg">
              {cta.label}
              <span className="grid size-9 place-items-center rounded-full bg-ink text-white transition-[scale] duration-150 ease-out group-hover/link:scale-110 group-active/link:scale-95">
                <Arrow />
              </span>
            </Link>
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
    <footer className="px-2 pb-2 pt-10 sm:px-3 sm:pb-3">
      <div className="space dark-panel relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] text-white sm:rounded-[var(--radius-panel)]">
        {cta && (
          <>
            <div className="relative mx-auto grid max-w-[1240px] gap-10 px-6 pb-14 pt-16 sm:px-10 md:pt-20 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-14">
              <Sparkle id="ft-sparkle" className="pointer-events-none absolute right-6 top-8 size-12 rotate-12 sm:right-12 sm:size-16 lg:right-[44%] lg:top-14" />
              <h2 className="font-display text-[2.6rem] font-black uppercase leading-[0.9] tracking-[-0.03em] sm:text-[3.6rem] lg:text-[4.4rem]">
                Who does AI
                <br />
                recommend <span className="text-sun">instead of you?</span>
              </h2>
              <div>
                <p className="mb-6 max-w-md text-[15px] leading-relaxed text-white/70">
                  {open ? "Enter your website for a free preview. No account, no card, results in minutes." : "Tell us about your business and the questions you want to win. We reply by email with what an audit would cover."}
                </p>
                {open ? (
                  <CheckForm id="footer-url" dark />
                ) : (
                  <div className="flex flex-wrap gap-2.5">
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
        <div className="relative mx-auto grid max-w-[1240px] gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">AI visibility, brand intelligence and growth. We help brands become visible, trusted and recommended in the age of AI.</p>
          </div>
          {footerCols(primaryCta()).map((c) => (
            <div key={c.title}>
              <p className="font-display text-[15px] font-bold tracking-[-0.01em] text-white">{c.title}</p>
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
          <MiniPlanet id="ft-planet" tone="bubble" className="absolute right-[7%] top-[-8%] w-[11%] min-w-14 rotate-6" />
          <p className="-mb-[0.2em] text-center font-display text-[clamp(4.5rem,19.5vw,17.5rem)] font-black lowercase leading-none tracking-[-0.07em] text-white/[0.06]">fifty worlds</p>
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
