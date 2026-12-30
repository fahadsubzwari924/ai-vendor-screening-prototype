"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHECK_STEP_MS, CheckOverlay, checkSteps } from "@/components/check-overlay";
import { RISK_LABEL, type RiskLevel } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { request } from "@/lib/request";
import {
  ErrorPanel,
  PageHeading,
  RiskChip,
  RiskIcon,
  announceNotifications,
  btnPrimary,
  btnSecondary,
  linkStyle,
} from "@/components/ui";

type Row = { id: string; name: string; country: string; riskLevel: RiskLevel; lastChecked: string };
type ListData = { vendors: Row[]; nextCheck: string; monthlyCheckRan: boolean; unread: number };
type State = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; data: ListData };
type Notice = { tone: "done" | "info" | "error"; from: "check" | "reset"; text: string; showChanges?: boolean } | null;

const LEVELS: RiskLevel[] = ["clear", "review", "high"];
const countTone: Record<RiskLevel, string> = {
  clear: "text-success",
  review: "text-warning",
  high: "text-danger",
};

export function Dashboard() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<"refresh" | "reset" | null>(null);
  const busyRef = useRef(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const [overlay, setOverlay] = useState<{ steps: string[]; done: number } | null>(null);

  // After the overlay closes, bring the result banner into view and give it focus.
  const justRan = useRef(false);
  useEffect(() => {
    if (notice?.tone === "done" && justRan.current) {
      justRan.current = false;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      bannerRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      bannerRef.current?.focus({ preventScroll: true });
    }
  }, [notice]);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setState({ kind: "loading" });
    const res = await request<ListData>("/api/vendors", "We couldn't load your vendors. Please try again.");
    setState(res.ok ? { kind: "ready", data: res.data } : { kind: "error", message: res.message });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function runMonthlyCheck() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy("refresh");
    setNotice(null);

    // The overlay's steps tick on the client while the real check runs; it closes when both are done.
    const steps = checkSteps(state.kind === "ready" ? state.data.vendors.length : 12);
    setOverlay({ steps, done: 0 });
    const timer = setInterval(
      () => setOverlay((o) => (o ? { ...o, done: Math.min(o.done + 1, o.steps.length - 1) } : o)),
      CHECK_STEP_MS,
    );
    const paced = new Promise((r) => setTimeout(r, CHECK_STEP_MS * (steps.length - 1) + 400));

    const res = await request<{ message: string; changed: number }>(
      "/api/refresh",
      "We couldn't run the monthly check. Please try again.",
      { method: "POST" },
    );
    if (res.ok) {
      await paced;
      clearInterval(timer);
      setOverlay((o) => (o ? { ...o, done: o.steps.length } : o));
      await load(true);
      await new Promise((r) => setTimeout(r, 300));
      setOverlay(null);
      justRan.current = true;
      setNotice({ tone: "done", from: "check", text: res.data.message, showChanges: res.data.changed > 0 });
      announceNotifications();
    } else {
      // Already run, or the server said no: close at once and say so next to the button.
      clearInterval(timer);
      setOverlay(null);
      setNotice({ tone: res.status === 409 ? "info" : "error", from: "check", text: res.message });
    }
    busyRef.current = false;
    setBusy(null);
  }

  async function resetDemo() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy("reset");
    setNotice(null);
    const res = await request<{ vendors: number }>("/api/demo/reset", "We couldn't reset the demo. Please try again.", {
      method: "POST",
    });
    if (res.ok) {
      setQuery("");
      setNotice({ tone: "info", from: "reset", text: "Demo reset. You're back to the 12 sample vendors." });
      announceNotifications();
      await load(true);
    } else {
      setNotice({ tone: "error", from: "reset", text: res.message });
    }
    busyRef.current = false;
    setBusy(null);
  }

  const data = state.kind === "ready" ? state.data : null;
  const q = query.trim().toLowerCase();
  const rows = data ? data.vendors.filter((v) => `${v.name} ${v.country}`.toLowerCase().includes(q)) : [];
  const counts = LEVELS.map((l) => ({ level: l, n: data ? data.vendors.filter((v) => v.riskLevel === l).length : 0 }));

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <PageHeading>Your vendors</PageHeading>
          <p className="mt-2 text-base text-muted">Every vendor you&apos;ve screened, with its latest risk level.</p>
        </div>
        <Link href="/screen" className={`${btnPrimary} shrink-0`}>
          Screen a new vendor
        </Link>
      </section>

      {notice && notice.tone === "done" && (
        <div ref={bannerRef} tabIndex={-1} role="status" className="flex flex-col gap-3 rounded-lg border border-accent/30 bg-accent/5 p-4 outline-none sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-medium">{notice.text}</p>
          {notice.showChanges && (
            <Link href="/changes" className={`${btnSecondary} shrink-0`}>
              See what changed
            </Link>
          )}
        </div>
      )}

      <section
        aria-labelledby="monthly-check-heading"
        className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-accent/10 text-accent">
            <svg viewBox="0 0 20 20" fill="none" className="size-5">
              <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <path d="M3 8.5h14M7 2.5v4M13 2.5v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <h2 id="monthly-check-heading" className="font-display text-base font-semibold">
              Monthly check
            </h2>
            {data && (
              <p className="text-sm text-text">
                Next automatic check:{" "}
                <span className="font-medium whitespace-nowrap tabular-nums">{formatDate(data.nextCheck)}</span>
              </p>
            )}
            <p className="mt-1 text-sm text-muted">
              In the real system the monthly check runs by itself on the 1st of each month. Use this button to see what
              happens.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void runMonthlyCheck()}
          disabled={busy !== null}
          className={`${btnSecondary} w-full shrink-0 border-accent text-accent sm:w-auto`}
        >
          {busy === "refresh" ? "Running..." : "Run next monthly check"}
        </button>
      </section>
      {notice && notice.from === "check" && notice.tone !== "done" && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`-mt-4 text-sm font-medium ${notice.tone === "error" ? "text-danger" : "text-text"}`}
        >
          {notice.text}
        </p>
      )}

      <dl className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Vendors by risk level">
        {counts.map(({ level, n }) => (
          <div key={level} className="rounded-lg border border-border bg-surface p-3 sm:p-5">
            <dt className={`flex items-center gap-1.5 text-sm font-medium ${countTone[level]}`}>
              <RiskIcon level={level} />
              {RISK_LABEL[level]}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {data ? n : <span className="inline-block h-7 w-8 animate-pulse rounded-sm bg-border align-middle" />}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="reports-heading" className="rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:px-6">
          <h2 id="reports-heading" className="font-display text-lg font-semibold">
            Reports {data && <span className="font-sans text-sm font-normal text-muted">({data.vendors.length} vendors)</span>}
          </h2>
          <label className="w-full sm:w-72">
            <span className="sr-only">Search vendors</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vendors"
              className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text placeholder:text-muted"
            />
          </label>
        </div>

        {state.kind === "loading" && (
          <ul aria-busy="true" aria-label="Loading vendors" className="divide-y divide-border">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="flex animate-pulse items-center gap-4 p-4 sm:px-6">
                <div className="h-4 flex-1 rounded-sm bg-border" />
                <div className="hidden h-4 w-24 rounded-sm bg-border sm:block" />
                <div className="h-6 w-28 rounded-sm bg-border" />
              </li>
            ))}
          </ul>
        )}

        {state.kind === "error" && (
          <div className="p-4 sm:p-6">
            <ErrorPanel message={state.message} onRetry={() => void load()} />
          </div>
        )}

        {data && rows.length === 0 && (
          <div className="flex flex-col items-start gap-3 p-6">
            <p className="font-medium" dir="auto">
              No vendors match &ldquo;{query.trim()}&rdquo;. Clear the search or screen a new vendor.
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setQuery("")} className={btnSecondary}>
                Clear search
              </button>
              <Link href="/screen" className={btnSecondary}>
                Screen a new vendor
              </Link>
            </div>
          </div>
        )}

        {data && rows.length > 0 && (
          <>
            <div className="hidden grid-cols-[1fr_10rem_10rem_8rem] gap-4 border-b border-border px-6 py-2 text-xs font-medium text-muted sm:grid">
              <span>Vendor</span>
              <span>Country</span>
              <span>Risk level</span>
              <span>Last checked</span>
            </div>
            <ul className="divide-y divide-border">
              {rows.map((v) => (
                <li
                  key={v.id}
                  className="grid gap-2 p-4 sm:grid-cols-[1fr_10rem_10rem_8rem] sm:items-center sm:gap-4 sm:px-6"
                >
                  <div className="min-w-0">
                    <Link href={`/vendors/${v.id}`} dir="auto" className={`${linkStyle} break-words`}>
                      {v.name}
                    </Link>
                    <p className="text-sm text-muted sm:hidden">{v.country}</p>
                  </div>
                  <span className="hidden text-sm sm:block">{v.country}</span>
                  <RiskChip level={v.riskLevel} />
                  <span className="text-sm text-muted tabular-nums">
                    <span className="sm:hidden">Last checked </span>
                    {formatDate(v.lastChecked)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <aside aria-labelledby="demo-controls" className="rounded-lg border border-dashed border-border bg-ground p-5">
          <h2 id="demo-controls" className="font-display text-base font-semibold">
            Demo controls
          </h2>
          <p className="mt-2 text-sm text-muted">
            Start again from the 12 sample vendors. This clears your screenings, answers and the monthly check.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void resetDemo()} disabled={busy !== null} className={btnSecondary}>
              {busy === "reset" ? "Resetting..." : "Reset demo"}
            </button>
          </div>
          {notice && notice.from === "reset" && notice.tone !== "done" && (
            <p role={notice.tone === "error" ? "alert" : "status"} className={`mt-3 text-sm font-medium ${notice.tone === "error" ? "text-danger" : "text-text"}`}>
              {notice.text}
            </p>
          )}
        </aside>

        <aside aria-labelledby="whats-real" className="rounded-lg border border-border bg-surface p-5">
          <h2 id="whats-real" className="font-display text-base font-semibold">
            What&apos;s real in this demo
          </h2>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-sm text-muted">
            <li>
              <span className="font-medium text-text">Real:</span> the screens, the risk rules, the PDF report and the
              change notifications work as they would in the product.
            </li>
            <li>
              <span className="font-medium text-text">Sample data:</span> sanctions lists, company registries and news
              come from sample data, not live sources. The summary is written by AI when the demo&apos;s AI key is on,
              otherwise you see a sample summary.
            </li>
            <li>
              The monthly check runs from the &ldquo;Run next monthly check&rdquo; button; in the real system it runs by
              itself on the 1st of each month.
            </li>
          </ul>
        </aside>
      </div>

      {overlay && <CheckOverlay steps={overlay.steps} done={overlay.done} />}
    </div>
  );
}
