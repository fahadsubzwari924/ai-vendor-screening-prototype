import type { NextRequest } from "next/server";
import { simulate } from "@/lib/simulate";
import { nextCheckDate, storeFor } from "@/lib/store";

// GET /api/vendors/V-001 -> the full report for one vendor
// ?simulate=slow|error
export async function GET(req: NextRequest, ctx: RouteContext<"/api/vendors/[id]">) {
  const simulated = await simulate(req, "We couldn't load this report. Please try again.");
  if (simulated) return simulated;

  const { id } = await ctx.params;
  const s = storeFor(req);
  const vendor = s.vendors.find((v) => v.id === id);
  if (!vendor) return Response.json({ message: "We couldn't find that vendor." }, { status: 404 });
  return Response.json({ vendor, nextCheck: nextCheckDate(s) });
}
