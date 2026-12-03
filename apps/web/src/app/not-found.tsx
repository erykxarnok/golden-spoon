import { PageShell } from "@/components/site";
import { ButtonLink } from "@/components/ui";
import { Mascot, Orbits } from "@/components/art";
import { primaryCta } from "@/lib/free-check";

export default function NotFound() {
  const cta = primaryCta();
  return (
    <PageShell>
      <div className="relative isolate overflow-clip">
        <Orbits className="pointer-events-none absolute left-1/2 top-[38%] -z-10 w-[min(1000px,170%)] -translate-x-1/2 -translate-y-1/2" />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 sm:py-28">
          {/* "404", with Orbi standing in for the zero. */}
          <p className="flex items-center justify-center font-display text-[8.5rem] font-black leading-none tracking-[-0.04em] sm:text-[12rem]">
            <span className="sr-only">Error 404</span>
            <span aria-hidden>4</span>
            <Mascot id="nf-orbi" className="animate-pop mx-[-0.06em] w-[0.95em]" />
            <span aria-hidden>4</span>
          </p>
          <h1 className="mt-8 font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.036em] sm:text-[3.2rem]">This world doesn’t exist</h1>
          <p className="mx-auto mt-4 max-w-md text-muted">If you followed a private investigation link, it may have expired or been revoked.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-2.5">
            <ButtonLink href="/" size="lg">
              Home
            </ButtonLink>
            <ButtonLink href={cta.href} variant="outline" size="lg">
              {cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
