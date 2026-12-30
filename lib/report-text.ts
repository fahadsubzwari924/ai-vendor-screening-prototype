import { RISK_LABEL, type Vendor } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { NEXT_STEP } from "@/lib/risk";

// Report wording shared by the report page and the PDF, so both always say the same thing.

export const SUMMARY_LABEL = {
  ai: "Written by AI from the sources below",
  sample: "Sample AI summary",
} as const;

export const SAMPLE_NOTE = "Sample output shown";

export function nextStepText(v: Pick<Vendor, "riskLevel">, nextCheck: string): string {
  return v.riskLevel === "clear" ? `${NEXT_STEP.clear} ${formatDate(nextCheck)}.` : NEXT_STEP[v.riskLevel];
}

export function decisionText(v: Vendor): string | null {
  const s = v.sanctions;
  if (s.result !== "possible" || !s.decision) return null;
  const when = formatDate(s.decisionDate ?? "");
  return s.decision === "not_same"
    ? `You marked this as not the same company on ${when}.`
    : `You marked this as the same company on ${when}.`;
}

export function matchQuestion(v: Vendor): string {
  const s = v.sanctions;
  return `A similar name is on a sanctions list: ${s.matchName} (${s.matchCountry}). Is it the same company as this vendor?`;
}

export function sanctionsLines(v: Vendor): string[] {
  const s = v.sanctions;
  if (s.result === "confirmed")
    return [`This company's name was added to a government sanctions list on ${formatDate(s.listedOn ?? "")}.`];
  if (s.result === "possible") {
    const lines = [`A similar name is on a sanctions list: ${s.matchName} (${s.matchCountry}).`];
    lines.push(decisionText(v) ?? "Nobody has checked this match yet.");
    return lines;
  }
  return ["We checked sanctions lists, watchlists and lists of people in public office.", "No matches found."];
}

export function registryLines(v: Vendor): string[] {
  const r = v.registry;
  const reg = `Registration number: ${v.registrationNumber || "Not provided"}`;
  if (r.status === "Not found") return ["Status: Not found", reg, ...(r.note ? [r.note] : [])];
  const lines = [`Status: ${r.status}${r.status === "Deregistered" && r.statusDate ? ` since ${formatDate(r.statusDate)}` : ""}`];
  if (r.registeredOn) lines.push(`Registered on ${formatDate(r.registeredOn)} in ${v.country}`);
  lines.push(reg);
  return lines;
}

export function newsCountText(v: Vendor): string {
  if (v.news.length === 0) return "No news stories found";
  const neg = v.news.filter((n) => n.negative).length;
  const total = `${v.news.length} news ${v.news.length === 1 ? "story" : "stories"} found`;
  return neg ? `${total}, ${neg} marked for your review` : `${total}, none negative`;
}

export function riskWord(v: Pick<Vendor, "riskLevel">): string {
  return RISK_LABEL[v.riskLevel];
}
