"use client";

import { cx } from "./ui";

export const inputCls = (err?: string) =>
  cx(
    "block w-full rounded-xl border bg-surface px-4 py-3 text-[15px] text-fg placeholder:text-subtle transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4",
    err ? "border-danger/70 focus:ring-danger/10" : "border-line-strong hover:border-[#babac2] focus:border-fg/50 focus:ring-fg/[0.08]",
  );

export function Field({ id, label, hint, error, children, optional }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm font-medium text-fg">
        {label}
        {optional && <span className="text-xs font-normal text-subtle">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
