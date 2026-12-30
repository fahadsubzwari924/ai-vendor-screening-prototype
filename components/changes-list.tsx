"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { request } from "@/lib/request";
import type { Notification } from "@/lib/store";
import { ErrorPanel, PageHeading, RiskChip, announceNotifications, btnPrimary, btnSecondary } from "@/components/ui";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; items: Notification[] };

export function ChangesList() {
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    const res = await request<{ notifications: Notification[]; unread: number }>(
      "/api/notifications",
      "We couldn't load your notifications. Please try again.",
    );
    if (!res.ok) {
      setState({ kind: "error", message: res.message });
      return;
    }
    setState({ kind: "ready", items: res.data.notifications });
    if (res.data.unread > 0) {
      // Seen now: mark as read so the bell count clears.
      await fetch("/api/notifications", { method: "POST", cache: "no-store" }).catch(() => null);
      announceNotifications();
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <PageHeading>What changed</PageHeading>
        <p className="mt-2 text-muted">
          Changes found by the monthly checks. You only hear about vendors whose risk level changed.
        </p>
      </div>

      {state.kind === "loading" && (
        <ul aria-busy="true" aria-label="Loading notifications" className="flex flex-col gap-3">
          {Array.from({ length: 2 }, (_, i) => (
            <li key={i} className="flex animate-pulse flex-col gap-3 rounded-lg border border-border bg-surface p-5">
              <div className="h-4 w-24 rounded-sm bg-border" />
              <div className="h-4 w-full rounded-sm bg-border" />
              <div className="h-10 w-44 rounded-md bg-border" />
            </li>
          ))}
        </ul>
      )}

      {state.kind === "error" && <ErrorPanel message={state.message} onRetry={() => void load()} />}

      {state.kind === "ready" && state.items.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-surface p-6">
          <p className="font-medium">No changes yet. After each monthly check, changes show up here.</p>
          <Link href="/" className={btnSecondary}>
            Back to your vendors
          </Link>
        </div>
      )}

      {state.kind === "ready" && state.items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {state.items.map((n, i) => (
            <li key={n.id} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <span className="tabular-nums">Monthly check, {formatDate(n.date)}</span>
                {!n.read && (
                  <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 text-xs font-semibold text-accent">New</span>
                )}
              </div>
              <p className="break-words font-medium">{n.text}</p>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <RiskChip level={n.from} />
                <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-4 text-muted">
                  <path d="M4 10h12m0 0l-4-4m4 4l-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="sr-only">changed to</span>
                <RiskChip level={n.to} />
              </div>
              <Link href={`/vendors/${n.vendorId}`} className={`${i === 0 ? btnPrimary : btnSecondary} w-full sm:w-fit`}>
                View updated report
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
