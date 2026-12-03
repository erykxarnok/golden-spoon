"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Arrow, Button, btnClass, cx } from "./ui";
import { Field, inputCls } from "./form-field";
import { ENQUIRY_SERVICES, enquirySchema, fieldErrors } from "@/lib/validation";
import { SERVICE_LABELS } from "@/lib/services";

type Fields = { name: string; email: string; company: string; website: string; service: string; message: string };

const knownService = (s: string | null | undefined) => (s && (ENQUIRY_SERVICES as readonly string[]).includes(s) ? s : "");

/** The form with the service from `?service=` preselected. Needs a <Suspense> boundary on static pages. */
export function EnquiryFormFromUrl({ checkOpen }: { checkOpen?: boolean }) {
  return <EnquiryForm initialService={useSearchParams().get("service") ?? ""} checkOpen={checkOpen} />;
}

/** `checkOpen`: whether the free AI check can run, to suggest it after sending. */
export function EnquiryForm({ initialService = "", checkOpen = true }: { initialService?: string; checkOpen?: boolean }) {
  const [f, setF] = useState<Fields>({ name: "", email: "", company: "", website: "", service: knownService(initialService), message: "" });
  // A "Request a proposal" link on the same page changes ?service= without remounting the form: keep what was typed.
  useEffect(() => {
    const s = knownService(initialService);
    if (s) setF((p) => ({ ...p, service: s }));
  }, [initialService]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: keyof Fields, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const trap = e.currentTarget.elements.namedItem("ref_code") as HTMLInputElement | null;
    const payload = { ...f, ref_code: trap?.value ?? "" };
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error);
      setErrors(fe);
      setFormError("Please fix the highlighted fields.");
      document.getElementById(`enq-${Object.keys(fe)[0]}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error ?? "Something went wrong. Please try again.");
        setState("idle");
        return;
      }
      setState("sent");
    } catch {
      setFormError("We could not reach the server. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-[24px] bg-[#e9fbf1] p-6 text-center sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-ink text-white" aria-hidden>
          <svg viewBox="0 0 12 12" className="size-4">
            <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.025em]">Thanks, {f.name.split(" ")[0]}. We have your enquiry.</h3>
        {checkOpen ? (
          <>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              We’ll reply to {f.email}. In the meantime, the free AI visibility check shows where you stand today, and gives us something concrete to discuss.
            </p>
            <Link href={f.website ? `/investigate?url=${encodeURIComponent(f.website)}` : "/investigate"} className={btnClass({ className: "mt-6" })}>
              Run the free check <Arrow />
            </Link>
          </>
        ) : (
          <>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">We’ll reply to {f.email}. In the meantime, the methodology explains how we measure what AI recommends.</p>
            <Link href="/methodology" className={btnClass({ variant: "secondary", className: "mt-6" })}>
              Read the methodology
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="rounded-[18px] border border-danger/40 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
          {formError}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="enq-name" label="Your name" error={errors.name}>
          <input id="enq-name" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={Boolean(errors.name)} className={inputCls(errors.name)} required />
        </Field>
        <Field id="enq-email" label="Work email" error={errors.email}>
          <input id="enq-email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={Boolean(errors.email)} className={inputCls(errors.email)} required />
        </Field>
        <Field id="enq-company" label="Company" error={errors.company}>
          <input id="enq-company" autoComplete="organization" value={f.company} onChange={(e) => set("company", e.target.value)} aria-invalid={Boolean(errors.company)} className={inputCls(errors.company)} required />
        </Field>
        <Field id="enq-website" label="Website" optional error={errors.website}>
          <input id="enq-website" inputMode="url" autoComplete="url" placeholder="yourcompany.com" value={f.website} onChange={(e) => set("website", e.target.value)} aria-invalid={Boolean(errors.website)} className={inputCls(errors.website)} />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-2 font-display text-[14.5px] font-bold tracking-[-0.01em] text-fg">What are you interested in?</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-invalid={Boolean(errors.service)}>
          {ENQUIRY_SERVICES.map((s, i) => (
            <button
              key={s}
              id={i === 0 ? "enq-service" : undefined}
              type="button"
              role="radio"
              aria-checked={f.service === s}
              onClick={() => set("service", s)}
              className={cx(
                "rounded-full border-2 px-4 py-2 font-display text-[14px] font-semibold transition-[background-color,border-color,color,scale] duration-150 active:scale-[0.97]",
                f.service === s ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-muted hover:border-[#bdbdb8] hover:text-fg",
              )}
            >
              {SERVICE_LABELS[s]}
            </button>
          ))}
        </div>
        {errors.service && (
          <p className="mt-1.5 text-sm text-danger" role="alert">
            {errors.service}
          </p>
        )}
      </fieldset>
      <Field id="enq-message" label="What would you like to achieve?" hint="Your market, competitors you worry about, and what “success” would look like." error={errors.message}>
        <textarea id="enq-message" rows={5} maxLength={3000} value={f.message} onChange={(e) => set("message", e.target.value)} aria-invalid={Boolean(errors.message)} className={cx(inputCls(errors.message), "resize-y")} required />
      </Field>
      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="enq-ref">Reference code</label>
        <input id="enq-ref" name="ref_code" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-subtle">
          We use these details only to reply to your enquiry. See the{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
            privacy policy
          </Link>
          .
        </p>
        <Button type="submit" size="lg" disabled={state === "sending"} className="flex-none">
          {state === "sending" ? (
            "Sending…"
          ) : (
            <>
              Send enquiry <Arrow />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
