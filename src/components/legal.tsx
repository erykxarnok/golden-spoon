import { PageShell } from "./site";
import { Notice } from "./ui";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <PageShell>
      <article className="prose-legal mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-subtle">Last updated: {updated}</p>
        <div className="mt-6">
          <Notice tone="warn" title="Template pending legal review">
            Text in [square brackets] must be completed, and the whole document reviewed by a qualified lawyer for your jurisdiction, before launch. It does not claim compliance with any specific law.
          </Notice>
        </div>
        <div className="mt-8">{children}</div>
      </article>
    </PageShell>
  );
}
