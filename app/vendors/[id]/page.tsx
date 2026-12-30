import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportView } from "@/components/report-view";
import { Spinner } from "@/components/ui";
import { PRODUCT_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `Vendor report | ${PRODUCT_NAME}` };

// Unknown ids never reach this page: proxy.ts answers them with the 404 page.
export default function VendorPage() {
  return (
    <Suspense fallback={<Spinner label="Loading the report" />}>
      <ReportView />
    </Suspense>
  );
}
