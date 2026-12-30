import type { Metadata } from "next";
import { ChangesList } from "@/components/changes-list";
import { PRODUCT_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `What changed | ${PRODUCT_NAME}` };

export default function ChangesPage() {
  return <ChangesList />;
}
