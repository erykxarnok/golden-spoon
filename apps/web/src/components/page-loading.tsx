import { PageShell } from "./site";

/**
 * Shown the moment someone opens a page that is rendered on request (legal pages, investigations), so a click
 * always answers instantly. The header and footer stay put; only the content area is a placeholder.
 */
export function PageLoading() {
  return (
    <PageShell footerCta={false}>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20" role="status" aria-label="Loading">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-32 rounded-full bg-surface-3" />
          <div className="h-14 w-2/3 rounded-[12px] bg-surface-3" />
          <div className="space-y-3 pt-6">
            <div className="h-4 rounded-full bg-surface-2" />
            <div className="h-4 w-11/12 rounded-full bg-surface-2" />
            <div className="h-4 w-4/5 rounded-full bg-surface-2" />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
