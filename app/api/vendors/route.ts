import type { NextRequest } from "next/server";
import { simulate } from "@/lib/simulate";
import { nextCheckDate, storeFor, unreadCount } from "@/lib/store";

// GET /api/vendors -> this visitor's vendors (newest screenings first), next check date, unread count
// ?simulate=slow|error
export async function GET(req: NextRequest) {
  const simulated = await simulate(req, "We couldn't load your vendors. Please try again.");
  if (simulated) return simulated;

  const s = storeFor(req);
  const vendors = s.vendors.map((v) => ({
    id: v.id,
    name: v.name,
    country: v.country,
    riskLevel: v.riskLevel,
    lastChecked: v.lastChecked,
  }));
  return Response.json({
    vendors,
    nextCheck: nextCheckDate(s),
    monthlyCheckRan: s.monthlyCheckRan,
    unread: unreadCount(s),
  });
}
