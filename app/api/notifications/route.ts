import type { NextRequest } from "next/server";
import { simulate } from "@/lib/simulate";
import { storeFor, unreadCount } from "@/lib/store";

// GET /api/notifications  -> {notifications, unread}   (?simulate=slow|error)
// POST /api/notifications -> marks all as read
export async function GET(req: NextRequest) {
  const simulated = await simulate(req, "We couldn't load your notifications. Please try again.");
  if (simulated) return simulated;
  const s = storeFor(req);
  return Response.json({ notifications: s.notifications, unread: unreadCount(s) });
}

export async function POST(req: NextRequest) {
  const s = storeFor(req);
  s.notifications.forEach((n) => (n.read = true));
  return Response.json({ unread: 0 });
}
