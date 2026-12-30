"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MatchDecision, Vendor } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import {
  SAMPLE_NOTE,
  SUMMARY_LABEL,
  decisionText,
  matchQuestion,
  newsCountText,
  nextStepText,
  registryLines,
  sanctionsLines,
} from "@/lib/report-text";
import { request } from "@/lib/request";
import { ErrorPanel, PageHeading, RiskChip, Spinner, btnPrimary, btnSecondary, linkStyle } from "@/components/ui";

type Report = { vendor: Vendor; nextCheck: string };
type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; data: Report };

function Card({ title, children, id }: { title: string; children: React.ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="rounded-lg border border-border bg-surface p-4 sm:p-6">
      <h2 id={id} className="font-display text-lg font-semibold">
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-2 text-sm">{children}</div>
    </section>
  );
}

export function ReportView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [state, setState] = useState<State>({ kind: "loading" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const savingRef = useRef(false);
  const decisionRef = useRef<HTMLParagraphElement>(null);
  const focusDecision = useRef(false);

  // After an answer the buttons go away; move keyboard focus to the answer line.
  useEffect(() => {
    if (focusDecision.current && decisionRef.current) {
      focusDecision.current = false;
      decisionRef.current.focus();
    }
  });

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    const res = await request<Report>(`/api/vendors/${encodeURIComponent(id)}`, "We couldn't load this report. Please try again.");
    if (res.ok) setState({ kind: "ready", data: res.data });
    else if (res.status === 404) setState({ kind: "missing" });
    else setState({ kind: "error", message: res.message });
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(decision: MatchDecision) {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(null);
    const res = await request<Report>(`/api/vendors/${encodeURIComponent(id)}/match`, "We couldn't save your answer. Please try again.", {
      method: "POST",
      body: { decision },
    });
    if (res.ok) {
      focusDecision.current = true;
      setState({ kind: "ready", data: res.data });
    }
    else setSaveError(res.message);
    savingRef.current = false;
    setSaving(false);
  }

  const back = (
    <Link href="/" className={`${linkStyle} w-fit text-sm`}>
      Back to your vendors
    </Link>
  );

  if (state.kind === "loading")
    return (
      <div className="flex flex-col gap-6">
        {back}
        <div className="rounded-lg border border-border bg-surface p-6">
          <Spinner label="Loading the report" />
        </div>
      </div>
    );

  if (state.kind === "missing")
    return (
      <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-surface p-6">
        <PageHeading>We couldn&apos;t find that vendor.</PageHeading>
        <Link href="/" className={btnPrimary}>
          Back to your vendors
        </Link>
      </div>
    );

  if (state.kind === "error")
    return (
      <div className="flex flex-col gap-6">
        {back}
        <ErrorPanel message={state.message} onRetry={() => void load()} />
      </div>
    );

  const { vendor: v, nextCheck } = state.data;
  const s = v.sanctions;
  const decided = decisionText(v);

  return (
    <div className="flex flex-col gap-6">
      {back}

      <section className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-4 sm:p-6">
        <div className="min-w-0">
          <p className="text-sm text-muted">Vendor screening report</p>
          <PageHeading className="mt-1">{v.name}</PageHeading>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-muted">Country</dt>
              <dd>{v.country}</dd>
            </div>
            <div className="flex min-w-0 gap-1.5">
              <dt className="shrink-0 text-muted">Registration number</dt>
              <dd dir="auto" className="break-all">{v.registrationNumber || "Not provided"}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted">Last checked</dt>
              <dd className="tabular-nums">{formatDate(v.lastChecked)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-muted">Risk level</span>
              <RiskChip level={v.riskLevel} size="lg" />
            </div>
            <p className="text-base">
              <span className="font-semibold">What to do next: </span>
              {nextStepText(v, nextCheck)}
            </p>
          </div>
          <a href={`/api/vendors/${encodeURIComponent(v.id)}/pdf`} download className={`${btnPrimary} shrink-0`}>
            <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-4">
              <path d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5M4 15.5h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download PDF report
          </a>
        </div>
      </section>

      <section aria-labelledby="summary-heading" className="rounded-lg border border-border bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="summary-heading" className="font-display text-lg font-semibold">
            Summary
          </h2>
          <span className="rounded-sm border border-border bg-ground px-2 py-0.5 text-xs font-medium text-muted">
            {SUMMARY_LABEL[v.summary.mode]}
          </span>
        </div>
        <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5">
          {v.summary.points.map((p, i) => (
            <li key={i} dir="auto" className="break-words">
              {p}
            </li>
          ))}
        </ul>
        {v.summary.mode === "sample" && <p className="mt-3 text-xs text-muted">{SAMPLE_NOTE}</p>}
      </section>

      {s.result === "possible" && (
        <section
          aria-labelledby="match-heading"
          className={`rounded-lg border-2 p-4 sm:p-6 ${decided ? "border-border bg-surface" : "border-warning/40 bg-warning/5"}`}
        >
          <h2 id="match-heading" className="font-display text-lg font-semibold">
            {decided ? "Possible match: checked" : "Possible match: please check"}
          </h2>
          <p className="mt-2 break-words">{decided ? sanctionsLines(v)[0] : matchQuestion(v)}</p>
          {decided ? (
            <p ref={decisionRef} tabIndex={-1} className="mt-3 font-medium">
              {decided}
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={saving} onClick={() => void decide("not_same")} className={btnSecondary}>
                Not the same company
              </button>
              <button type="button" disabled={saving} onClick={() => void decide("same")} className={btnSecondary}>
                Same company
              </button>
            </div>
          )}
          {saveError && (
            <p role="alert" className="mt-3 text-sm font-medium text-danger">
              {saveError}
            </p>
          )}
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Sanctions and watchlists" id="sanctions-heading">
          {sanctionsLines(v).map((l) => (
            <p key={l} className={`break-words ${s.result === "confirmed" || s.decision === "same" ? "font-medium text-danger" : ""}`}>
              {l}
            </p>
          ))}
        </Card>
        <Card title="Company registry" id="registry-heading">
          {registryLines(v).map((l) => (
            <p key={l} dir="auto" className={`break-words ${l.startsWith("Status:") && v.registry.status !== "Active" ? "font-medium text-warning" : ""}`}>
              {l}
            </p>
          ))}
        </Card>
        <Card title="News and media" id="news-heading">
          <p className="text-muted">{newsCountText(v)}</p>
          {v.news.length > 0 && (
            <ul className="flex flex-col gap-3">
              {v.news.map((n) => (
                <li key={n.headline} className="flex flex-col gap-0.5">
                  <span className="font-medium break-words">{n.headline}</span>
                  <span className="text-xs text-muted">
                    {n.source}, {formatDate(n.date)}
                  </span>
                  {n.negative && (
                    <span className="w-fit rounded-sm border border-warning/30 bg-warning/10 px-1.5 py-0.5 text-xs font-semibold text-warning">
                      Marked for your review
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Check history" id="history-heading">
        <ul className="flex flex-col divide-y divide-border">
          {v.history.map((h, i) => (
            <li key={i} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:gap-4">
              <span className="w-28 shrink-0 tabular-nums text-muted">{formatDate(h.date)}</span>
              <RiskChip level={h.riskLevel} />
              <span className="break-words">{h.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
