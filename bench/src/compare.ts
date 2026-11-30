import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DesignMode } from "@athanic/engine";
import sharp from "sharp";
import { listCases } from "./cases.ts";
import { normalise } from "./judge.ts";
import { BENCH_ROOT, RUNS_DIR } from "./paths.ts";
import { runDir } from "./run.ts";

export type ModeRuns = Partial<Record<DesignMode, string>>;

const campaignOf = (briefFile: string) =>
  readFileSync(briefFile, "utf8")
    .match(/## Campaign\s+([^\n]+)/)?.[1]
    ?.trim()
    .replace(/\.$/, "") ?? "";

/** A stable shuffle per case, so candidates do not move between rebuilds. */
function shuffled<T>(items: T[], seed: string): T[] {
  return items
    .map((item, i) => ({
      item,
      key: createHash("sha256").update(`${seed}:${i}`).digest("hex"),
    }))
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((x) => x.item);
}

/**
 * Builds the page on which a person compares creativity modes: for each case, the real
 * email as the reference and one candidate per mode, in shuffled order with the mode
 * hidden. Written to `bench/runs/<name>/index.html` with its images.
 */
export async function buildComparison(
  name: string,
  runs: ModeRuns,
  only?: string[],
): Promise<string> {
  const outDir = path.join(RUNS_DIR, name);
  mkdirSync(path.join(outDir, "img"), { recursive: true });
  const modes = Object.entries(runs) as [DesignMode, string][];
  const cases = [];
  for (const c of listCases(only)) {
    const shots = modes.map(([mode, run]) => ({
      mode,
      shot: path.join(runDir(run), c.id, "render", "email-only.png"),
    }));
    if (!shots.every((s) => existsSync(s.shot))) continue;
    const real = `img/${c.id}-r.jpg`;
    await sharp(await normalise(path.join(c.targetDir, "full.jpg"))).toFile(
      path.join(outDir, real),
    );
    const candidates = [];
    for (const [i, s] of shuffled(shots, `${name}:${c.id}`).entries()) {
      const image = `img/${c.id}-${i + 1}.jpg`;
      await sharp(await normalise(s.shot)).toFile(path.join(outDir, image));
      candidates.push({ image, mode: s.mode });
    }
    cases.push({
      id: c.id,
      brand: c.brandName,
      campaign: campaignOf(c.briefFile),
      real,
      candidates,
    });
  }
  const template = readFileSync(path.join(BENCH_ROOT, "compare-template.html"), "utf8");
  const data = JSON.stringify({ name, cases }).replace(/</g, "\\u003c");
  const file = path.join(outDir, "index.html");
  writeFileSync(file, template.replace("/*DATA*/null", data));
  console.log(`Comparison page for ${cases.length} cases: ${file}`);
  return file;
}
