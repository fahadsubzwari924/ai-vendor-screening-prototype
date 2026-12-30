"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { NOTIFY_EVENT } from "@/components/ui";

// Bell in the header on every page. Shows the unread count and links to /changes.
// It reads /api/notifications without the page's ?simulate= flag, so demo flags
// only affect the page's own data.
export function NotificationBell() {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const body = (await res.json()) as { unread?: number };
      setUnread(typeof body.unread === "number" ? body.unread : 0);
    } catch {
      // keep the last count
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, pathname]);

  useEffect(() => {
    const onChange = () => void load();
    window.addEventListener(NOTIFY_EVENT, onChange);
    return () => window.removeEventListener(NOTIFY_EVENT, onChange);
  }, [load]);

  return <NotificationBellShell unread={unread} />;
}

/** The bell itself; also the fallback while the header streams in. */
export function NotificationBellShell({ unread = 0 }: { unread?: number }) {
  return (
    <Link
      href="/changes"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-text transition hover:border-accent hover:bg-accent/5"
    >
      <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-5">
        <path
          d="M10 2.5a5 5 0 00-5 5v3l-1.5 3h13L15 10.5v-3a5 5 0 00-5-5zM8 15.5a2 2 0 004 0"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="hidden sm:inline">Notifications</span>
      {unread > 0 && (
        <span
          data-bell-count=""
          className="grid min-w-6 place-items-center rounded-sm bg-danger px-1.5 text-xs font-bold text-accent-contrast tabular-nums"
        >
          {unread}
        </span>
      )}
    </Link>
  );
}
