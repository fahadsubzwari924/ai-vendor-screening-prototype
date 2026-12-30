// seed v1
// Sample data for the VendorLens demo. Nothing here comes from a live source.
// Every visitor gets a fresh copy of these 12 vendors (lib/store.ts), so the
// demo resets on "Reset demo", on restart and on redeploy.

export type RiskLevel = "clear" | "review" | "high";

export const RISK_LABEL: Record<RiskLevel, string> = {
  clear: "Clear",
  review: "Review needed",
  high: "High risk",
};

export type MatchDecision = "not_same" | "same";

export type SanctionsFinding = {
  result: "none" | "possible" | "confirmed";
  matchName?: string;
  matchCountry?: string;
  listedOn?: string; // confirmed listings: the date the name was added to the list
  decision?: MatchDecision; // a person's answer to a possible match
  decisionDate?: string;
};

export type RegistryFinding = {
  status: "Active" | "Deregistered" | "Not found";
  registeredOn?: string;
  statusDate?: string;
  note?: string;
};

export type NewsStory = { headline: string; source: string; date: string; negative: boolean };

export type Findings = { sanctions: SanctionsFinding; registry: RegistryFinding; news: NewsStory[] };

export type HistoryEntry = { date: string; riskLevel: RiskLevel; note: string };

export type Summary = { points: [string, string, string]; mode: "ai" | "sample" };

export type Vendor = Findings & {
  id: string;
  name: string;
  country: string;
  registrationNumber: string;
  riskLevel: RiskLevel;
  lastChecked: string;
  history: HistoryEntry[];
  summary: Summary;
};

/** Demo clock. */
export const DEMO_TODAY = "2026-12-30";
export const MONTHLY_CHECK_DATE = "2027-01-01";
export const CHECK_AFTER_MONTHLY = "2027-02-01";

export const COUNTRIES = [
  "Australia",
  "Canada",
  "China",
  "Germany",
  "Hong Kong",
  "India",
  "Indonesia",
  "Japan",
  "Malaysia",
  "New Zealand",
  "Singapore",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Vietnam",
];

export const MAX_NAME = 160;
export const MAX_REGISTRATION = 40;

type SeedVendor = Omit<Vendor, "riskLevel" | "summary">;

const firstCheck = (riskLevel: RiskLevel): HistoryEntry[] => [
  { date: "2026-12-01", riskLevel, note: "Monthly check: no change" },
  { date: "2026-11-01", riskLevel, note: "First screening" },
];

const none: SanctionsFinding = { result: "none" };

export const seedVendors: SeedVendor[] = [
  {
    id: "V-001",
    name: "Harbourline Logistics Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 51 824 753 556",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2011-05-16" },
    news: [
      { headline: "Harbourline Logistics opens new cold-chain depot near Port Botany", source: "Freight and Trade Weekly", date: "2026-11-12", negative: false },
      { headline: "Harbourline Logistics shortlisted in regional employer awards", source: "Sydney Business Daily", date: "2026-09-03", negative: false },
      { headline: "Port operator signs three-year handling deal with Harbourline", source: "Freight and Trade Weekly", date: "2026-06-20", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-002",
    name: "Brightwell Packaging Co.",
    country: "United Kingdom",
    registrationNumber: "08451236",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2013-03-21" },
    news: [
      { headline: "Brightwell Packaging adds recycled board line at Leeds site", source: "Packaging Trade News", date: "2026-10-08", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-003",
    name: "Southern Cross Industrial Cleaning and Facilities Management Services Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 12 004 044 937",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2004-02-09" },
    news: [
      { headline: "Facilities firm wins three-year hospital cleaning contract worth $4.2 million", source: "Queensland Business Review", date: "2026-08-14", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-004",
    name: "Meridian Components Pte. Ltd.",
    country: "Singapore",
    registrationNumber: "201912345K",
    lastChecked: "2026-12-01",
    sanctions: { result: "possible", matchName: "Meridian Components Trading LLC", matchCountry: "Russia" },
    registry: { status: "Active", registeredOn: "2019-04-11" },
    news: [
      { headline: "Meridian Components expands electronics warehouse in Jurong", source: "Singapore Trade Journal", date: "2026-07-22", negative: false },
    ],
    history: firstCheck("review"),
  },
  {
    id: "V-005",
    name: "Northgate Steel Supplies LLC",
    country: "United States",
    registrationNumber: "7731942",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2009-10-02" },
    news: [
      { headline: "Northgate Steel Supplies reports record quarter for structural beams", source: "Midwest Industry News", date: "2026-10-30", negative: false },
      { headline: "Northgate Steel opens second yard in Gary, Indiana", source: "Midwest Industry News", date: "2026-05-11", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-006",
    name: "Kowhai Print and Signage Ltd",
    country: "New Zealand",
    registrationNumber: "9429047318821",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2017-08-30" },
    news: [
      { headline: "Kowhai Print and Signage finishes wayfinding signs for Wellington waterfront", source: "NZ Business Times", date: "2026-11-05", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-007",
    name: "Redgum Timber Merchants Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 63 118 421 900",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2006-01-17" },
    news: [
      { headline: "Redgum Timber Merchants gains chain-of-custody certification", source: "Timber and Building Review", date: "2026-09-18", negative: false },
      { headline: "Timber supplier Redgum adds Geelong yard", source: "Victorian Business Wire", date: "2026-04-07", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-008",
    name: "Lumen Office Furniture Ltd",
    country: "United Kingdom",
    registrationNumber: "11872034",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2019-03-04" },
    news: [
      { headline: "Lumen Office Furniture launches take-back scheme for old desks", source: "Workplace Design Journal", date: "2026-10-21", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-009",
    name: "Pacific Rim Electrical Contractors Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 27 609 554 118",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "2015-11-23" },
    news: [
      { headline: "Pacific Rim Electrical completes solar fit-out for Gold Coast warehouse", source: "Queensland Business Review", date: "2026-10-02", negative: false },
    ],
    history: firstCheck("clear"),
  },
  {
    id: "V-010",
    name: "Halden Chemical Distributors GmbH",
    country: "Germany",
    registrationNumber: "HRB 74512",
    lastChecked: "2026-12-01",
    sanctions: {
      result: "possible",
      matchName: "Halden Chemical Distributors GmbH",
      matchCountry: "Germany",
      decision: "same",
      decisionDate: "2026-11-20",
    },
    registry: { status: "Active", registeredOn: "2008-06-12" },
    news: [
      { headline: "German chemical distributor added to sanctions list over export breaches", source: "European Trade Monitor", date: "2026-11-14", negative: true },
    ],
    history: [
      { date: "2026-12-01", riskLevel: "high", note: "Monthly check: no change" },
      { date: "2026-11-20", riskLevel: "high", note: "You marked the possible match as the same company." },
      { date: "2026-11-01", riskLevel: "review", note: "First screening" },
    ],
  },
  {
    id: "V-011",
    name: "Tasman Fresh Produce Co-op",
    country: "Australia",
    registrationNumber: "",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Active", registeredOn: "1998-07-01" },
    news: [],
    history: firstCheck("clear"),
  },
  {
    id: "V-012",
    name: "Silverline Couriers Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 80 553 210 774",
    lastChecked: "2026-12-01",
    sanctions: none,
    registry: { status: "Deregistered", registeredOn: "2012-02-14", statusDate: "2026-10-15" },
    news: [
      { headline: "Silverline Couriers ends Melbourne same-day service", source: "Victorian Business Wire", date: "2026-09-28", negative: false },
    ],
    history: firstCheck("review"),
  },
];

/** The three "Try a sample vendor" buttons on /screen, and what the sample sources return for them. */
export const sampleVendors: { name: string; country: string; registrationNumber: string; findings: Findings }[] = [
  {
    name: "Atlas Freight Forwarding Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 33 615 902 418",
    findings: {
      sanctions: none,
      registry: { status: "Active", registeredOn: "2016-08-02" },
      news: [
        { headline: "Atlas Freight Forwarding opens Brisbane airport office", source: "Freight and Trade Weekly", date: "2026-10-15", negative: false },
        { headline: "Forwarder Atlas adds weekly sea freight service to Auckland", source: "Freight and Trade Weekly", date: "2026-06-03", negative: false },
      ],
    },
  },
  {
    name: "Orion Metals Trading FZE",
    country: "United Arab Emirates",
    registrationNumber: "",
    findings: {
      sanctions: { result: "possible", matchName: "Orion Metal Trading FZCO", matchCountry: "United Arab Emirates" },
      registry: { status: "Active", registeredOn: "2018-03-14" },
      news: [
        { headline: "Orion Metals Trading moves into larger Jebel Ali warehouse", source: "Gulf Trade Review", date: "2026-09-09", negative: false },
      ],
    },
  },
  {
    name: "Bluegum Catering Services Pty Ltd",
    country: "Australia",
    registrationNumber: "ABN 45 712 334 061",
    findings: {
      sanctions: none,
      registry: { status: "Active", registeredOn: "2014-05-26" },
      news: [
        { headline: "Catering company fined over food safety breaches", source: "Sydney Business Daily", date: "2026-11-02", negative: true },
      ],
    },
  },
];

/** What the sample sources start returning on the 1 Jan 2027 monthly check. Keyed by lower-case name. */
export const monthlyChanges: Record<
  string,
  { sanctions?: SanctionsFinding; addNews?: NewsStory; historyNote: string; notification: string }
> = {
  "northgate steel supplies llc": {
    sanctions: {
      result: "confirmed",
      matchName: "Northgate Steel Supplies LLC",
      matchCountry: "United States",
      listedOn: "2026-12-19",
    },
    historyNote: "Name added to a government sanctions list on 19 Dec 2026.",
    notification:
      "Northgate Steel Supplies LLC changed from Clear to High risk. Its name was added to a government sanctions list on 19 Dec 2026.",
  },
  "brightwell packaging co.": {
    addNews: {
      headline: "Packaging firm fined £40,000 after warehouse forklift injury",
      source: "Packaging Trade News",
      date: "2026-12-18",
      negative: true,
    },
    historyNote: "New news story from 18 Dec 2026 marked for your review.",
    notification:
      "Brightwell Packaging Co. changed from Clear to Review needed. A news story from 18 Dec 2026 says the company was fined after a warehouse injury.",
  },
};

export const NOT_FOUND_NOTE = "This name isn't in the demo's sample registry, so the registry check shows Not found.";

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}
