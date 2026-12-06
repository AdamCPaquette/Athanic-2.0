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
    // Briefs name the campaign either under a heading or on a bold line; "## Campaign assets" is neither.
    .match(/^(?:\*\*Campaign:\*\*[ \t]*|## Campaign[ \t]*\n+)([^\n]+)/m)?.[1]
    ?.trim()
    .replace(/\.$/, "") ?? "";

/** What a row of candidates is ranked on. The first axis is the headline one. */
const AXES = [
  { key: "overall", name: "Overall", hint: "Which you would rather send, all things considered." },
  { key: "brand", name: "On brand", hint: "Looks and sounds like this brand's own email." },
  { key: "layout", name: "Layout", hint: "Structure, hierarchy, spacing and finish." },
  { key: "imagery", name: "Imagery", hint: "Quality and fit of the photos and graphics." },
  { key: "copy", name: "Copy", hint: "Headlines, body text and buttons." },
];

/** A stable shuffle, so candidates do not move between rebuilds. */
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
 * The order of the arms on each case's row. People favour the first position, so the
 * order is rotated from case to case and every arm takes each position about equally
 * often, instead of leaving that to chance over a handful of cases.
 */
export function balancedOrders<T>(arms: T[], caseCount: number, seed: string): T[][] {
  const base = shuffled(arms, seed);
  const starts = shuffled(
    Array.from({ length: caseCount }, (_, i) => i % arms.length),
    `${seed}:starts`,
  );
  return starts.map((start) => [...base.slice(start), ...base.slice(0, start)]);
}

/**
 * Builds the page on which a person compares arms case by case: the real email as the
 * reference and one candidate per arm, in an order that changes from case to case, with the arm hidden. Only cases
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
  const shotOf = (arm: Arm, caseId: string) =>
    path.join(runDir(arm.run), caseId, "render", "email-only.png");
  const complete = listCases(only).filter((c) => arms.every((a) => existsSync(shotOf(a, c.id))));
  const orders = balancedOrders(arms, complete.length, name);
  const cases = [];
  for (const [n, c] of complete.entries()) {
    const real = `img/${c.id}-r.jpg`;
    await sharp(await normalise(path.join(c.targetDir, "full.jpg"))).toFile(
      path.join(outDir, real),
    );
    const candidates = [];
    for (const [i, arm] of (orders[n] ?? arms).entries()) {
      const image = `img/${c.id}-${i + 1}.jpg`;
      await sharp(await normalise(shotOf(arm, c.id))).toFile(path.join(outDir, image));
      candidates.push({ image, arm: arm.key });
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
    axes: AXES,
    intro: [
      `Each row is one campaign. The first email is the one the brand really sent. The other ${arms.length} were designed by Athanic from the same brief, ${words.what}. Their order changes in every row.`,
      "Two things for each row. Say whether each candidate is at parity with the real email or below it. Then put the candidates in order, best first: tap Rank on each one in turn, and adjust the order in the strip above the row.",
      "The bar at the top chooses what you are ranking on. Start with Overall. The other axes can start from your overall order, so you only move what differs.",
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
