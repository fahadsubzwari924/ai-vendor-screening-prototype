import type { NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { RISK_LABEL, type RiskLevel, type Vendor } from "@/lib/demo-data";
import { compactDate, formatDate } from "@/lib/format";
import { PRODUCT_NAME } from "@/lib/brand";
import {
  SAMPLE_NOTE,
  SUMMARY_LABEL,
  decisionText,
  newsCountText,
  nextStepText,
  registryLines,
  sanctionsLines,
} from "@/lib/report-text";
import { nextCheckDate, storeFor } from "@/lib/store";

// GET /api/vendors/V-001/pdf -> the report as an A4 PDF (pdf-lib, pure JavaScript, no browser).
// File name: vendor-report-<id>-<yyyymmdd>.pdf, the date being the report's last check.

const A4 = { w: 595.28, h: 841.89 };
const M = 50;
const INK = rgb(0.102, 0.125, 0.173);
const MUTED = rgb(0.33, 0.37, 0.44);
const ACCENT = rgb(0.118, 0.302, 0.549);
const LINE = rgb(0.886, 0.902, 0.925);
const RISK_COLOR: Record<RiskLevel, RGB> = {
  clear: rgb(0.122, 0.478, 0.302),
  review: rgb(0.604, 0.357, 0),
  high: rgb(0.706, 0.137, 0.094),
};

class Writer {
  page!: PDFPage;
  y = 0;
  pages = 0;
  private safe = new Map<string, boolean>();

  constructor(
    private doc: PDFDocument,
    private font: PDFFont,
    private bold: PDFFont,
  ) {
    this.newPage();
  }

  newPage() {
    this.page = this.doc.addPage([A4.w, A4.h]);
    this.pages += 1;
    this.y = A4.h - M;
  }

  ensure(h: number) {
    if (this.y - h < M + 30) this.newPage();
  }

  // The standard PDF fonts only cover Western characters; anything else prints as "?".
  clean(text: string): string {
    let out = "";
    for (const ch of text.replace(/[\r\n\t]+/g, " ")) {
      let ok = this.safe.get(ch);
      if (ok === undefined) {
        try {
          this.font.encodeText(ch);
          this.bold.encodeText(ch);
          ok = true;
        } catch {
          ok = false;
        }
        this.safe.set(ch, ok);
      }
      out += ok ? ch : "?";
    }
    return out;
  }

  wrap(text: string, size: number, font: PDFFont, width: number): string[] {
    const lines: string[] = [];
    let line = "";
    for (const word of this.clean(text).split(" ")) {
      // Break words longer than the line (for example a very long name with no spaces).
      let w = word;
      while (font.widthOfTextAtSize(w, size) > width) {
        let cut = w.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > width) cut -= 1;
        if (line) {
          lines.push(line);
          line = "";
        }
        lines.push(w.slice(0, cut));
        w = w.slice(cut);
      }
      const next = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(next, size) > width && line) {
        lines.push(line);
        line = w;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  text(text: string, opts: { size?: number; bold?: boolean; color?: RGB; indent?: number; gap?: number } = {}) {
    const size = opts.size ?? 10.5;
    const font = opts.bold ? this.bold : this.font;
    const x = M + (opts.indent ?? 0);
    const lh = size * 1.4;
    for (const line of this.wrap(text, size, font, A4.w - M - x)) {
      this.ensure(lh);
      this.page.drawText(line, { x, y: this.y - size, size, font, color: opts.color ?? INK });
      this.y -= lh;
    }
    this.y -= opts.gap ?? 0;
  }

  bullet(text: string, opts: { color?: RGB } = {}) {
    const size = 10.5;
    this.ensure(size * 1.4);
    this.page.drawText("-", { x: M + 4, y: this.y - size, size, font: this.font, color: opts.color ?? INK });
    this.text(text, { indent: 16, color: opts.color });
  }

  heading(text: string) {
    this.y -= 10;
    this.ensure(40);
    this.page.drawLine({ start: { x: M, y: this.y }, end: { x: A4.w - M, y: this.y }, thickness: 0.8, color: LINE });
    this.y -= 12;
    this.text(text, { size: 13, bold: true, gap: 4 });
  }
}

async function buildPdf(v: Vendor, nextCheck: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Vendor screening report: ${v.name}`);
  doc.setAuthor(PRODUCT_NAME);
  doc.setCreator(PRODUCT_NAME);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = new Writer(doc, font, bold);

  w.text(PRODUCT_NAME, { size: 11, bold: true, color: ACCENT });
  w.text("Vendor screening report", { size: 10, color: MUTED, gap: 10 });
  w.text(v.name, { size: 18, bold: true, gap: 6 });
  w.text(`Country: ${v.country}`, { color: MUTED });
  w.text(`Registration number: ${v.registrationNumber || "Not provided"}`, { color: MUTED });
  w.text(`Last checked: ${formatDate(v.lastChecked)}    Report ID: ${v.id}`, { color: MUTED, gap: 8 });

  w.text(`Risk level: ${RISK_LABEL[v.riskLevel]}`, { size: 14, bold: true, color: RISK_COLOR[v.riskLevel] });
  w.text(`What to do next: ${nextStepText(v, nextCheck)}`, { gap: 2 });

  w.heading("Summary");
  w.text(v.summary.mode === "ai" ? SUMMARY_LABEL.ai : `${SUMMARY_LABEL.sample} (${SAMPLE_NOTE})`, {
    size: 9.5,
    color: MUTED,
    gap: 4,
  });
  v.summary.points.forEach((p) => w.bullet(p));

  if (v.sanctions.result === "possible") {
    w.heading(v.sanctions.decision ? "Possible match: checked" : "Possible match: please check");
    w.text(`Similar name on a sanctions list: ${v.sanctions.matchName} (${v.sanctions.matchCountry})`);
    w.text(decisionText(v) ?? "Nobody has checked this match yet. Open the report in your dashboard to answer.");
  }

  w.heading("Sanctions and watchlists");
  sanctionsLines(v).forEach((l) => w.text(l));

  w.heading("Company registry");
  registryLines(v).forEach((l) => w.text(l));

  w.heading("News and media");
  w.text(newsCountText(v), { color: MUTED, gap: 4 });
  for (const n of v.news) {
    w.bullet(`${n.headline} (${n.source}, ${formatDate(n.date)})${n.negative ? ". Marked for your review." : ""}`, {
      color: n.negative ? RISK_COLOR.review : INK,
    });
  }

  w.heading("Check history");
  for (const h of v.history) w.bullet(`${formatDate(h.date)}: ${RISK_LABEL[h.riskLevel]}. ${h.note}`);

  const footer = "Demo data: not connected to live systems. Sources in this report are sample data.";
  doc.getPages().forEach((p, i, all) => {
    p.drawText(footer, { x: M, y: 28, size: 8, font, color: MUTED });
    const label = `Page ${i + 1} of ${all.length}`;
    p.drawText(label, { x: A4.w - M - font.widthOfTextAtSize(label, 8), y: 28, size: 8, font, color: MUTED });
  });

  return doc.save();
}

export async function GET(req: NextRequest, ctx: RouteContext<"/api/vendors/[id]/pdf">) {
  const { id } = await ctx.params;
  const s = storeFor(req);
  const vendor = s.vendors.find((v) => v.id === id);
  if (!vendor) return Response.json({ message: "We couldn't find that vendor." }, { status: 404 });

  const bytes = await buildPdf(vendor, nextCheckDate(s));
  const filename = `vendor-report-${vendor.id}-${compactDate(vendor.lastChecked)}.pdf`;
  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
