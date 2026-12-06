"use client";

import Link from "next/link";
import { btnClass } from "@/components/ui";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6 sm:py-28">
      <p className="inline-flex h-6 items-center rounded-[6px] bg-pill px-2 text-[12px] font-medium text-muted">Error</p>
      <h1 className="mt-5 font-display text-[2.6rem] leading-[1.02] tracking-[-0.02em]">Something went wrong.</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">The problem has been logged. Your investigation and payments are safe on our servers.</p>
      <div className="mt-9 flex justify-center gap-2.5">
        <button onClick={reset} className={btnClass({ size: "lg" })}>
          Try again
        </button>
        <Link href="/" className={btnClass({ variant: "outline", size: "lg" })}>
          Home
        </Link>
      </div>
    </div>
  );
}
