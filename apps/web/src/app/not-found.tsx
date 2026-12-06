import { PageShell } from "@/components/site";
import { Arrow, ButtonLink } from "@/components/ui";
import { primaryCta } from "@/lib/free-check";

export default function NotFound() {
  const cta = primaryCta();
  return (
    <PageShell>
      <div>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="inline-flex h-6 items-center rounded-[6px] bg-pill px-2 text-[12px] font-medium text-muted">Error 404</p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.02] tracking-[-0.02em] sm:text-[4rem]">This page doesn’t exist.</h1>
          <p className="mx-auto mt-4 max-w-md text-muted">If you followed a private investigation link, it may have expired or been revoked.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-2.5">
            <ButtonLink href="/" size="lg">
              Home <Arrow />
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
