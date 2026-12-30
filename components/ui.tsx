"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { RISK_LABEL, type RiskLevel } from "@/lib/demo-data";

// Small shared UI pieces: risk chip, page heading, button styles.

export const NOTIFY_EVENT = "vendorlens:notifications";

export function announceNotifications() {
  window.dispatchEvent(new Event(NOTIFY_EVENT));
}

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-contrast shadow-sm transition hover:bg-accent/85 hover:shadow-md active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none";
export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-text transition hover:border-accent hover:bg-accent/5 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border disabled:hover:bg-surface";
// inline-block + py-1 keeps every text link at least 24 px tall (small text: 20 px line + 8 px).
export const linkStyle = "inline-block py-1 font-medium text-accent underline-offset-4 hover:underline";

const chipTone: Record<RiskLevel, string> = {
  clear: "border-success/30 bg-success/10 text-success",
  review: "border-warning/30 bg-warning/10 text-warning",
  high: "border-danger/30 bg-danger/10 text-danger",
};

export function RiskIcon({ level, className = "size-4 shrink-0" }: { level: RiskLevel; className?: string }) {
  if (level === "clear")
    return (
      <svg aria-hidden viewBox="0 0 20 20" fill="none" className={className}>
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
        <path d="M6.5 10.2l2.3 2.3 4.7-4.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (level === "review")
    return (
      <svg aria-hidden viewBox="0 0 20 20" fill="none" className={className}>
        <path d="M10 2.8l8 14H2l8-14z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10 8v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="10" cy="14.4" r="1" fill="currentColor" />
      </svg>
    );
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M7 2.5h6l4.5 4.5v6L13 17.5H7L2.5 13V7L7 2.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function RiskChip({ level, size = "sm" }: { level: RiskLevel; size?: "sm" | "lg" }) {
  const sz = size === "lg" ? "gap-2 px-3 py-1.5 text-base" : "gap-1.5 px-2 py-0.5 text-sm";
  return (
    <span className={`inline-flex w-fit shrink-0 items-center rounded-sm border font-semibold ${sz} ${chipTone[level]}`}>
      <RiskIcon level={level} className={size === "lg" ? "size-5 shrink-0" : "size-4 shrink-0"} />
      {RISK_LABEL[level]}
    </span>
  );
}

/** Page title that takes keyboard focus when the view opens, so keyboard and screen-reader users land on it. */
export function PageHeading({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1
      ref={ref}
      tabIndex={-1}
      dir="auto"
      className={`font-display text-2xl font-bold tracking-tight break-words outline-none sm:text-3xl ${className}`}
    >
      {children}
    </h1>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-muted">
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 animate-spin" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-danger/30 bg-surface p-6">
      <p className="font-medium text-danger">{message}</p>
      <button type="button" onClick={onRetry} className={btnSecondary}>
        Try again
      </button>
    </div>
  );
}
