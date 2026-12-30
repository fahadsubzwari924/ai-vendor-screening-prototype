import type { NextRequest } from "next/server";
import { MONTHLY_CHECK_DATE, RISK_LABEL, monthlyChanges, normalizeName, type Findings } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { riskLevelOf } from "@/lib/risk";
import { simulate } from "@/lib/simulate";
import { gatherFindings } from "@/lib/sources";
import { nextCheckDate, storeFor, unreadCount, type Notification } from "@/lib/store";
import { writeSummary } from "@/lib/summary";

// POST /api/refresh -> runs the monthly check (1 Jan 2027) for every vendor of this visitor.
// In the real system a scheduler runs this on the 1st of each month; the demo runs it from "Demo controls".
// Each vendor is checked again through the same sources as a new screening. Only vendors whose
// findings changed get a new summary and a notification. Runs once per visitor until "Reset demo".
// ?simulate=slow|error|seeded

function sourceView(f: Findings): string {
  const { decision: _d, decisionDate: _dd, ...sanctions } = f.sanctions;
  return JSON.stringify({ sanctions, registry: f.registry, news: f.news });
}

export async function POST(req: NextRequest) {
  const simulated = await simulate(req, "We couldn't run the monthly check. Please try again.");
  if (simulated) return simulated;

  const s = storeFor(req);
  const date = formatDate(MONTHLY_CHECK_DATE);
  if (s.monthlyCheckRan) {
    return Response.json(
      { message: `The ${date} check has already run. Reset the demo to run it again.` },
      { status: 409 },
    );
  }
  s.monthlyCheckRan = true;

  const notifications: Notification[] = [];
  await Promise.all(
    s.vendors.map(async (v) => {
      const found = await gatherFindings({
        name: v.name,
        country: v.country,
        registrationNumber: v.registrationNumber,
        asOf: MONTHLY_CHECK_DATE,
      });
      // Keep a person's earlier answer when the same possible match comes back.
      if (
        found.sanctions.result === "possible" &&
        v.sanctions.result === "possible" &&
        found.sanctions.matchName === v.sanctions.matchName
      ) {
        found.sanctions.decision = v.sanctions.decision;
        found.sanctions.decisionDate = v.sanctions.decisionDate;
      }

      const changed = sourceView(found) !== sourceView(v);
      v.lastChecked = MONTHLY_CHECK_DATE;
      if (!changed) {
        v.history.unshift({ date: MONTHLY_CHECK_DATE, riskLevel: v.riskLevel, note: "No change" });
        return;
      }

      const from = v.riskLevel;
      v.sanctions = found.sanctions;
      v.registry = found.registry;
      v.news = found.news;
      v.riskLevel = riskLevelOf(v);
      v.summary = await writeSummary(req, v, found);
      const known = monthlyChanges[normalizeName(v.name)];
      v.history.unshift({
        date: MONTHLY_CHECK_DATE,
        riskLevel: v.riskLevel,
        note: known?.historyNote ?? "The sources returned new information.",
      });
      notifications.push({
        id: `N-${v.id}`,
        vendorId: v.id,
        vendorName: v.name,
        date: MONTHLY_CHECK_DATE,
        from,
        to: v.riskLevel,
        text:
          known?.notification ?? `${v.name} changed from ${RISK_LABEL[from]} to ${RISK_LABEL[v.riskLevel]}.`,
        read: false,
      });
    }),
  );

  // Most serious change first.
  const weight = { high: 0, review: 1, clear: 2 } as const;
  notifications.sort((a, b) => weight[a.to] - weight[b.to] || a.vendorName.localeCompare(b.vendorName));
  s.notifications = [...notifications, ...s.notifications];

  const n = notifications.length;
  return Response.json({
    message: `Monthly check finished on ${date}. ${n} ${n === 1 ? "vendor" : "vendors"} changed.`,
    changed: n,
    nextCheck: nextCheckDate(s),
    unread: unreadCount(s),
  });
}
