import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { listCases } from "./cases.ts";
import { normalise } from "./judge.ts";
import { BENCH_ROOT, RUNS_DIR } from "./paths.ts";
import { runDir } from "./run.ts";

/** One thing under comparison: a creativity mode or a model, and the run that used it. */
export interface Arm {
  key: string;
  name: string;
  run: string;
}

/** What the page is comparing, which sets its wording and where its answers are stored. */
export type Subject = "mode" | "model";

const MODE_NAMES: Record<string, string> = {
  library: "Library only",
  hybrid: "Hybrid",
  bespoke: "Fully bespoke",
};

export const modeArms = (runs: Record<string, string | undefined>): Arm[] =>
  Object.entries(runs).flatMap(([key, run]) =>
    run ? [{ key, name: MODE_NAMES[key] ?? key, run }] : [],
  );

/** Reads `key=run` or `key=run=Display name`. */
export function parseArm(text: string): Arm {
  const [key, run, name] = text.split("=");
  if (!key || !run) throw new Error(`An arm is written key=run or key=run=Name, not "${text}".`);
  return { key, run, name: name ?? key };
}

const WORDING: Record<Subject, { title: string; kicker: string; heading: string; what: string }> = {
  mode: {
    title: "Athanic Mode Review",
    kicker: "Athanic 2.0 · creativity modes",
    heading: "Which way of working reaches parity?",
    what: "each in a different creativity mode: built only from the brand's section library, built freely with the library to hand, and built from scratch",
  },
  model: {
    title: "Athanic Model Review",
    kicker: "Athanic 2.0 · designer models",
    heading: "Which designer reaches parity?",
    what: "each by a different model in the designer's seat, with the same art director and retoucher reviewing every one",
  },
};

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
 * Builds the page on which a person compares arms case by case: the real email as the
 * reference and one candidate per arm, in shuffled order with the arm hidden. Only cases
 * every arm finished are shown. Written to `bench/runs/<name>/index.html` with its images.
 */
export async function buildComparison(
  name: string,
  arms: Arm[],
  subject: Subject,
  only?: string[],
): Promise<string> {
  const outDir = path.join(RUNS_DIR, name);
  mkdirSync(path.join(outDir, "img"), { recursive: true });
  const cases = [];
  for (const c of listCases(only)) {
    const shots = arms.map((arm) => ({
      arm: arm.key,
      shot: path.join(runDir(arm.run), c.id, "render", "email-only.png"),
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
      candidates.push({ image, arm: s.arm });
    }
    cases.push({
      id: c.id,
      brand: c.brandName,
      campaign: campaignOf(c.briefFile),
      real,
      candidates,
    });
  }
  const words = WORDING[subject];
  const page = {
    name,
    subject,
    collection: `${subject}s`,
    arms: Object.fromEntries(arms.map((a) => [a.key, a.name])),
    kicker: words.kicker,
    heading: words.heading,
    intro: [
      `Each row is one campaign. The first email is the one the brand really sent. The other ${arms.length} were designed by Athanic from the same brief, ${words.what}. Their order is shuffled in every row.`,
      "For each candidate, say whether it is at parity with the real email or below it. If one is clearly the best of its row, mark it; leave that unmarked when none stands out.",
    ],
    cases,
  };
  const template = readFileSync(path.join(BENCH_ROOT, "compare-template.html"), "utf8");
  const file = path.join(outDir, "index.html");
  writeFileSync(
    file,
    template
      .replace("/*TITLE*/", words.title)
      .replace("/*DATA*/null", JSON.stringify(page).replace(/</g, "\\u003c")),
  );
  console.log(`Comparison page for ${cases.length} cases: ${file}`);
  return file;
}
