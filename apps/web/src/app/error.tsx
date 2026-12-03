"use client";

import Link from "next/link";
import { btnClass } from "@/components/ui";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-danger">Error</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-muted">The problem has been logged. Your investigation and payments are safe on our servers.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button onClick={reset} className={btnClass()}>
          Try again
        </button>
        <Link href="/" className={btnClass({ variant: "secondary" })}>
          Home
        </Link>
      </div>
    </div>
  );
}
