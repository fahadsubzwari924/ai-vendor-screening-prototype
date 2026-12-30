import type { NextRequest } from "next/server";
import { DEMO_TODAY, type MatchDecision } from "@/lib/demo-data";
import { riskLevelOf } from "@/lib/risk";
import { nextCheckDate, storeFor } from "@/lib/store";
import { sanctionsPoint } from "@/lib/summary";

// POST /api/vendors/V-004/match {decision: "not_same" | "same"}
// A person answers "is this possible match the same company?". The risk level follows the rules in lib/risk.ts.
export async function POST(req: NextRequest, ctx: RouteContext<"/api/vendors/[id]/match">) {
  const { id } = await ctx.params;
  const body: unknown = await req.json().catch(() => null);
  const decision =
    body && typeof body === "object" && "decision" in body ? (body as { decision: unknown }).decision : null;
  if (decision !== "not_same" && decision !== "same")
    return Response.json({ message: "Choose Not the same company or Same company." }, { status: 400 });

  const s = storeFor(req);
  const vendor = s.vendors.find((v) => v.id === id);
  if (!vendor) return Response.json({ message: "We couldn't find that vendor." }, { status: 404 });
  if (vendor.sanctions.result !== "possible")
    return Response.json({ message: "This report has no possible match to check." }, { status: 400 });

  if (vendor.sanctions.decision !== decision) {
    vendor.sanctions.decision = decision as MatchDecision;
    vendor.sanctions.decisionDate = DEMO_TODAY;
    vendor.riskLevel = riskLevelOf(vendor);
    vendor.summary.points[0] = sanctionsPoint(vendor);
    vendor.history.unshift({
      date: DEMO_TODAY,
      riskLevel: vendor.riskLevel,
      note:
        decision === "not_same"
          ? "You marked the possible match as not the same company."
          : "You marked the possible match as the same company.",
    });
  }
  return Response.json({ vendor, nextCheck: nextCheckDate(s) });
}
