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
import { type BuildOutput, buildEmail } from "../build.ts";
import type { CheckReport } from "../check/index.ts";
import type { Medium } from "../compile/index.ts";
import { defectNotes, type ImageDefects, inspectImages } from "../images/inspect-image.ts";
import {
  IMAGE_SERVICE_DOWN_FILE,
  IMAGERY_ENV,
  type Imagery,
  ImageServiceDown,
} from "../images/openai.ts";
import { readSpend } from "../spend.ts";
import { fillEmptyZones, type ImageGenerator } from "../zones/fill.ts";
import { pruneZones, readZones, type Zone } from "../zones/manifest.ts";
import { type ProgressListener, progressReporter, watchDesigner } from "./progress.ts";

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
  /**
   * `assets-only` forbids generated images: the email is built from the brand's own. `zones`
   * drafts the email with an image zone wherever an image would have been generated, and
   * stops there for the zones to be filled; call again once they are, to review and finish.
   */
  imagery?: Imagery;
  /**
   * With `zones`: fill every zone still empty from its brief instead of waiting for a person,
   * so the job runs from brief to finished email unattended.
   */
  fillZones?: "generate";
  /** Makes the images for `fillZones`. The image service unless a test supplies its own. */
  imageGenerator?: ImageGenerator;
  /** Told of each stage as it happens: the plan, the draft, review, revision, the final. */
  onProgress?: ProgressListener;
  /** Stop a designer stage (first draft, or revision) once it has cost this much. */
  designerBudgetUsd?: number;
  runner?: AgentRunner;
  effort?: "medium" | "high" | "xhigh";
  /**
   * Have an art director review the email, and the designer revise once in response. A zoned
   * email is reviewed twice, as a draft and again once filled: see `designEmail`.
   */
  review?: boolean;
}

export interface DesignResult {
  /** `draft` is a zoned draft waiting for its zones to be filled; anything else is finished. */
  stage: "draft" | "final";
  /** The email's image zones, each with its fill once it has one. */
  zones: Zone[];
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

const ZONE_COMMAND =
  '- `athanic zone --id name --label "..." --width px --height px --brief "..." [--ref file ...] [--tone #hex] [--overlay "..."] [--transparent]` — declares an image zone and draws its placeholder at `zones/name.png`. Width and height are the size on the page in CSS pixels. `--ref` names brand or product images the finished image must stay faithful to; repeat it for several. `--overlay` says where live text sits over the image. Prints the markup that places the zone.\n';

const COMMANDS: Record<Imagery, string> = {
  generate: IMAGE_COMMAND,
  "assets-only": "",
  zones: ZONE_COMMAND,
};

const IMAGE_PLAN: Record<Imagery, string> = {
  generate:
    "whether it is a supplied photo, a new photograph, an illustration, or a designed graphic with lettering",
  "assets-only": "which supplied file it is and how it is cropped",
  zones:
    "whether it is a supplied file, and then which one and how it is cropped, or an image zone, and then what the finished image will show",
};

export function designerSystemPrompt(
  medium: Medium,
  mode: DesignMode = "bespoke",
  imagery: Imagery = "generate",
): string {
  const generate = imagery === "generate";
  return prompt("designer.md")
    .replace("{{IMAGERY_RULE}}", generate ? "" : `\n\n${prompt(`imagery-${imagery}.md`)}`)
    .replace("{{IMAGE_COMMAND}}", COMMANDS[imagery])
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
    // The library's sample images were partly generated, so only a job that may generate
    // sees them: an assets-only email cannot use one, and a zoned draft would show it as real.
    const withImages = (req.imagery ?? "generate") === "generate";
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

const ZONES_REVIEW =
  " This email was drafted with image zones that have since been filled. The files in media/ are the brand's own, supplied for this email: do not ask for them to be replaced, only for a different crop or placement. The files named images/zone-* were generated and may be remade.";

const ZONED_DRAFT_REVIEW =
  " This is a zoned first draft. The flat labelled panels are image zones: the picture for each is still to come, and zones.json holds the brief each will be made from. Do not report a zone's placeholder as a defect. Review the layout, type, spacing, copy and the brand's own images that are placed, and read the zone briefs as the plan for the missing pictures: say where a brief would produce the wrong image for this brand, and where a zone is the wrong size or shape for what it has to show. A zone may be filled with the brand's own photograph, so the logo and every word stay live in this email: where the brand would letter them into a picture, ask for them set over the zone, never made part of its picture.";

const REDRAFT =
  "You designed the zoned draft in this directory: plan.md is your plan, the email file is your work, and zones.json lists the image zones you briefed. No picture has been made for it yet. Your art director has reviewed the draft and your briefs, and their notes are in draft-review.md. Look at your current render and the references again, then make the changes the notes call for, to the layout, the copy and the zones: declare a zone again to change its size or its brief, declare a new one where a picture is asked for, and drop one by taking it out of the email. The logo and every word stay live, as they are now: a zone's picture never carries them, because the zone may be filled with the brand's own photograph. Keep what already works; do not start over. Render, check every tile at both widths, fix every failing check, and finish by replying with what you changed.";

const REVIEW_NOTE: Record<Imagery, string> = {
  generate: "",
  "assets-only": ASSETS_ONLY_REVIEW,
  zones: ZONES_REVIEW,
};

export interface ReviewRequest {
  /** A designed email's working directory, already rendered into render/. */
  workDir: string;
  label: string;
  model?: string;
  runner?: AgentRunner;
  imagery?: Imagery;
  /** A zoned draft whose zones are still empty: the briefs are reviewed, not the pictures. */
  zonesEmpty?: boolean;
}

/** Has the art director review the rendered draft. Their notes are left in review.md. */
export async function reviewDraft(
  req: ReviewRequest,
): Promise<{ verdict: "send" | "revise"; agent: AgentResult }> {
  const agent = await (req.runner ?? runnerFor(req.model))({
    label: req.label,
    systemPrompt: prompt("art-director.md"),
    prompt: `Review the draft email in this directory.${req.zonesEmpty ? ZONED_DRAFT_REVIEW : REVIEW_NOTE[req.imagery ?? "generate"]}`,
    cwd: req.workDir,
    model: req.model,
    fileTools: ["Read", "Glob", "Write"],
    effort: "high",
    timeoutMs: 20 * 60_000,
  });
  return { verdict: verdictFrom(agent.text), agent };
}

/** What the designer is told when it revises, by how the email came by its images. */
function revisePrompt(imagery: Imagery, zones: Zone[]): string {
  const close =
    "Keep what already works; do not start over. Render, check every tile at both widths, fix every failing check, and finish by replying with what you changed.";
  if (imagery !== "zones") {
    return `You designed the email in this directory: plan.md is your plan, the email file and images/ are your work. Your art director has reviewed it and their notes are in review.md. Look at your current render and the references again, then make the changes the notes call for, including ${imagery === "generate" ? "new images" : "different photographs or crops from the brand's own images"} where they are needed. ${close}`;
  }
  const remake = zones.some((z) => z.fill?.source === "generated")
    ? "A generated image may be remade where the notes call for it: write the new one to the same file, at the same proportions."
    : "Nothing can be generated for this email: where a note asks for a different picture, use another of the brand's own images or a different crop.";
  return `You designed the email in this directory as a zoned draft: plan.md is your plan, the email file is your work, and zones.json lists the image zones you briefed. Every zone has since been filled, so this is the first time the email exists with its pictures: files in media/ were supplied by the brand, and files named images/zone-* were generated from your briefs. Your art director has reviewed it and their notes are in review.md. Look at your current render and the references again, then make the changes the notes call for. Keep the brand's own files in media/ and change only how they are placed. ${remake} ${close}`;
}

/**
 * Designs one campaign email. A design agent studies the brand's real emails, plans, makes
 * imagery, writes the email, then renders it and revises against what it sees.
 *
 * With `imagery: "zones"` the job is staged. The first call ends at the zoned draft: layout
 * and copy finished, the brand's own images placed, and a zone wherever an image would have
 * been generated. That draft is the first thing a person sees, so nothing is put in front of
 * it. Once the zones are filled, calling again with the same working directory finishes the
 * job, and `fillZones: "generate"` does both in one call.
 *
 * With `review`, the art director reviews a zoned email twice, and neither review stands
 * between the designer and the first reveal. The first comes straight after the draft is
 * out, before any picture exists: on the benchmark the art director asked for changes to
 * every zoned draft, mostly to the briefs and to the size of zones, which cost nothing to
 * act on then and would cost remade images and re-cropped uploads after the fills. The
 * second is today's review, of the filled email: the pictures change what there is to
 * judge, the brand's own media most of all, and the designer has never seen the email with
 * them in place. Dropping it would leave generated imagery checked for defects only.
 */
export async function designEmail(req: DesignRequest): Promise<DesignResult> {
  const mode = req.mode ?? "bespoke";
  const medium = mode === "bespoke" ? (req.medium ?? "html") : "html";
  const imagery = req.imagery ?? "generate";
  const models = seatModels(req);
  const designRunner = req.runner ?? runnerFor(models.designer);
  const inspectRunner = req.runner ?? runnerFor(models.inspector);
  const report = progressReporter(req.onProgress);
  const sourceName =
    mode === "library" ? "email.json" : medium === "mjml" ? "email.mjml" : "email.html";
  const sourceFile = path.join(req.workDir, sourceName);
  const reviewFile = path.join(req.workDir, "review.md");
  const verdictFile = path.join(req.workDir, "review.verdict");
  const draftReviewFile = path.join(req.workDir, "draft-review.md");
  const draftVerdictFile = path.join(req.workDir, "draft-review.verdict");
  const build = () => buildEmail(sourceFile, path.join(req.workDir, "render"));
  // A working directory that already has a brief is an interrupted job. Each finished stage
  // left its file behind, so the job picks up at the first stage that did not finish.
  const resumed = existsSync(path.join(req.workDir, "brief.md"));
  const startedFile = path.join(req.workDir, "started.txt");
  if (!resumed) {
    prepareWorkDir(req);
    writeFileSync(startedFile, new Date().toISOString());
  }
  report({ stage: "started", resumed });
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
  const designer = (as: Imagery): Omit<AgentTask, "label" | "prompt"> => ({
    systemPrompt: designerSystemPrompt(medium, mode, as),
    cwd: req.workDir,
    model: models.designer,
    commands: ["athanic"],
    // Read by `athanic image`, which then refuses instead of generating.
    env: { [IMAGERY_ENV]: as },
    effort: req.effort ?? "high",
    timeoutMs: 45 * 60_000,
    maxSeatUsd: req.designerBudgetUsd,
  });
  let agent: AgentResult = {
    text: "",
    seatUsd: 0,
    durationMs: 0,
    turns: 0,
    outputTokens: 0,
    denied: [],
  };
  let reviewed: "send" | "revise" | undefined;
  let imageDefects: ImageDefects[] = [];
  let zones: Zone[] = [];

  /** Costs the job, writes result.json and returns: at the zoned draft, or at the end. */
  const finish = (stage: DesignResult["stage"], built: BuildOutput): DesignResult => {
    // Costs come from the ledger, not from this process, so a resumed job reports its true total.
    const mine = (label: string | undefined, suffix: string) =>
      [
        `design:${req.label}`,
        `review:${req.label}`,
        `design:${req.label}:revise`,
        `review:${req.label}:draft`,
        `design:${req.label}:redraft`,
        `inspect:design:${req.label}`,
        `inspect:design:${req.label}:revise`,
        `fill:${req.label}`,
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
      stage,
      zones,
      workDir: req.workDir,
      sourceFile,
      compiledFile: built.compiledFile,
      report: built.report,
      agent,
      imageUsd: imageSpend.reduce((sum, e) => sum + e.usd, 0),
      images: imageSpend.length,
    };
    writeFileSync(
      path.join(req.workDir, "result.json"),
      JSON.stringify(
        {
          label: req.label,
          stage,
          mode,
          medium,
          reviewed: reviewed ?? null,
          imageDefects,
          model: req.model ?? null,
          designerModel: models.designer ?? null,
          reviewerModel: models.reviewer ?? null,
          inspectorModel: models.inspector ?? null,
          imagery,
          zones: zones.map((z) => ({
            id: z.id,
            label: z.label,
            width: z.width,
            height: z.height,
            filled: z.fill?.source ?? null,
          })),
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
  };

  if (!existsSync(sourceFile)) {
    const stopWatching = watchDesigner(req.workDir, sourceName, report);
    try {
      agent = await designRunner({
        ...designer(imagery),
        label: `design:${req.label}`,
        prompt: resumed
          ? "Design the campaign email described in brief.md. An earlier session in this directory was interrupted: any plan.md and anything in images/ is your own unfinished work, so look at it and continue from there."
          : "Design the campaign email described in brief.md.",
      });
    } finally {
      stopWatching();
    }
    stopIfImagesDown("design");
    if (!existsSync(sourceFile)) {
      throw new Error(`design:${req.label} finished without writing ${sourceName}`);
    }
  }
  // The designer's work as it stands before review. Built at most once, and only when a
  // later stage needs it, so a job with no review and no zones builds once as it always has.
  let draft: BuildOutput | undefined;
  const announceDraft = (built: BuildOutput, settled = false) =>
    report({
      stage: "draft",
      previewFile: built.previewFile,
      checksPass: built.report.pass,
      zones,
      settled,
    });
  if (imagery === "zones") {
    // "revise" until the designer has acted on the notes, then "revised", so that finishing
    // the job in a later call never revises the draft a second time.
    const draftVerdict = () =>
      existsSync(draftVerdictFile) ? readFileSync(draftVerdictFile, "utf8").trim() : undefined;
    draft = await build();
    zones = pruneZones(req.workDir, draft.zonesPlaced);
    // Only a draft with every zone still empty is reviewed as a draft: once a picture is in,
    // the briefs are being acted on and the review that counts is the one of the filled email.
    const unsettled =
      req.review &&
      zones.length > 0 &&
      zones.every((z) => !z.fill) &&
      !["send", "revised"].includes(draftVerdict() ?? "");
    // The first reveal. Nothing has been put in front of it.
    if (!existsSync(verdictFile)) announceDraft(draft, !unsettled);
    // With the draft out, the art director reads it and its briefs before anything is made
    // for it. Notes on a brief or a zone's size cost nothing to act on now; after the fills
    // they would mean images made twice and the brand's own pictures cropped again.
    if (unsettled) {
      if (!draftVerdict()) {
        report({ stage: "review-started", of: "zoned-draft" });
        const review = await reviewDraft({
          workDir: req.workDir,
          label: `review:${req.label}:draft`,
          model: models.reviewer,
          runner: req.runner,
          imagery,
          zonesEmpty: true,
        });
        // Kept apart from review.md, which the review of the filled email will write.
        if (existsSync(reviewFile)) renameSync(reviewFile, draftReviewFile);
        writeFileSync(draftVerdictFile, review.verdict);
        agent = combine(agent, review.agent);
        report({
          stage: "review-finished",
          of: "zoned-draft",
          verdict: review.verdict,
          reviewFile: draftReviewFile,
          imageDefects: 0,
        });
      }
      if (draftVerdict() === "revise" && existsSync(draftReviewFile)) {
        report({ stage: "revision-started", of: "zoned-draft" });
        const redraft = await designRunner({
          ...designer("zones"),
          label: `design:${req.label}:redraft`,
          prompt: REDRAFT,
        });
        agent = combine(agent, redraft);
        writeFileSync(draftVerdictFile, "revised");
        draft = await build();
        zones = pruneZones(req.workDir, draft.zonesPlaced);
        report({ stage: "revised", of: "zoned-draft" });
      }
      // Said again whether or not it changed, so a listener need only wait for `settled`.
      announceDraft(draft, true);
    }
    if (zones.some((z) => !z.fill)) {
      // The zoned draft is the first reveal. It waits here for its zones to be filled.
      if (req.fillZones !== "generate") return finish("draft", draft);
      draft = await fillEmptyZones(req.workDir, {
        label: `fill:${req.label}`,
        generate: req.imageGenerator,
        onFilled: (zone) => report({ stage: "zone-filled", zone }),
      }).catch((error: unknown) => {
        // Images already made stay in the cache, so resuming does not pay for them twice.
        if (error instanceof ImageServiceDown) {
          throw new ImagesUnavailable(`design:${req.label} stopped: ${error.message}`);
        }
        throw error;
      });
      zones = readZones(req.workDir);
    }
  }
  if (req.review) {
    if (existsSync(verdictFile)) {
      reviewed = readFileSync(verdictFile, "utf8").trim() === "send" ? "send" : "revise";
    } else {
      // A second pair of eyes: a designer marking their own work is lenient, a reviewer is not.
      if (!draft) {
        draft = await build();
        announceDraft(draft);
      }
      report({ stage: "review-started", of: "email" });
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
      report({
        stage: "review-finished",
        of: "email",
        verdict: reviewed,
        reviewFile,
        imageDefects: inspection.images.length,
      });
    }
    if (reviewed === "revise" && existsSync(reviewFile)) {
      // A zoned email is revised as what its fills made it: one that may have images remade
      // if any were generated, and one that may not if every picture is the brand's own.
      const revisedAs: Imagery =
        imagery !== "zones"
          ? imagery
          : zones.some((z) => z.fill?.source === "generated")
            ? "generate"
            : "assets-only";
      report({ stage: "revision-started", of: "email" });
      const revision = await designRunner({
        ...designer(revisedAs),
        label: `design:${req.label}:revise`,
        prompt: revisePrompt(imagery, zones),
      });
      agent = combine(agent, revision);
      stopIfImagesDown("revise");
      report({ stage: "revised", of: "email" });
    }
  }
  // The final build is ours, not the agent's, so results never depend on its last render.
  const final = await build();
  if (imagery === "zones") zones = pruneZones(req.workDir, final.zonesPlaced);
  // Whatever the retoucher still finds is reported with the result, not looped on.
  if (req.review) {
    const last = await inspectImages({
      workDir: req.workDir,
      html: readFileSync(final.compiledFile, "utf8"),
      label: `inspect:design:${req.label}:revise`,
      model: models.inspector,
      runner: inspectRunner,
    });
    imageDefects = last.images;
  }
  const result = finish("final", final);
  report({
    stage: "final",
    previewFile: final.previewFile,
    checksPass: final.report.pass,
    zones,
  });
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
