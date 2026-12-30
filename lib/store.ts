import type { NextRequest } from "next/server";
import {
  CHECK_AFTER_MONTHLY,
  MONTHLY_CHECK_DATE,
  seedVendors,
  type RiskLevel,
  type Vendor,
} from "@/lib/demo-data";
import { riskLevelOf } from "@/lib/risk";
import { sampleSummary } from "@/lib/summary";

// One in-memory copy of the demo per visitor. The httpOnly cookie `demo_sid`
// (set in proxy.ts) picks the copy; a new visitor gets a fresh copy of the seed.
// At most MAX_VISITORS copies are kept; the least recently used one is dropped.
// Kept on globalThis so every route bundle and proxy.ts share the same map.
// Everything resets on restart and redeploy.

export const SID_COOKIE = "demo_sid";
export const SID_HEADER = "x-demo-sid";
const MAX_VISITORS = 200;

export type Notification = {
  id: string;
  vendorId: string;
  vendorName: string;
  date: string;
  from: RiskLevel;
  to: RiskLevel;
  text: string;
  read: boolean;
};

export type VisitorStore = {
  vendors: Vendor[];
  nextNumber: number;
  monthlyCheckRan: boolean;
  notifications: Notification[];
};

function fresh(): VisitorStore {
  const vendors: Vendor[] = seedVendors.map((v) => {
    const copy = structuredClone(v);
    return { ...copy, riskLevel: riskLevelOf(copy), summary: sampleSummary(copy, copy.country) };
  });
  return { vendors, nextNumber: 13, monthlyCheckRan: false, notifications: [] };
}

const g = globalThis as unknown as { __vendorLensStores?: Map<string, VisitorStore> };

function stores(): Map<string, VisitorStore> {
  if (!g.__vendorLensStores) g.__vendorLensStores = new Map();
  return g.__vendorLensStores;
}

export function sidOf(req: NextRequest): string {
  return req.cookies.get(SID_COOKIE)?.value ?? req.headers.get(SID_HEADER) ?? "no-cookie";
}

/** The visitor's copy, created from the seed on first use. */
export function storeFor(req: NextRequest): VisitorStore {
  const sid = sidOf(req);
  const map = stores();
  let s = map.get(sid);
  if (s) {
    map.delete(sid); // move to the end: most recently used
  } else {
    s = fresh();
    while (map.size >= MAX_VISITORS) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
    }
  }
  map.set(sid, s);
  return s;
}

export function resetStoreFor(req: NextRequest): VisitorStore {
  const s = fresh();
  stores().set(sidOf(req), s);
  return s;
}

/** Read-only check for proxy.ts: does this visitor (or the seed, for a new visitor) have this vendor? */
export function vendorExists(sid: string | undefined, id: string): boolean {
  const s = sid ? stores().get(sid) : undefined;
  const list = s ? s.vendors : seedVendors;
  return list.some((v) => v.id === id);
}

export function nextCheckDate(s: VisitorStore): string {
  return s.monthlyCheckRan ? CHECK_AFTER_MONTHLY : MONTHLY_CHECK_DATE;
}

export function unreadCount(s: VisitorStore): number {
  return s.notifications.filter((n) => !n.read).length;
}
