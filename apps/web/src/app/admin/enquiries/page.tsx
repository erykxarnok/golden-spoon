import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, StatusPill, requireAdmin } from "@/components/admin";
import { Card } from "@/components/ui";
import { ENQUIRY_STATUSES, listEnquiries } from "@/lib/enquiries";
import { SERVICE_LABELS } from "@/lib/services";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enquiries", robots: { index: false, follow: false } };

// Service enquiries from /services. Reply by email, then move each one along the pipeline.
export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ status?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.status && (ENQUIRY_STATUSES as readonly string[]).includes(sp.status) ? sp.status : undefined;
  const rows = await listEnquiries(status);
  const back = `/admin/enquiries${status ? `?status=${status}` : ""}`;
  return (
    <AdminShell active="/admin/enquiries" msg={sp.msg}>
      <h1 className="font-display text-[2rem] font-extrabold leading-tight tracking-[-0.03em]">Service enquiries</h1>
      <p className="mt-1 text-sm text-muted">From the form on /services. Contact details are only for replying; delete on request.</p>
      <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
        {["all", ...ENQUIRY_STATUSES].map((f) => (
          <Link key={f} href={f === "all" ? "/admin/enquiries" : `/admin/enquiries?status=${f}`} className={`rounded-full border px-2.5 py-1 ${(status ?? "all") === f ? "border-ink bg-ink text-white" : "border-line-strong text-muted hover:text-fg"}`}>
            {f.replace("_", " ")}
          </Link>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {rows.length === 0 && <Card className="p-6 text-sm text-muted">No enquiries{status ? ` with status “${status.replace("_", " ")}”` : " yet"}.</Card>}
        {rows.map((e) => (
          <Card key={e.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {e.name} · {e.company}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  <a href={`mailto:${e.email}`} className="underline underline-offset-2">
                    {e.email}
                  </a>
                  {e.website && (
                    <>
                      {" · "}
                      <a href={e.website} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">
                        {e.website}
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-subtle">
                <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-fg">{SERVICE_LABELS[e.service as keyof typeof SERVICE_LABELS] ?? e.service}</span>
                <StatusPill s={e.status} />
                <time dateTime={e.created_at.toISOString()}>{e.created_at.toISOString().slice(0, 16).replace("T", " ")} UTC</time>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-fg">{e.message}</p>
            <form method="post" action="/api/admin/actions" className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <input type="hidden" name="action" value="enquiry_status" />
              <input type="hidden" name="enquiryId" value={e.id} />
              <input type="hidden" name="back" value={back} />
              <label htmlFor={`st-${e.id}`} className="text-subtle">
                Status
              </label>
              <select id={`st-${e.id}`} name="enquiryStatus" defaultValue={e.status} className="rounded-full border border-field bg-surface px-2 py-1">
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
              <button className="rounded-full border border-line-strong px-2.5 py-1 hover:bg-surface-2">Update</button>
            </form>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
