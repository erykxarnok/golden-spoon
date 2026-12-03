"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Arrow, btnClass, cx } from "./ui";

/** Website field that opens the free check. Navigates in-app, so it's instant; without JS it's a plain GET form. */
export function CheckForm({ id, dark = false, className }: { id: string; dark?: boolean; className?: string }) {
  const router = useRouter();
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const url = String(new FormData(e.currentTarget).get("url") ?? "").trim().slice(0, 2048);
    router.push(url ? `/investigate?url=${encodeURIComponent(url)}` : "/investigate");
  }
  return (
    <form action="/investigate" method="get" onSubmit={onSubmit} className={cx("flex w-full max-w-md flex-col gap-2 sm:flex-row", className)}>
      <label htmlFor={id} className="sr-only">
        Your website
      </label>
      <input
        id={id}
        name="url"
        inputMode="url"
        autoComplete="url"
        placeholder="yourcompany.com"
        className={cx(
          "h-12 min-w-0 flex-1 rounded-full border px-5 text-[15px] transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4",
          dark
            ? "border-white/15 bg-white/[0.05] text-white placeholder:text-white/40 focus:border-white/45 focus:ring-white/10"
            : "border-line-strong bg-surface text-fg shadow-[var(--shadow-soft)] placeholder:text-subtle focus:border-fg/50 focus:ring-fg/[0.08]",
        )}
      />
      <button type="submit" className={btnClass({ variant: dark ? "brand" : "primary", size: "lg" })}>
        Run free check <Arrow />
      </button>
    </form>
  );
}
