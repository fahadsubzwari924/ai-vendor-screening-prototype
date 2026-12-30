import type { Findings, RiskLevel } from "@/lib/demo-data";

// Risk level comes from plain rules, never from the AI.
//   High risk:     the company is on a sanctions list (confirmed listing, or a person marked a possible match "Same company").
//   Review needed: an undecided possible match, any news story marked negative, or a registry status other than Active.
//   Clear:         otherwise.
export function riskLevelOf(f: Findings): RiskLevel {
  const s = f.sanctions;
  if (s.result === "confirmed" || (s.result === "possible" && s.decision === "same")) return "high";
  if (s.result === "possible" && !s.decision) return "review";
  if (f.news.some((n) => n.negative)) return "review";
  if (f.registry.status !== "Active") return "review";
  return "clear";
}

export const NEXT_STEP: Record<RiskLevel, string> = {
  clear: "Nothing to do. We'll check this vendor again on",
  review: "Please look at the marked items below.",
  high: "Review the marked items before you continue working with this vendor.",
};
