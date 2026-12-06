import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  type DesignMode,
  designEmail,
  type Imagery,
  ImagesUnavailable,
  type Medium,
  seatModels,
} from "@athanic/engine";
import { type BenchCase, listCases } from "./cases.ts";
import { brandDir, RUNS_DIR } from "./paths.ts";

export interface RunOptions {
  name: string;
  cases?: string[];
  medium?: Medium;
  mode?: DesignMode;
  review?: boolean;
  model?: string;
  /** Model for the designer alone; reviewers stay on `model`. */
  designerModel?: string;
  /** Model for the art director alone. */
  reviewerModel?: string;
  /** Model for the retoucher alone. */
  inspectorModel?: string;
  /** `assets-only` forbids generated images. */
  imagery?: Imagery;
  /** Stop a designer stage once it has cost this much. */
  designerBudgetUsd?: number;
  concurrency?: number;
  effort?: "medium" | "high" | "xhigh";
}

export interface CaseOutcome {
  id: string;
  ok: boolean;
  error?: string;
  checksPass?: boolean;
  failing?: number;
  seatUsd?: number;
  imageUsd?: number;
  images?: number;
  /** The image account refused the job; the rest of the run is not worth starting. */
  imagesDown?: boolean;
  /** Generated images in the final email that the retoucher still found wrong. */
  imageDefects?: number;
  minutes?: number;
}

export interface RunSummary {
  name: string;
  startedAt: string;
  medium: Medium;
  mode: DesignMode;
  /** The designer's model. */
  model: string | null;
  reviewerModel: string | null;
  inspectorModel: string | null;
  imagery: Imagery;
  commit: string;
  cases: CaseOutcome[];
}

interface StoredResult {
  checksPass: boolean;
  failing: unknown[];
  seatUsd: number;
  imageUsd: number;
  images: number;
  imageDefects?: { file: string }[];
  durationMs: number;
}

export const runDir = (name: string) => path.join(RUNS_DIR, name);

function gitCommit(): string {
  try {
    const git = path.resolve(RUNS_DIR, "../../.git");
    const head = readFileSync(path.join(git, "HEAD"), "utf8").trim();
    if (!head.startsWith("ref:")) return head.slice(0, 12);
    return readFileSync(path.join(git, head.slice(5)), "utf8")
      .trim()
      .slice(0, 12);
  } catch {
    return "unknown";
  }
}

function outcomeFrom(id: string, r: StoredResult): CaseOutcome {
  return {
    id,
    ok: true,
    checksPass: r.checksPass,
    failing: r.failing.length,
    seatUsd: r.seatUsd,
    imageUsd: r.imageUsd,
    images: r.images,
    imageDefects: r.imageDefects?.length ?? 0,
    minutes: r.durationMs / 60_000,
  };
}

async function runCase(c: BenchCase, opts: RunOptions): Promise<CaseOutcome> {
  const workDir = path.join(runDir(opts.name), c.id);
  const resultFile = path.join(workDir, "result.json");
  // A finished case is kept, so an interrupted run resumes instead of paying twice.
  if (existsSync(resultFile)) {
    return outcomeFrom(c.id, JSON.parse(readFileSync(resultFile, "utf8")) as StoredResult);
  }
  try {
    await designEmail({
      label: `${opts.name}/${c.id}`,
      briefFile: c.briefFile,
      brandDir: brandDir(c.brand),
      assetsDir: c.assetsDir,
      workDir,
      medium: opts.medium,
      mode: opts.mode,
      review: opts.review,
      libraryDir: path.join(brandDir(c.brand), "library"),
      model: opts.model,
      designerModel: opts.designerModel,
      reviewerModel: opts.reviewerModel,
      inspectorModel: opts.inspectorModel,
      imagery: opts.imagery,
      designerBudgetUsd: opts.designerBudgetUsd,
      effort: opts.effort,
    });
    const outcome = outcomeFrom(c.id, JSON.parse(readFileSync(resultFile, "utf8")) as StoredResult);
    console.log(
      `${c.id}: ${outcome.checksPass ? "checks pass" : `${outcome.failing} checks failing`} — $${outcome.seatUsd?.toFixed(2)} seat value, $${outcome.imageUsd?.toFixed(2)} images (${outcome.images}), ${outcome.imageDefects} image defects left, ${outcome.minutes?.toFixed(1)} min`,
    );
    return outcome;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`${c.id}: FAILED — ${message}`);
    return { id: c.id, ok: false, error: message, imagesDown: error instanceof ImagesUnavailable };
  }
}

/** Designs every selected case and writes one summary for the run. */
export async function runBench(opts: RunOptions): Promise<RunSummary> {
  const cases = listCases(opts.cases);
  if (!cases.length) throw new Error("No cases matched.");
  mkdirSync(runDir(opts.name), { recursive: true });
  const seats = seatModels(opts);
  const summary: RunSummary = {
    name: opts.name,
    startedAt: new Date().toISOString(),
    medium: opts.medium ?? "html",
    mode: opts.mode ?? "bespoke",
    model: seats.designer ?? null,
    reviewerModel: seats.reviewer ?? null,
    inspectorModel: seats.inspector ?? null,
    imagery: opts.imagery ?? "generate",
    commit: gitCommit(),
    cases: [],
  };
  const queue = [...cases];
  let imagesDown = false;
  const workers = Array.from(
    { length: Math.min(opts.concurrency ?? 3, queue.length) },
    async () => {
      for (let c = queue.shift(); c && !imagesDown; c = queue.shift()) {
        const outcome = await runCase(c, opts);
        imagesDown ||= outcome.imagesDown ?? false;
        summary.cases.push(outcome);
      }
    },
  );
  await Promise.all(workers);
  if (imagesDown) {
    console.error(
      "\nStopped early: the image service refused the account. Fix it and run the same command again to resume.",
    );
  }
  summary.cases.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(path.join(runDir(opts.name), "run.json"), JSON.stringify(summary, null, 2));
  const done = summary.cases.filter((c) => c.ok);
  const sum = (pick: (c: CaseOutcome) => number | undefined) =>
    done.reduce((s, c) => s + (pick(c) ?? 0), 0);
  console.log(
    `\nRun ${opts.name}: ${done.length}/${cases.length} designed, ${done.filter((c) => c.checksPass).length} pass all checks. Seat value $${sum((c) => c.seatUsd).toFixed(2)}, images billed $${sum((c) => c.imageUsd).toFixed(2)}.`,
  );
  return summary;
}
