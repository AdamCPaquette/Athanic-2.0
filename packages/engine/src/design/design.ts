import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { type AgentResult, type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";
import { buildEmail } from "../build.ts";
import type { CheckReport } from "../check/index.ts";
import type { Medium } from "../compile/index.ts";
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
  runner?: AgentRunner;
  effort?: "medium" | "high" | "xhigh";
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

const LIBRARY_INPUT =
  "- `brand/library/` — the brand's approved section library: `index.md`, one file per section, and `specimen-desktop.jpg` showing them rendered.\n";

export function designerSystemPrompt(medium: Medium, mode: DesignMode = "bespoke"): string {
  return prompt("designer.md")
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
    cpSync(req.libraryDir, path.join(req.workDir, "brand", "library"), { recursive: true });
    // Images the library's own sections refer to travel with it.
    const libraryImages = path.join(req.libraryDir, "images");
    if (existsSync(libraryImages)) {
      cpSync(libraryImages, path.join(req.workDir, "images"), { recursive: true });
    }
  }
}

/**
 * Designs one campaign email. A design agent studies the brand's real emails, plans, makes
 * imagery, writes the email, then renders it and revises against what it sees.
 */
export async function designEmail(req: DesignRequest): Promise<DesignResult> {
  const mode = req.mode ?? "bespoke";
  const medium = mode === "bespoke" ? (req.medium ?? "html") : "html";
  const runner = req.runner ?? runWithClaudeCli;
  prepareWorkDir(req);
  const spendBefore = readSpend().length;
  const agent = await runner({
    label: `design:${req.label}`,
    systemPrompt: designerSystemPrompt(medium, mode),
    prompt: "Design the campaign email described in brief.md.",
    cwd: req.workDir,
    model: req.model,
    commands: ["athanic"],
    effort: req.effort ?? "high",
    timeoutMs: 45 * 60_000,
  });
  const sourceName =
    mode === "library" ? "email.json" : medium === "mjml" ? "email.mjml" : "email.html";
  const sourceFile = path.join(req.workDir, sourceName);
  if (!existsSync(sourceFile)) {
    throw new Error(`design:${req.label} finished without writing ${sourceName}`);
  }
  // The final build is ours, not the agent's, so results never depend on its last render.
  const build = await buildEmail(sourceFile, path.join(req.workDir, "render"));
  const imageSpend = readSpend()
    .slice(spendBefore)
    .filter((e) => e.kind === "image" && e.label?.startsWith(`design:${req.label}|`));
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
        model: req.model ?? null,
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
