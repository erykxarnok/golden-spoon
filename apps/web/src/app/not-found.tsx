import { PageShell } from "@/components/site";
import { ButtonLink } from "@/components/ui";
import { primaryCta } from "@/lib/free-check";

export default function NotFound() {
  const cta = primaryCta();
  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-28 text-center sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-subtle">404</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-0.035em]">This world doesn’t exist</h1>
        <p className="mt-3 text-muted">If you followed a private investigation link, it may have expired or been revoked.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Home</ButtonLink>
          <ButtonLink href={cta.href} variant="secondary">
            {cta.label}
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
