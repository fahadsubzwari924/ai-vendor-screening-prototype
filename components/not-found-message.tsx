"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeading, btnPrimary } from "@/components/ui";

// The 404 page. Report links for an unknown vendor (/vendors/V-999) say so in plain words.
// The browser address keeps the original path, so the page reads it after loading.
export function NotFoundMessage() {
  const [vendor, setVendor] = useState(false);
  useEffect(() => {
    setVendor(window.location.pathname.startsWith("/vendors/"));
  }, []);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 rounded-lg border border-border bg-surface p-6">
      <p className="font-mono text-sm text-muted">404</p>
      <PageHeading key={vendor ? "v" : "p"}>
        {vendor ? "We couldn't find that vendor." : "We couldn't find that page."}
      </PageHeading>
      <p className="text-muted">
        {vendor
          ? "It may have been removed when the demo was reset, or the link is mistyped."
          : "The link may be old or mistyped."}
      </p>
      <Link href="/" className={btnPrimary}>
        Back to your vendors
      </Link>
    </div>
  );
}
