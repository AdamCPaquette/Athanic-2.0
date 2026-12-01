import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const BENCH_ROOT = path.resolve(import.meta.dirname, "..");
export const BRANDS_DIR = path.join(BENCH_ROOT, "brands");
export const RUNS_DIR = path.join(BENCH_ROOT, "runs");

export interface SourceEmail {
  id: string;
  page: string;
}

export interface BrandSources {
  brand: string;
  site: string;
  /** Which benchmark cohort the brand belongs to. Cohort 1 tuned the engine and the judge. */
  cohort?: number;
  /** Why the brand is not ready to be benchmarked. A held brand runs only when named. */
  hold?: string;
  /** Emails the designer studies. */
  refs: SourceEmail[];
  /** The real emails the designer is compared against and never sees. */
  heldout: SourceEmail[];
  /** Emails only the judge sees, so brand fidelity is not scored against the designer's own references. */
  judge?: SourceEmail[];
}

export const brandDir = (slug: string) => path.join(BRANDS_DIR, slug);

export function listBrands(): string[] {
  return readdirSync(BRANDS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

export function readSources(slug: string): BrandSources {
  return JSON.parse(
    readFileSync(path.join(brandDir(slug), "sources.json"), "utf8"),
  ) as BrandSources;
}
