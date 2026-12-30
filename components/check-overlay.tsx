"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Rendered into <body> (portal), outside the inert parts.
// Full-screen "working" overlay for the monthly check. The page behind is dimmed and
// made inert (no clicks, no Tab) while it's open, so the check can't run twice.
// Steps are paced on the client; the parent closes the overlay when both the steps
// and the real /api/refresh call are done.

export const CHECK_STEP_MS = 700;

export function checkSteps(vendorCount: number): string[] {
  return [
    `Checking ${vendorCount} ${vendorCount === 1 ? "vendor" : "vendors"} against sanctions lists`,
    "Looking up company registries",
    "Reading the latest news",
    "Comparing with last month's reports",
    "Writing summaries for vendors that changed",
  ];
}

export function CheckOverlay({ steps, done }: { steps: string[]; done: number }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Focus goes into the dialog; header, main and footer behind it become inert.
  useEffect(() => {
    titleRef.current?.focus();
    const behind = [...document.querySelectorAll<HTMLElement>("body > header, body > main, body > footer")];
    behind.forEach((el) => el.setAttribute("inert", ""));
    return () => behind.forEach((el) => el.removeAttribute("inert"));
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-text/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="check-title"
        aria-describedby="check-help"
        className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-center gap-3">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-6 shrink-0 text-accent motion-safe:animate-spin">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
            <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h2 id="check-title" ref={titleRef} tabIndex={-1} className="font-display text-xl font-semibold outline-none">
            Running this month&apos;s check
          </h2>
        </div>
        <p id="check-help" className="mt-2 text-muted">
          Please wait, this takes a few seconds.
        </p>
        <ol aria-live="polite" className="mt-5 flex flex-col gap-3">
          {steps.map((label, i) => {
            const isDone = i < done;
            const active = i === done;
            return (
              <li
                key={label}
                className={`flex items-center gap-3 text-sm ${isDone ? "text-text" : active ? "font-medium text-text" : "text-muted"}`}
              >
                {isDone ? (
                  <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-5 shrink-0 text-success">
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M6.5 10.2l2.3 2.3 4.7-4.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : active ? (
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-accent motion-safe:animate-spin">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                    <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span aria-hidden className="size-5 shrink-0 rounded-full border-2 border-border" />
                )}
                <span>
                  {label}
                  {isDone && <span className="sr-only"> (done)</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>,
    document.body,
  );
}
