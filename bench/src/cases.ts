import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { BENCH_ROOT, brandDir, readSources } from "./paths.ts";

export interface BenchCase {
  id: string;
  brand: string;
  brandName: string;
  briefFile: string;
  assetsDir: string;
  /** The real email the brand sent for this brief. The designer never sees it. */
  targetDir: string;
}

/** The smoke subset: one case from each of four visually different brands. */
export const SMOKE = ["aesop-1", "graza-1", "huel-1", "floyd-1"];

/**
 * The model bake-off set: the six cohort 2 cases where the founder marked the Opus hybrid
 * design at parity with the real email. A cheaper designer is asked to reach parity where
 * the reference designer is known to.
 */
export const BAKEOFF = [
  "allbirds-2",
  "glossier-1",
  "glossier-2",
  "mejuri-1",
  "olipop-1",
  "patagonia-1",
];

export function listCases(filter?: string[]): BenchCase[] {
  const root = path.join(BENCH_ROOT, "cases");
  const ids = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(root, d.name, "brief.md")))
    .map((d) => d.name)
    .sort();
  const wanted = filter?.includes("smoke") ? SMOKE : filter?.includes("bakeoff") ? BAKEOFF : filter;
  // "cohort2" selects every case of the brands in cohort 2.
  const cohorts = (wanted ?? [])
    .map((w) => Number(w.match(/^cohort(\d+)$/)?.[1]))
    .filter((n) => Number.isFinite(n) && n > 0);
  const brandOf = (id: string) => id.replace(/-\d+$/, "");
  return ids
    .filter(
      (id) =>
        !wanted?.length ||
        wanted.includes(id) ||
        wanted.includes(brandOf(id)) ||
        (!readSources(brandOf(id)).hold && cohorts.includes(readSources(brandOf(id)).cohort ?? 1)),
    )
    .map((id) => {
      const brand = id.replace(/-\d+$/, "");
      const n = Number(id.match(/-(\d+)$/)?.[1] ?? 1);
      const sources = readSources(brand);
      const target = sources.heldout[n - 1];
      if (!target) throw new Error(`Case ${id} has no held-out email`);
      return {
        id,
        brand,
        brandName: sources.brand,
        briefFile: path.join(root, id, "brief.md"),
        assetsDir: path.join(root, id, "assets"),
        targetDir: path.join(brandDir(brand), "heldout", target.id),
      };
    });
}
