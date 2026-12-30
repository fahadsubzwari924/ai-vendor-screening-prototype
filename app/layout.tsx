import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import { PRODUCT_NAME } from "@/lib/brand";
import "./globals.css";

// Fonts come from npm (@fontsource-variable/<family>), so the build needs no network.
const body = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-brand",
  weight: "100 900",
  display: "swap",
});

const heading = localFont({
  src: "../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-heading-brand",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} | Vendor screening demo`,
  description: "Instant vendor screening, reports and monthly checks, shown with sample data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-ground text-text">
        <SiteHeader />
        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
        <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted">
          {PRODUCT_NAME} demo with sample data. Your changes are kept for this browser until you reset the demo or the server restarts.
        </footer>
      </body>
    </html>
  );
}
