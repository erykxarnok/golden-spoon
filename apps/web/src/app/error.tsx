"use client";

import Link from "next/link";
import { btnClass } from "@/components/ui";
import { ChatBubble } from "@/components/art";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6 sm:py-28">
      <ChatBubble id="err-bubble" className="mx-auto w-24 -rotate-6" />
      <p className="mt-6 inline-flex h-7 -rotate-2 items-center rounded-full bg-danger px-3 font-display text-[12.5px] font-bold text-white">Error</p>
      <h1 className="mt-4 font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.036em]">Something went wrong</h1>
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
