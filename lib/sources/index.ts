import {
  MONTHLY_CHECK_DATE,
  NOT_FOUND_NOTE,
  monthlyChanges,
  normalizeName,
  sampleVendors,
  seedVendors,
  type Findings,
  type NewsStory,
  type RegistryFinding,
  type SanctionsFinding,
} from "@/lib/demo-data";

// The screening and the monthly check talk only to these three interfaces.
// In the demo each one has a sample implementation that reads lib/demo-data.ts.
// A real build swaps in live implementations (one per source, or one service
// that covers several) without touching the screens, the risk rules or the PDF.

export type ScreeningInput = {
  name: string;
  country: string;
  registrationNumber: string;
  asOf: string; // ISO date the check runs on
};

export interface SanctionsSource {
  check(input: ScreeningInput): Promise<SanctionsFinding>;
}

export interface RegistrySource {
  lookup(input: ScreeningInput): Promise<RegistryFinding>;
}

export interface NewsSource {
  search(input: ScreeningInput): Promise<NewsStory[]>;
}

function sampleRecord(name: string): Findings | null {
  const key = normalizeName(name);
  const seed = seedVendors.find((v) => normalizeName(v.name) === key);
  if (seed) return { sanctions: seed.sanctions, registry: seed.registry, news: seed.news };
  const sample = sampleVendors.find((v) => normalizeName(v.name) === key);
  return sample ? sample.findings : null;
}

function changeFor(input: ScreeningInput) {
  return input.asOf >= MONTHLY_CHECK_DATE ? monthlyChanges[normalizeName(input.name)] : undefined;
}

class SampleSanctionsSource implements SanctionsSource {
  async check(input: ScreeningInput): Promise<SanctionsFinding> {
    const changed = changeFor(input)?.sanctions;
    if (changed) return structuredClone(changed);
    const rec = sampleRecord(input.name);
    if (!rec) return { result: "none" };
    // A person's earlier answer isn't part of the source data.
    const { decision: _d, decisionDate: _dd, ...finding } = rec.sanctions;
    return structuredClone(finding);
  }
}

class SampleRegistrySource implements RegistrySource {
  async lookup(input: ScreeningInput): Promise<RegistryFinding> {
    const rec = sampleRecord(input.name);
    if (!rec) return { status: "Not found", note: NOT_FOUND_NOTE };
    return structuredClone(rec.registry);
  }
}

class SampleNewsSource implements NewsSource {
  async search(input: ScreeningInput): Promise<NewsStory[]> {
    const rec = sampleRecord(input.name);
    const news = rec ? structuredClone(rec.news) : [];
    const added = changeFor(input)?.addNews;
    if (added) news.unshift(structuredClone(added));
    return news;
  }
}

export const sources: { sanctions: SanctionsSource; registry: RegistrySource; news: NewsSource } = {
  sanctions: new SampleSanctionsSource(),
  registry: new SampleRegistrySource(),
  news: new SampleNewsSource(),
};

/** Runs all three checks for one vendor. */
export async function gatherFindings(input: ScreeningInput): Promise<Findings> {
  const [sanctions, registry, news] = await Promise.all([
    sources.sanctions.check(input),
    sources.registry.lookup(input),
    sources.news.search(input),
  ]);
  return { sanctions, registry, news };
}
