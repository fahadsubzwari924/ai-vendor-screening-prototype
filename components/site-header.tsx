import Link from "next/link";
import { Suspense } from "react";
import { DemoBadge } from "@/components/demo-badge";
import { NotificationBell, NotificationBellShell } from "@/components/notification-bell";
import { HEADER_LINE, PRODUCT_NAME } from "@/lib/brand";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-h-11 items-center gap-2 font-display text-lg font-bold text-text">
            <span aria-hidden className="grid size-8 place-items-center rounded-md bg-accent text-accent-contrast">
              <svg viewBox="0 0 20 20" fill="none" className="size-4">
                <circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="2" />
                <path d="M12.5 12.5l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            {PRODUCT_NAME}
          </Link>
          <Suspense fallback={<NotificationBellShell />}>
            <NotificationBell />
          </Suspense>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-sm text-muted">{HEADER_LINE}</p>
          <DemoBadge />
        </div>
      </div>
    </header>
  );
}
