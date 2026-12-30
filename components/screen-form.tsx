"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { COUNTRIES, sampleVendors } from "@/lib/demo-data";
import { request } from "@/lib/request";
import { validateScreening, type FieldErrors, type ScreeningForm } from "@/lib/validation";
import { PageHeading, btnPrimary, btnSecondary, linkStyle } from "@/components/ui";

const STEPS = [
  "Checking sanctions and watchlists",
  "Checking the company registry",
  "Reading the news",
  "Writing your summary",
];
const STEP_MS = 700;

const empty: ScreeningForm = { name: "", country: "", registrationNumber: "" };

const field =
  "h-11 w-full rounded-md border bg-surface px-3 text-base text-text placeholder:text-muted sm:text-sm";

export function ScreenForm() {
  const router = useRouter();
  const [form, setForm] = useState<ScreeningForm>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [stepsDone, setStepsDone] = useState(-1); // -1: steps hidden
  const [problem, setProblem] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<{ message: string; vendorId: string } | null>(null);
  const pendingRef = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  function set<K extends keyof ScreeningForm>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function fillSample(i: number) {
    const s = sampleVendors[i];
    setForm({ name: s.name, country: s.country, registrationNumber: s.registrationNumber });
    setErrors({});
    setProblem(null);
    setDuplicate(null);
  }

  function stopSteps() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pendingRef.current) return;
    setProblem(null);
    setDuplicate(null);

    // Read the fields from the DOM too, so a value set from outside React is still checked.
    const current: ScreeningForm = {
      name: nameRef.current?.value ?? form.name,
      country: countryRef.current?.value ?? form.country,
      registrationNumber: form.registrationNumber,
    };
    const found = validateScreening(current);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (found.name) nameRef.current?.focus();
      else if (found.country) countryRef.current?.focus();
      return;
    }

    pendingRef.current = true;
    setPending(true);
    setStepsDone(0);
    timer.current = setInterval(() => setStepsDone((n) => Math.min(n + 1, STEPS.length - 1)), STEP_MS);
    const started = Date.now();

    const res = await request<{ id: string }>("/api/screenings", "We couldn't run the screening. Please try again.", {
      method: "POST",
      body: current,
    });

    if (res.ok) {
      // Let the steps finish so the person sees each check tick.
      const minTime = STEP_MS * (STEPS.length - 1) + 300;
      const wait = Math.max(0, minTime - (Date.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      stopSteps();
      setStepsDone(STEPS.length);
      router.push(`/vendors/${res.data.id}`);
      // Next keeps this page in memory after leaving it; start clean if the person comes back.
      setTimeout(() => {
        setForm(empty);
        setStepsDone(-1);
        pendingRef.current = false;
        setPending(false);
      }, 1000);
      return;
    }

    stopSteps();
    setStepsDone(-1);
    pendingRef.current = false;
    setPending(false);
    if (res.status === 409) {
      // The API sends the existing vendor's id with the 409.
      const id = typeof res.body?.vendorId === "string" ? res.body.vendorId : "";
      setDuplicate({ message: res.message, vendorId: id });
    } else if (res.status === 400) {
      const server = validateScreening(current);
      setErrors(Object.keys(server).length ? server : { name: res.message });
    } else {
      setProblem(res.message);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href="/" className={`${linkStyle} w-fit text-sm`}>
        Back to your vendors
      </Link>
      <div>
        <PageHeading>Screen a new vendor</PageHeading>
        <p className="mt-2 text-muted">
          Enter the company&apos;s details. We check sanctions lists and watchlists, the company registry and the news,
          then write your report.
        </p>
      </div>

      <section aria-labelledby="samples-heading" className="rounded-lg border border-border bg-surface p-4 sm:p-6">
        <h2 id="samples-heading" className="font-display text-base font-semibold">
          No vendor in mind? Try one of ours
        </h2>
        <div className="mt-3 flex flex-col gap-2">
          {sampleVendors.map((s, i) => (
            <button
              key={s.name}
              type="button"
              disabled={pending}
              onClick={() => fillSample(i)}
              className={`${btnSecondary} h-auto justify-start py-2 text-left`}
            >
              <span>
                <span className="text-muted">Try a sample vendor: </span>
                <span className="font-semibold">{s.name}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-4 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-semibold">
            Company name
          </label>
          <input
            id="name"
            ref={nameRef}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="organization"
            dir="auto"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={`${field} ${errors.name ? "border-danger" : "border-border"}`}
          />
          {errors.name && (
            <p id="name-error" className="text-sm font-medium text-danger">
              {errors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="country" className="text-sm font-semibold">
            Country
          </label>
          <div className="relative">
            <select
              id="country"
              ref={countryRef}
              value={form.country}
              onChange={(e) => set("country", e.target.value)}
              aria-invalid={errors.country ? true : undefined}
              aria-describedby={errors.country ? "country-error" : undefined}
              className={`${field} appearance-none pr-10 ${errors.country ? "border-danger" : "border-border"} ${form.country ? "" : "text-muted"}`}
            >
              <option value="">Choose a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c} className="text-text">
                  {c}
                </option>
              ))}
            </select>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            >
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          {errors.country && (
            <p id="country-error" className="text-sm font-medium text-danger">
              {errors.country}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg" className="text-sm font-semibold">
            Registration number <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="reg"
            value={form.registrationNumber}
            onChange={(e) => set("registrationNumber", e.target.value)}
            dir="auto"
            aria-describedby="reg-help"
            aria-invalid={errors.registrationNumber ? true : undefined}
            className={`${field} ${errors.registrationNumber ? "border-danger" : "border-border"}`}
          />
          <p id="reg-help" className="text-sm text-muted">
            ABN, company number or similar. It helps us find the right company.
          </p>
          {errors.registrationNumber && <p className="text-sm font-medium text-danger">{errors.registrationNumber}</p>}
        </div>

        {problem && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 p-3 text-sm font-medium text-danger">
            {problem}
          </p>
        )}

        {duplicate && (
          <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-border bg-ground p-3 text-sm">
            <span className="font-medium" dir="auto">
              {duplicate.message}
            </span>
            {duplicate.vendorId && (
              <Link href={`/vendors/${duplicate.vendorId}`} className={linkStyle}>
                Open report
              </Link>
            )}
          </div>
        )}

        <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:w-fit`}>
          {pending ? "Running..." : "Run screening"}
        </button>

        {stepsDone >= 0 && (
          <ol aria-live="polite" className="flex flex-col gap-2 border-t border-border pt-4">
            {STEPS.map((label, i) => {
              const done = i < stepsDone;
              const active = i === stepsDone;
              return (
                <li key={label} className={`flex items-center gap-3 text-sm ${done ? "text-text" : active ? "font-medium text-text" : "text-muted"}`}>
                  {done ? (
                    <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-5 text-success">
                      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M6.5 10.2l2.3 2.3 4.7-4.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : active ? (
                    <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5 animate-spin text-accent">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                      <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <span aria-hidden className="size-5 rounded-full border-2 border-border" />
                  )}
                  <span>
                    {label}
                    {done && <span className="sr-only"> (done)</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </form>
    </div>
  );
}
