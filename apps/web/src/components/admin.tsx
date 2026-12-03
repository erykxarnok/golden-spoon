import Link from "next/link";
import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/api";
import { Logo } from "./site";
import { cx } from "./ui";

export async function requireAdmin() {
  if (!(await isAdmin())) notFound();
}

export function AdminShell({ children, active, msg, link }: { children: React.ReactNode; active: string; msg?: string; link?: string }) {
  const nav = [
    ["/admin", "Overview"],
    ["/admin/orders", "Orders & payments"],
    ["/admin/enquiries", "Enquiries"],
  ];
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="flex gap-1 text-sm">
              {nav.map(([href, label]) => (
                <Link key={href} href={href} className={cx("rounded-full px-3.5 py-1.5 font-display font-semibold", active === href ? "bg-pill text-fg" : "text-muted hover:text-fg")}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <form method="post" action="/api/admin/logout">
            <button className="text-sm text-muted hover:text-fg">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {msg && <div className="mb-4 rounded-[18px] bg-sun/40 px-4 py-3 text-sm text-fg" role="status">{msg}</div>}
        {link && (
          <div className="mb-4 rounded-[18px] border border-warn/40 bg-warn/[0.06] px-4 py-3 text-sm">
            <p className="text-warn">New customer link (shown once):</p>
            <code className="mt-1 block break-all font-mono text-xs">{link}</code>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export function StatusPill({ s }: { s: string }) {
  const tone =
    s === "paid" || s === "full_ready" || s === "done" || s === "ok" || s === "refunded"
      ? "border-accent/40 text-accent"
      : s === "failed" || s === "expired" || s === "error"
        ? "border-danger/40 text-danger"
        : s === "partially_paid" || s === "requested" || s === "processing"
          ? "border-warn/40 text-warn"
          : "border-line-strong text-muted";
  return <span className={cx("inline-flex rounded-full border px-2 py-0.5 text-[11px]", tone)}>{s}</span>;
}

export function Th({ children }: { children?: React.ReactNode }) {
  return <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-normal text-subtle">{children}</th>;
}
export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cx("whitespace-nowrap border-t border-line px-3 py-2 align-top", className)}>{children}</td>;
}

export function ActionButton({ action, fields, label, back, confirm }: { action: string; fields: Record<string, string>; label: string; back: string; confirm?: boolean }) {
  return (
    <form method="post" action="/api/admin/actions" className="inline">
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="back" value={back} />
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button className={cx("rounded-full border px-2.5 py-1 text-xs hover:bg-surface-2", confirm ? "border-danger/40 text-danger" : "border-line-strong text-fg")}>{label}</button>
    </form>
  );
}
