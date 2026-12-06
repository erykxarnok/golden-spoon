"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from "react";
import { Arrow, Button, cx } from "@/components/ui";
import { Field, inputCls } from "@/components/form-field";
import { INDUSTRIES, fieldErrors, investigationSchema, normalizeUrl } from "@/lib/validation";

const COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Netherlands", "Spain", "Italy", "India", "Singapore", "United Arab Emirates", "Brazil", "Mexico", "South Africa", "Global"];

type Fields = { websiteUrl: string; businessName: string; industry: string; country: string; description: string };
const EMPTY: Fields = { websiteUrl: "", businessName: "", industry: "", country: "", description: "" };

export function InvestigationForm() {
  const router = useRouter();
  const [f, setF] = useState<Fields>(EMPTY);
  // The page is static, so `?url=` (from the home page or the footer) is read here, once, after hydration.
  // Reading it with useSearchParams would make React render the whole form a second time on the client.
  useEffect(() => {
    const url = new URLSearchParams(window.location.search).get("url")?.trim().slice(0, 2048);
    if (url) setF((p) => (p.websiteUrl ? p : { ...p, websiteUrl: url }));
  }, []);
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [compDraft, setCompDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Name guessed from the domain. Selected on focus so typing replaces it instead of appending to it.
  const suggestedName = useRef("");

  const set = (k: keyof Fields, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validateOne = (k: keyof Fields) => {
    const r = investigationSchema.safeParse({ ...f, competitors });
    const errs = r.success ? {} : fieldErrors(r.error);
    setErrors((e) => ({ ...e, [k]: f[k] ? errs[k] ?? "" : e[k] ?? "" }));
  };

  const addCompetitor = () => {
    const parts = compDraft.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setCompetitors((c) => [...new Set([...c, ...parts])].slice(0, 10));
    setCompDraft("");
  };
  const onCompKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCompetitor();
    } else if (e.key === "Backspace" && !compDraft && competitors.length) {
      setCompetitors((c) => c.slice(0, -1));
    }
  };

  const suggestName = () => {
    if (f.businessName) return;
    const u = normalizeUrl(f.websiteUrl);
    if (!u) return;
    const host = new URL(u).hostname;
    if (/^[\d.:[\]]+$/.test(host)) return;
    const stem = host.replace(/^www\./, "").split(".")[0];
    if (!stem) return;
    suggestedName.current = stem.charAt(0).toUpperCase() + stem.slice(1);
    set("businessName", suggestedName.current);
  };

  const selectSuggestion = (e: FocusEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    // Next frame: the suggestion from the URL field's blur may render just after this focus.
    requestAnimationFrame(() => {
      if (suggestedName.current && el.value === suggestedName.current) el.select();
    });
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const allComps = compDraft.trim() ? [...new Set([...competitors, ...compDraft.split(",").map((s) => s.trim()).filter(Boolean)])] : competitors;
    // Honeypot is read from the DOM: bots fill inputs directly, which never updates React state.
    const trap = (e.currentTarget as HTMLFormElement).elements.namedItem("ref_code") as HTMLInputElement | null;
    const payload = { ...f, competitors: allComps, ref_code: trap?.value ?? "" };
    const parsed = investigationSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setFormError("Please fix the highlighted fields.");
      const first = Object.keys(fieldErrors(parsed.error))[0];
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/investigations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      if (!data.token) {
        setFormError("Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/i/${data.token}`);
    } catch {
      setFormError("We could not reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  const descLen = f.description.trim().length;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError && (
        <div role="alert" className="rounded-[12px] border border-danger/40 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
          {formError}
        </div>
      )}

      <Field id="websiteUrl" label="Website" hint="Your homepage. We read it, and the pages your robots.txt allows, to understand what you sell." error={errors.websiteUrl}>
        <input
          id="websiteUrl"
          inputMode="url"
          autoComplete="url"
          placeholder="yourcompany.com"
          value={f.websiteUrl}
          onChange={(e) => set("websiteUrl", e.target.value)}
          onBlur={() => {
            validateOne("websiteUrl");
            suggestName();
          }}
          aria-invalid={Boolean(errors.websiteUrl)}
          aria-describedby={errors.websiteUrl ? "websiteUrl-error" : "websiteUrl-hint"}
          className={inputCls(errors.websiteUrl)}
          required
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="businessName" label="Business name" error={errors.businessName}>
          <input id="businessName" onFocus={selectSuggestion} autoComplete="organization" placeholder="Acme Inc." value={f.businessName} onChange={(e) => set("businessName", e.target.value)} onBlur={() => validateOne("businessName")} aria-invalid={Boolean(errors.businessName)} className={inputCls(errors.businessName)} required />
        </Field>
        <Field id="industry" label="Industry" error={errors.industry}>
          <div className="relative">
          <select id="industry" value={f.industry} onChange={(e) => set("industry", e.target.value)} onBlur={() => validateOne("industry")} aria-invalid={Boolean(errors.industry)} className={cx(inputCls(errors.industry), "appearance-none pr-11", !f.industry && "text-subtle")} required>
            <option value="" disabled>
              Select…
            </option>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden>
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          </div>
        </Field>
      </div>

      <Field id="country" label="Target country" hint="Where your buyers are. Use “Global” if you sell everywhere." error={errors.country}>
        <input id="country" list="country-list" autoComplete="country-name" placeholder="United States" value={f.country} onChange={(e) => set("country", e.target.value)} onBlur={() => validateOne("country")} aria-invalid={Boolean(errors.country)} className={inputCls(errors.country)} required />
        <datalist id="country-list">
          {COUNTRIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>

      <Field id="competitors" label="Competitors you know about" optional hint="Names or websites. Press Enter or comma to add. We also find competitors in the AI answers." error={errors.competitors}>
        <div className={cx(inputCls(errors.competitors), "flex flex-wrap items-center gap-2 py-2")}>
          {competitors.map((c) => (
            <span key={c} className="inline-flex items-center gap-1 rounded-full bg-pill py-1 pl-3 pr-1 text-sm font-medium">
              {c}
              <button type="button" onClick={() => setCompetitors((l) => l.filter((x) => x !== c))} className="grid size-6 place-items-center rounded-full text-subtle hover:bg-surface-3 hover:text-fg" aria-label={`Remove ${c}`}>
                ×
              </button>
            </span>
          ))}
          <input
            id="competitors"
            value={compDraft}
            onChange={(e) => setCompDraft(e.target.value)}
            onKeyDown={onCompKey}
            onBlur={addCompetitor}
            placeholder={competitors.length ? "" : "e.g. HubSpot, pipedrive.com"}
            className="min-w-[8rem] flex-1 bg-transparent py-1 text-[16px] placeholder:text-subtle focus:outline-none"
            disabled={competitors.length >= 10}
          />
        </div>
      </Field>

      <Field id="description" label="What does your business do?" hint={`Who you serve and what you sell. ${descLen < 20 ? `${20 - descLen} more characters needed.` : `${descLen}/1500`}`} error={errors.description}>
        <textarea id="description" rows={4} maxLength={1500} placeholder="We help B2B SaaS companies automate customer onboarding with…" value={f.description} onChange={(e) => set("description", e.target.value)} onBlur={() => validateOne("description")} aria-invalid={Boolean(errors.description)} className={cx(inputCls(errors.description), "resize-y")} required />
      </Field>

      {/*
        Honeypot for bots. No visible text, hidden with inline styles (works even if CSS fails),
        skipped by keyboard and screen readers, and ignored by password managers.
      */}
      <input
        type="text"
        name="ref_code"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        data-1p-ignore
        data-lpignore="true"
        defaultValue=""
        style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}
      />

      <div className="border-t border-line pt-7">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
          {submitting ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
              Starting investigation…
            </>
          ) : (
            <>Start free investigation <Arrow /></>
          )}
        </Button>
        <p className="mt-3 text-xs text-subtle">
          We read publicly accessible pages of your website. Paid reports also read public pages of competitors that AI answers cite or that you list. We never log in or bypass access restrictions. See our{" "}
          <a href="/methodology" className="underline underline-offset-2 hover:text-fg">methodology</a>. By continuing you agree to our <a href="/terms" className="underline underline-offset-2 hover:text-fg">terms</a> and{" "}
          <a href="/privacy" className="underline underline-offset-2 hover:text-fg">privacy policy</a>.
        </p>
      </div>
    </form>
  );
}
