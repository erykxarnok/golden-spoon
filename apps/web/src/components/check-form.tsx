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
      {/* 16px text: phones don't zoom in on focus. `sm:flex-1` only: in a column, flex-1 would squash the field. */}
      <input
        id={id}
        name="url"
        inputMode="url"
        autoComplete="url"
        placeholder="yourcompany.com"
        className={cx(
          "h-12 min-w-0 rounded-[10px] border px-4 text-[16px] transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4 sm:flex-1",
          dark
            ? "border-white/40 bg-white/[0.06] text-white placeholder:text-white/55 hover:border-white/60 focus:border-white focus:ring-white/20"
            : "border-field bg-surface text-fg placeholder:text-subtle hover:border-subtle focus:border-fg focus:ring-fg/[0.14]",
        )}
      />
      <button type="submit" className={btnClass({ variant: dark ? "brand" : "primary", size: "lg", className: "h-12" })}>
        Run free check <Arrow />
      </button>
    </form>
  );
}
