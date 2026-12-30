import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/not-found-message";
import { PRODUCT_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `Not found | ${PRODUCT_NAME}` };

export default function NotFound() {
  return <NotFoundMessage />;
}
