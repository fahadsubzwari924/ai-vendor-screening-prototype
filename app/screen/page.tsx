import type { Metadata } from "next";
import { ScreenForm } from "@/components/screen-form";
import { PRODUCT_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `Screen a new vendor | ${PRODUCT_NAME}` };

export default function ScreenPage() {
  return <ScreenForm />;
}
