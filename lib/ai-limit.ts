import type { NextRequest } from "next/server";

// Spend guard for real AI mode. The live URL is public, so model calls are
// capped in memory (resets on restart/redeploy):
//   PER_IP_PER_HOUR real calls per client IP per rolling hour
//   GLOBAL_PER_DAY  real calls per server per UTC day
// Over a cap, the AI route returns its seeded output with "Sample output shown",
// exactly like a missing key or an API error. Never raise these per job.

export const PER_IP_PER_HOUR = 10;
export const GLOBAL_PER_DAY = 100;

const HOUR_MS = 60 * 60 * 1000;
const perIp = new Map<string, number[]>();
let day = "";
let dayCount = 0;

export function clientIp(req: NextRequest): string {
  // Rightmost entry: added by Railway's edge proxy, so the client can't spoof it.
  const parts = (req.headers.get("x-forwarded-for") ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? req.headers.get("x-real-ip") ?? "unknown";
}

/** Counts one model call and returns true if it's within both caps. */
export function allowModelCall(ip: string, now = Date.now()): boolean {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    dayCount = 0;
    perIp.clear();
  }
  if (dayCount >= GLOBAL_PER_DAY) return false;
  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < HOUR_MS);
  if (recent.length >= PER_IP_PER_HOUR) {
    perIp.set(ip, recent);
    return false;
  }
  recent.push(now);
  perIp.set(ip, recent);
  dayCount += 1;
  return true;
}
