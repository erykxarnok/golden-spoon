import { PageShell } from "@/components/site";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-28 text-center sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">404</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">This world <span className="serif-accent text-violet">doesn’t exist</span></h1>
        <p className="mt-3 text-muted">If you followed a private investigation link, it may have expired or been revoked.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Home</ButtonLink>
          <ButtonLink href="/investigate" variant="secondary">
            Run a free AI check
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
