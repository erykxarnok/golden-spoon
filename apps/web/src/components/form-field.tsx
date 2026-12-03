"use client";

import { cx } from "./ui";

/** Text inputs: 16px text, so phones don't zoom in on focus. */
export const inputCls = (err?: string) =>
  cx(
    "block w-full rounded-[18px] border-2 bg-surface px-4 py-3 text-[16px] text-fg placeholder:text-subtle transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4",
    err ? "border-danger/70 focus:border-danger focus:ring-danger/10" : "border-field hover:border-subtle focus:border-ink focus:ring-ink/[0.08]",
  );

export function Field({ id, label, hint, error, children, optional }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between font-display text-[14.5px] font-bold tracking-[-0.01em] text-fg">
        {label}
        {optional && <span className="font-sans text-xs font-normal text-subtle">Optional</span>}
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
