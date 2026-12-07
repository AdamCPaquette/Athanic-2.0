import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  type DesignMode,
  type DesignProgress,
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
  /** `assets-only` forbids generated images; `zones` stops at the zoned first draft. */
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
  /** What a zoned draft measured: how soon there was something to show, and what it holds. */
  reveal?: Reveal;
}

/** The first reveal of a zoned draft. Minutes are wall-clock, from the start of the job. */
export interface Reveal {
  /** When the designer's plan was written. */
  planMinutes?: number;
  /** When the designer first rendered the email, before its own critique. */
  firstRenderMinutes?: number;
  /** When the zoned draft was finished, built and checked. */
  draftMinutes?: number;
  /** When the art director's notes on the draft had been dealt with, in a reviewed run. */
  settledMinutes?: number;
  zones: number;
  /** The brand's own images the draft shows. */
  ownImages: number;
  /** The job was interrupted and resumed, so its minutes do not describe one clean run. */
  resumed: boolean;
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
  imagery?: Imagery;
  zones?: { id: string }[];
}

const PROGRESS_FILE = "progress.jsonl";

/** The local image files a compiled email shows, each once. */
export function imagesShown(html: string): string[] {
  const found = html.matchAll(
    /(?:src|background)=["']([^"']+)["']|url\(\s*["']?([^"')]+?)["']?\s*\)/g,
  );
  const files = [...found]
    .map((m) => (m[1] ?? m[2] ?? "").replace(/^\.\//, ""))
    .filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f) && !/^(https?:|data:|\/\/)/.test(f));
  return [...new Set(files)].sort();
}

/** Reads what a zoned draft's progress log and compiled email say about its first reveal. */
export function revealOf(workDir: string): Reveal {
  const logFile = path.join(workDir, PROGRESS_FILE);
  const events = existsSync(logFile)
    ? readFileSync(logFile, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as DesignProgress)
    : [];
  const minutes = (stage: DesignProgress["stage"]) => {
    const event = events.find((e) => e.stage === stage);
    return event ? event.elapsedMs / 60_000 : undefined;
  };
  const settled = events.find((e) => e.stage === "draft" && e.settled);
  const manifest = path.join(workDir, "zones.json");
  const zones = existsSync(manifest)
    ? (JSON.parse(readFileSync(manifest, "utf8")) as { zones: { placeholder: string }[] }).zones
    : [];
  const compiled = path.join(workDir, "email.compiled.html");
  const shown = existsSync(compiled) ? imagesShown(readFileSync(compiled, "utf8")) : [];
  return {
    planMinutes: minutes("plan"),
    firstRenderMinutes: minutes("render"),
    draftMinutes: minutes("draft"),
    settledMinutes:
      settled && settled !== events.find((e) => e.stage === "draft")
        ? settled.elapsedMs / 60_000
        : undefined,
    zones: zones.length,
    ownImages: shown.filter((f) => !zones.some((z) => z.placeholder === f)).length,
    resumed: events.some((e) => e.stage === "started" && e.resumed),
  };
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

function outcomeFrom(id: string, r: StoredResult, workDir: string): CaseOutcome {
  return {
    ...(r.imagery === "zones" ? { reveal: revealOf(workDir) } : {}),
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
    return outcomeFrom(c.id, JSON.parse(readFileSync(resultFile, "utf8")) as StoredResult, workDir);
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
      // Each stage is logged as it happens, which is how the first reveal is timed.
      onProgress: (event) => {
        mkdirSync(workDir, { recursive: true });
        appendFileSync(path.join(workDir, PROGRESS_FILE), `${JSON.stringify(event)}\n`);
      },
    });
    const outcome = outcomeFrom(
      c.id,
      JSON.parse(readFileSync(resultFile, "utf8")) as StoredResult,
      workDir,
    );
    if (outcome.reveal) {
      const at = (m: number | undefined) => (m === undefined ? "?" : m.toFixed(1));
      const r = outcome.reveal;
      console.log(
        `${c.id}: zoned draft — plan at ${at(r.planMinutes)} min, first render at ${at(r.firstRenderMinutes)} min, draft at ${at(r.draftMinutes)} min${r.settledMinutes === undefined ? "" : `, reviewed and redrafted at ${at(r.settledMinutes)} min`}; ${r.zones} zones, ${r.ownImages} of the brand's own images`,
      );
    }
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
