import { PageShell } from "./site";
import { Notice } from "./ui";
import { COMPANY_FIELDS, company, type CompanyField } from "@/lib/company";

/** A configured business detail, or a highlighted [PLACEHOLDER] when it is not set yet. */
export function F({ k, fallback }: { k: CompanyField; fallback?: string | null }) {
  const value = company(k) ?? fallback ?? null;
  if (value) return <>{value}</>;
  return <mark className="rounded bg-warn/15 px-1 font-medium text-warn">[{COMPANY_FIELDS[k].label}]</mark>;
}

/** Shows the review banner until LEGAL_DOCS_APPROVED=true is set after a lawyer's review. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const approved = process.env.LEGAL_DOCS_APPROVED === "true";
  return (
    <PageShell>
      <article className="prose-legal mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-fg sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm text-subtle">
          Last updated: <F k="updated" />
        </p>
        {!approved && (
          <div className="mt-6">
            <Notice tone="warn" title="Draft pending legal review">
              Highlighted [placeholders] must be completed, and the whole document reviewed by a qualified lawyer for your jurisdiction, before launch. It does not claim compliance with any specific law.
            </Notice>
          </div>
        )}
        <div className="mt-8">{children}</div>
      </article>
    </PageShell>
  );
}
