import type { NextRequest } from "next/server";
import { DEMO_TODAY, normalizeName, type Vendor } from "@/lib/demo-data";
import { riskLevelOf } from "@/lib/risk";
import { simulate } from "@/lib/simulate";
import { gatherFindings } from "@/lib/sources";
import { storeFor } from "@/lib/store";
import { writeSummary } from "@/lib/summary";
import { readForm, validateScreening } from "@/lib/validation";

// POST /api/screenings {name, country, registrationNumber}
//   201 {id}                         new report created
//   400 {message, errors}            invalid input (same messages as the form)
//   409 {message, vendorId}          same name and country already on the dashboard
// ?simulate=slow|error|seeded
export async function POST(req: NextRequest) {
  const simulated = await simulate(req, "We couldn't run the screening. Please try again.");
  if (simulated) return simulated;

  const form = readForm(await req.json().catch(() => null));
  const errors = validateScreening(form);
  if (Object.keys(errors).length > 0) {
    const message = errors.name ?? errors.country ?? errors.registrationNumber ?? "Check the form and try again.";
    return Response.json({ message, errors }, { status: 400 });
  }

  const name = form.name.trim().replace(/\s+/g, " ");
  const registrationNumber = form.registrationNumber.trim();
  const s = storeFor(req);

  const existing = s.vendors.find(
    (v) => normalizeName(v.name) === normalizeName(name) && v.country === form.country,
  );
  if (existing) {
    return Response.json(
      { message: `${existing.name} is already on your dashboard.`, vendorId: existing.id },
      { status: 409 },
    );
  }

  const input = { name, country: form.country, registrationNumber, asOf: DEMO_TODAY };
  const findings = await gatherFindings(input);
  const riskLevel = riskLevelOf(findings);
  const summary = await writeSummary(req, input, findings);

  // Re-check after the awaits: a second request for the same vendor may have finished first.
  const again = s.vendors.find((v) => normalizeName(v.name) === normalizeName(name) && v.country === form.country);
  if (again) {
    return Response.json({ message: `${again.name} is already on your dashboard.`, vendorId: again.id }, { status: 409 });
  }

  const vendor: Vendor = {
    id: `V-${String(s.nextNumber).padStart(3, "0")}`,
    name,
    country: form.country,
    registrationNumber,
    ...findings,
    riskLevel,
    lastChecked: DEMO_TODAY,
    history: [{ date: DEMO_TODAY, riskLevel, note: "First screening" }],
    summary,
  };
  s.nextNumber += 1;
  s.vendors.unshift(vendor);
  return Response.json({ id: vendor.id }, { status: 201 });
}
