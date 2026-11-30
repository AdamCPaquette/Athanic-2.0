import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { listCases } from "./cases.ts";
import { type JudgeSummary, normalise } from "./judge.ts";
import { BENCH_ROOT } from "./paths.ts";
import { runDir } from "./run.ts";

interface ReviewCase {
  id: string;
  brand: string;
  campaign: string;
  left: string;
  right: string;
  /** Which side holds the generated email. Revealed only after the reviewer has picked. */
  generated: "left" | "right";
  judge: { outcome: string; reasons: string[] } | null;
}

/** Stable per-case coin flip, so the sides do not move between rebuilds. */
const flip = (run: string, id: string) =>
  (createHash("sha256").update(`${run}:${id}`).digest()[0] ?? 0) % 2 === 0;

const campaignOf = (briefFile: string) =>
  readFileSync(briefFile, "utf8")
    .match(/## Campaign\s+([^\n]+)/)?.[1]
    ?.trim()
    .replace(/\.$/, "") ?? "";

/**
 * Builds the founder's blind review page for a run: each generated email beside the real
 * one in random order, with picks saved to the page's database so they can calibrate the
 * judge. Writes `review/index.html` and its images into the run directory.
 */
export async function buildReview(run: string): Promise<string> {
  const outDir = path.join(runDir(run), "review");
  mkdirSync(path.join(outDir, "img"), { recursive: true });
  const judgeFile = path.join(runDir(run), "judge-vs-real.json");
  const judge = existsSync(judgeFile)
    ? (JSON.parse(readFileSync(judgeFile, "utf8")) as JudgeSummary)
    : null;
  const cases: ReviewCase[] = [];
  for (const c of listCases()) {
    const shot = path.join(runDir(run), c.id, "render", "email-only.png");
    if (!existsSync(shot)) continue;
    const generatedLeft = flip(run, c.id);
    const names = { left: `img/${c.id}-1.jpg`, right: `img/${c.id}-2.jpg` };
    const generated = await normalise(shot);
    const real = await normalise(path.join(c.targetDir, "full.jpg"));
    await sharp(generatedLeft ? generated : real).toFile(path.join(outDir, names.left));
    await sharp(generatedLeft ? real : generated).toFile(path.join(outDir, names.right));
    const verdict = judge?.cases.find((j) => j.id === c.id);
    cases.push({
      id: c.id,
      brand: c.brandName,
      campaign: campaignOf(c.briefFile),
      ...names,
      generated: generatedLeft ? "left" : "right",
      judge: verdict ? { outcome: verdict.outcome, reasons: verdict.reasons } : null,
    });
  }
  const template = readFileSync(path.join(BENCH_ROOT, "review-template.html"), "utf8");
  const data = JSON.stringify({ run, cases }).replace(/</g, "\\u003c");
  const file = path.join(outDir, "index.html");
  writeFileSync(file, template.replace("/*DATA*/null", data));
  console.log(`Review page for ${cases.length} cases: ${file}`);
  return file;
}
