import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { runWithOpenRouter } from "../agent/openrouter.ts";
import {
  type AgentResult,
  type AgentRunner,
  type AgentTask,
  runWithClaudeCli,
} from "../agent/runner.ts";
import { buildEmail } from "../build.ts";
import type { CheckReport } from "../check/index.ts";
import type { Medium } from "../compile/index.ts";
import { defectNotes, type ImageDefects, inspectImages } from "../images/inspect-image.ts";
import { IMAGE_SERVICE_DOWN_FILE, IMAGERY_ENV, type Imagery } from "../images/openai.ts";
import { readSpend } from "../spend.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");
const prompt = (name: string) => readFileSync(path.join(PROMPTS, name), "utf8").trim();

/**
 * How much freedom the designer has over structure.
 * - `bespoke`: designs every section for this brief.
 * - `hybrid`: has the brand's section library and may reuse, adapt or design anew.
 * - `library`: may only choose and fill sections from the library.
 */
export type DesignMode = "bespoke" | "hybrid" | "library";

export interface DesignRequest {
  /** Short name for logs and the spend ledger. */
  label: string;
  /** The campaign brief, as markdown. */
  briefFile: string;
  /** Brand directory holding kit.md, assets/ and refs/. */
  brandDir: string;
  /** Product photos supplied with the brief. */
  assetsDir?: string;
  /** Empty directory the designer works in; everything it makes ends up here. */
  workDir: string;
  mode?: DesignMode;
  /** The brand's section library. Required for `hybrid` and `library`. */
  libraryDir?: string;
  medium?: Medium;
  model?: string;
  /** Model for the designer alone; the reviewers stay on `model`. Used to compare designers. */
  designerModel?: string;
  /** Model for the art director alone. */
  reviewerModel?: string;
  /** Model for the retoucher alone. */
  inspectorModel?: string;
  /** `assets-only` forbids generated images: the email is built from the brand's own. */
  imagery?: Imagery;
  /** Stop a designer stage (first draft, or revision) once it has cost this much. */
  designerBudgetUsd?: number;
  runner?: AgentRunner;
  effort?: "medium" | "high" | "xhigh";
  /** Have an art director review the draft, and the designer revise once in response. */
  review?: boolean;
}

export interface DesignResult {
  workDir: string;
  sourceFile: string;
  compiledFile: string;
  report: CheckReport;
  agent: AgentResult;
  /** Dollars billed for images during this design. */
  imageUsd: number;
  images: number;
}

/** The image account refused the job, so every other job would fail the same way. */
export class ImagesUnavailable extends Error {}

/** A model named like "vendor/model" is served through OpenRouter; anything else is Claude. */
export function runnerFor(model: string | undefined): AgentRunner {
  return model?.includes("/") ? runWithOpenRouter : runWithClaudeCli;
}

/** The model in each seat. A seat without a model of its own takes the job's. */
export function seatModels(
  req: Pick<DesignRequest, "model" | "designerModel" | "reviewerModel" | "inspectorModel">,
): { designer?: string; reviewer?: string; inspector?: string } {
  return {
    designer: req.designerModel ?? req.model,
    reviewer: req.reviewerModel ?? req.model,
    // The retoucher's environment default applies only when nothing names its model.
    inspector: req.inspectorModel ?? req.model ?? (process.env.ATHANIC_INSPECT_MODEL || undefined),
  };
}

/** Adds up the cost and effort of consecutive agent runs on one job. */
function combine(a: AgentResult, b: AgentResult): AgentResult {
  return {
    ...b,
    seatUsd: a.seatUsd + b.seatUsd,
    durationMs: a.durationMs + b.durationMs,
    turns: a.turns + b.turns,
    outputTokens: a.outputTokens + b.outputTokens,
    denied: [...a.denied, ...b.denied],
  };
}

const LIBRARY_INPUT =
  "- `brand/library/` — the brand's approved section library: `index.md`, one file per section, and `specimen-desktop.jpg` showing them rendered.\n";

const IMAGE_COMMAND =
  '- `athanic image --prompt "..." --out images/name.jpg --size <size> [--ref file ...] [--width px] [--transparent]` — generates an image. Sizes: `landscape` (3:2), `portrait` (2:3), `square`, `wide` (7:4), `tall` (4:7), or `WIDTHxHEIGHT`. `--ref` passes images the result must stay faithful to; repeat it for several. Use `.png` with `--transparent` for cut-outs.\n';

const IMAGE_PLAN = {
  generate:
    "whether it is a supplied photo, a new photograph, an illustration, or a designed graphic with lettering",
  "assets-only": "which supplied file it is and how it is cropped",
};

export function designerSystemPrompt(
  medium: Medium,
  mode: DesignMode = "bespoke",
  imagery: Imagery = "generate",
): string {
  const generate = imagery === "generate";
  return prompt("designer.md")
    .replace("{{IMAGERY_RULE}}", generate ? "" : `\n\n${prompt("imagery-assets-only.md")}`)
    .replace("{{IMAGE_COMMAND}}", generate ? IMAGE_COMMAND : "")
    .replace("{{IMAGE_PLAN}}", IMAGE_PLAN[imagery])
    .replace("{{IMAGES}}", prompt(`images-${imagery}.md`))
    .replace("{{LIBRARY_INPUT}}", mode === "bespoke" ? "" : LIBRARY_INPUT)
    .replace("{{BUILD}}", prompt(`build-${mode}.md`))
    .replace("{{MEDIUM}}", prompt(`medium-${medium}.md`));
}

/** Copies a brand into a working directory: the kit, its assets and its reference emails. */
export function copyBrand(brandDir: string, workDir: string): void {
  const brand = path.join(workDir, "brand");
  mkdirSync(brand, { recursive: true });
  cpSync(path.join(brandDir, "kit.md"), path.join(brand, "kit.md"));
  for (const dir of ["assets", "refs"]) {
    const from = path.join(brandDir, dir);
    if (!existsSync(from)) continue;
    cpSync(from, path.join(brand, dir), {
      recursive: true,
      // The full-length originals are unreadable at model resolution; tiles replace them.
      filter: (src) => path.basename(src) !== "full.jpg",
    });
  }
  mkdirSync(path.join(workDir, "images"), { recursive: true });
}

/** Lays out the designer's working directory: the brief, the brand, and nothing else. */
export function prepareWorkDir(req: DesignRequest): void {
  mkdirSync(req.workDir, { recursive: true });
  cpSync(req.briefFile, path.join(req.workDir, "brief.md"));
  copyBrand(req.brandDir, req.workDir);
  if (req.assetsDir && existsSync(req.assetsDir)) {
    cpSync(req.assetsDir, path.join(req.workDir, "assets"), { recursive: true });
  }
  if (req.mode && req.mode !== "bespoke") {
    if (!req.libraryDir || !existsSync(path.join(req.libraryDir, "shell.html"))) {
      throw new Error(`design:${req.label} needs a section library for ${req.mode} mode`);
    }
    const libraryImages = path.join(req.libraryDir, "images");
    // The library's sample images were partly generated, so an assets-only job never sees them.
    const withImages = req.imagery !== "assets-only";
    cpSync(req.libraryDir, path.join(req.workDir, "brand", "library"), {
      recursive: true,
      filter: (src) => withImages || src !== libraryImages,
    });
    // Images the library's own sections refer to travel with it.
    if (withImages && existsSync(libraryImages)) {
      cpSync(libraryImages, path.join(req.workDir, "images"), { recursive: true });
    }
  }
}

/** The art director's one-line reply, read strictly: anything but a plain `send` means revise. */
export function verdictFrom(reply: string): "send" | "revise" {
  return /\bsend\b/i.test(reply) && !/\brevise\b/i.test(reply) ? "send" : "revise";
}

const ASSETS_ONLY_REVIEW =
  " This email may use only the brand's own images, the files in assets/ and brand/assets/, whole or cropped. Nothing can be generated for it, so ask for a different photograph or crop, not for a new image.";

export interface ReviewRequest {
  /** A designed email's working directory, already rendered into render/. */
  workDir: string;
  label: string;
  model?: string;
  runner?: AgentRunner;
  imagery?: Imagery;
}

/** Has the art director review the rendered draft. Their notes are left in review.md. */
export async function reviewDraft(
  req: ReviewRequest,
): Promise<{ verdict: "send" | "revise"; agent: AgentResult }> {
  const agent = await (req.runner ?? runnerFor(req.model))({
    label: req.label,
    systemPrompt: prompt("art-director.md"),
    prompt: `Review the draft email in this directory.${req.imagery === "assets-only" ? ASSETS_ONLY_REVIEW : ""}`,
    cwd: req.workDir,
    model: req.model,
    fileTools: ["Read", "Glob", "Write"],
    effort: "high",
    timeoutMs: 20 * 60_000,
  });
  return { verdict: verdictFrom(agent.text), agent };
}

/**
 * Designs one campaign email. A design agent studies the brand's real emails, plans, makes
 * imagery, writes the email, then renders it and revises against what it sees.
 */
export async function designEmail(req: DesignRequest): Promise<DesignResult> {
  const mode = req.mode ?? "bespoke";
  const medium = mode === "bespoke" ? (req.medium ?? "html") : "html";
  const imagery = req.imagery ?? "generate";
  const models = seatModels(req);
  const designRunner = req.runner ?? runnerFor(models.designer);
  const inspectRunner = req.runner ?? runnerFor(models.inspector);
  const sourceName =
    mode === "library" ? "email.json" : medium === "mjml" ? "email.mjml" : "email.html";
  const sourceFile = path.join(req.workDir, sourceName);
  const reviewFile = path.join(req.workDir, "review.md");
  const verdictFile = path.join(req.workDir, "review.verdict");
  // A working directory that already has a brief is an interrupted job. Each finished stage
  // left its file behind, so the job picks up at the first stage that did not finish.
  const resumed = existsSync(path.join(req.workDir, "brief.md"));
  const startedFile = path.join(req.workDir, "started.txt");
  if (!resumed) {
    prepareWorkDir(req);
    writeFileSync(startedFile, new Date().toISOString());
  }
  const downFile = path.join(req.workDir, IMAGE_SERVICE_DOWN_FILE);
  if (existsSync(downFile)) unlinkSync(downFile);
  // An email designed while the image service refused the account is not a fair result: the
  // stage is left unfinished so the job repeats it once the account works again.
  const stopIfImagesDown = (stage: "design" | "revise") => {
    if (!existsSync(downFile)) return;
    if (stage === "design" && existsSync(sourceFile)) {
      renameSync(sourceFile, `${sourceFile}.without-images`);
    }
    throw new ImagesUnavailable(
      `design:${req.label} stopped: ${readFileSync(downFile, "utf8").trim()}`,
    );
  };
  const designer: Omit<AgentTask, "label" | "prompt"> = {
    systemPrompt: designerSystemPrompt(medium, mode, imagery),
    cwd: req.workDir,
    model: models.designer,
    commands: ["athanic"],
    // Read by `athanic image`, which then refuses instead of generating.
    env: { [IMAGERY_ENV]: imagery },
    effort: req.effort ?? "high",
    timeoutMs: 45 * 60_000,
    maxSeatUsd: req.designerBudgetUsd,
  };
  let agent: AgentResult = {
    text: "",
    seatUsd: 0,
    durationMs: 0,
    turns: 0,
    outputTokens: 0,
    denied: [],
  };
  if (!existsSync(sourceFile)) {
    agent = await designRunner({
      ...designer,
      label: `design:${req.label}`,
      prompt: resumed
        ? "Design the campaign email described in brief.md. An earlier session in this directory was interrupted: any plan.md and anything in images/ is your own unfinished work, so look at it and continue from there."
        : "Design the campaign email described in brief.md.",
    });
    stopIfImagesDown("design");
    if (!existsSync(sourceFile)) {
      throw new Error(`design:${req.label} finished without writing ${sourceName}`);
    }
  }
  let reviewed: "send" | "revise" | undefined;
  if (req.review) {
    if (existsSync(verdictFile)) {
      reviewed = readFileSync(verdictFile, "utf8").trim() === "send" ? "send" : "revise";
    } else {
      // A second pair of eyes: a designer marking their own work is lenient, a reviewer is not.
      const draft = await buildEmail(sourceFile, path.join(req.workDir, "render"));
      // The art director reviews the design while a retoucher inspects the images.
      const [review, inspection] = await Promise.all([
        reviewDraft({
          workDir: req.workDir,
          label: `review:${req.label}`,
          model: models.reviewer,
          runner: req.runner,
          imagery,
        }),
        inspectImages({
          workDir: req.workDir,
          html: readFileSync(draft.compiledFile, "utf8"),
          label: `inspect:design:${req.label}`,
          model: models.inspector,
          runner: inspectRunner,
        }),
      ]);
      reviewed = review.verdict;
      if (inspection.images.length) {
        reviewed = "revise";
        appendFileSync(reviewFile, defectNotes(inspection.images));
      }
      writeFileSync(verdictFile, reviewed);
      agent = combine(agent, review.agent);
      if (inspection.agent) agent = combine(agent, inspection.agent);
    }
    if (reviewed === "revise" && existsSync(reviewFile)) {
      const revision = await designRunner({
        ...designer,
        label: `design:${req.label}:revise`,
        prompt: `You designed the email in this directory: plan.md is your plan, the email file and images/ are your work. Your art director has reviewed it and their notes are in review.md. Look at your current render and the references again, then make the changes the notes call for, including ${imagery === "generate" ? "new images" : "different photographs or crops from the brand's own images"} where they are needed. Keep what already works; do not start over. Render, check every tile at both widths, fix every failing check, and finish by replying with what you changed.`,
      });
      agent = combine(agent, revision);
      stopIfImagesDown("revise");
    }
  }
  // The final build is ours, not the agent's, so results never depend on its last render.
  const build = await buildEmail(sourceFile, path.join(req.workDir, "render"));
  // Whatever the retoucher still finds is reported with the result, not looped on.
  let imageDefects: ImageDefects[] = [];
  if (req.review) {
    const final = await inspectImages({
      workDir: req.workDir,
      html: readFileSync(build.compiledFile, "utf8"),
      label: `inspect:design:${req.label}:revise`,
      model: models.inspector,
      runner: inspectRunner,
    });
    imageDefects = final.images;
  }
  // Costs come from the ledger, not from this process, so a resumed job reports its true total.
  const mine = (label: string | undefined, suffix: string) =>
    [
      `design:${req.label}`,
      `review:${req.label}`,
      `design:${req.label}:revise`,
      `inspect:design:${req.label}`,
      `inspect:design:${req.label}:revise`,
    ].some(
      (job) => label === `${job}${suffix}` || (suffix === "|" && label?.startsWith(`${job}|`)),
    );
  // A job redone under the same label must not be charged for the attempt it replaced.
  const since = existsSync(startedFile) ? readFileSync(startedFile, "utf8").trim() : "";
  const ledger = readSpend().filter((e) => e.at >= since);
  const imageSpend = ledger.filter((e) => e.kind === "image" && mine(e.label, "|"));
  agent.seatUsd = ledger
    .filter((e) => e.kind === "model" && mine(e.label, ""))
    .reduce((sum, e) => sum + (e.seatUsd ?? 0), 0);
  const result: DesignResult = {
    workDir: req.workDir,
    sourceFile,
    compiledFile: build.compiledFile,
    report: build.report,
    agent,
    imageUsd: imageSpend.reduce((sum, e) => sum + e.usd, 0),
    images: imageSpend.length,
  };
  writeFileSync(
    path.join(req.workDir, "result.json"),
    JSON.stringify(
      {
        label: req.label,
        mode,
        medium,
        reviewed: reviewed ?? null,
        imageDefects,
        model: req.model ?? null,
        designerModel: models.designer ?? null,
        reviewerModel: models.reviewer ?? null,
        inspectorModel: models.inspector ?? null,
        imagery,
        checksPass: result.report.pass,
        failing: result.report.findings.filter((f) => f.severity === "fail"),
        seatUsd: agent.seatUsd,
        imageUsd: result.imageUsd,
        images: result.images,
        durationMs: agent.durationMs,
        turns: agent.turns,
        summary: agent.text,
      },
      null,
      2,
    ),
  );
  return result;
}

export interface LibraryRequest {
  label: string;
  brandDir: string;
  /** Empty directory the designer works in. */
  workDir: string;
  /** Where the finished library is saved. */
  outDir: string;
  model?: string;
  runner?: AgentRunner;
}

/** Stocks a brand's section library: a family of reusable sections with named slots. */
export async function buildLibrary(req: LibraryRequest): Promise<AgentResult> {
  const runner = req.runner ?? runWithClaudeCli;
  mkdirSync(req.workDir, { recursive: true });
  copyBrand(req.brandDir, req.workDir);
  const agent = await runner({
    label: `library:${req.label}`,
    systemPrompt: prompt("library-builder.md").replace("{{MEDIUM}}", prompt("medium-html.md")),
    prompt: "Build this brand's section library.",
    cwd: req.workDir,
    model: req.model,
    commands: ["athanic", "cp"],
    effort: "high",
    timeoutMs: 60 * 60_000,
  });
  const built = path.join(req.workDir, "brand", "library");
  if (!existsSync(path.join(built, "shell.html"))) {
    throw new Error(`library:${req.label} finished without a shell.html`);
  }
  cpSync(built, req.outDir, { recursive: true });
  // Sample images made for the specimen are kept so the library renders on its own.
  cpSync(path.join(req.workDir, "images"), path.join(req.outDir, "images"), { recursive: true });
  return agent;
}
