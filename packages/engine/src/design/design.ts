import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { type AgentResult, type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";
import { buildEmail } from "../build.ts";
import type { CheckReport } from "../check/index.ts";
import type { Medium } from "../compile/index.ts";
import { readSpend } from "../spend.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");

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
  desktopFull: string;
  mobileFull: string;
}

export function designerSystemPrompt(medium: Medium): string {
  const base = readFileSync(path.join(PROMPTS, "designer.md"), "utf8");
  const rules = readFileSync(path.join(PROMPTS, `medium-${medium}.md`), "utf8");
  return base.replace("{{MEDIUM}}", rules.trim());
}

/** Lays out the designer's working directory: the brief, the brand, and nothing else. */
export function prepareWorkDir(req: DesignRequest): void {
  mkdirSync(req.workDir, { recursive: true });
  cpSync(req.briefFile, path.join(req.workDir, "brief.md"));
  const brand = path.join(req.workDir, "brand");
  mkdirSync(brand, { recursive: true });
  cpSync(path.join(req.brandDir, "kit.md"), path.join(brand, "kit.md"));
  for (const dir of ["assets", "refs"]) {
    const from = path.join(req.brandDir, dir);
    if (existsSync(from)) {
      cpSync(from, path.join(brand, dir), {
        recursive: true,
        // The full-length originals are unreadable at model resolution; tiles replace them.
        filter: (src) => path.basename(src) !== "full.jpg",
      });
    }
  }
  if (req.assetsDir && existsSync(req.assetsDir)) {
    cpSync(req.assetsDir, path.join(req.workDir, "assets"), { recursive: true });
  }
  mkdirSync(path.join(req.workDir, "images"), { recursive: true });
}

/**
 * Designs one campaign email. A design agent studies the brand's real emails, plans, makes
 * imagery, writes the email, then renders it and revises against what it sees.
 */
export async function designEmail(req: DesignRequest): Promise<DesignResult> {
  const medium = req.medium ?? "html";
  const runner = req.runner ?? runWithClaudeCli;
  prepareWorkDir(req);
  const spendBefore = readSpend().length;
  const agent = await runner({
    label: `design:${req.label}`,
    systemPrompt: designerSystemPrompt(medium),
    prompt: "Design the campaign email described in brief.md.",
    cwd: req.workDir,
    model: req.model,
    commands: ["athanic"],
    effort: req.effort ?? "high",
    timeoutMs: 45 * 60_000,
  });
  const sourceFile = path.join(req.workDir, medium === "mjml" ? "email.mjml" : "email.html");
  if (!existsSync(sourceFile)) {
    throw new Error(`design:${req.label} finished without writing ${path.basename(sourceFile)}`);
  }
  // The final build is ours, not the agent's, so results never depend on its last render.
  const build = await buildEmail(sourceFile, path.join(req.workDir, "render"));
  const imageSpend = readSpend()
    .slice(spendBefore)
    .filter((e) => e.kind === "image");
  const full = (name: string) => build.renders.find((r) => r.viewport.name === name)?.full ?? "";
  const result: DesignResult = {
    workDir: req.workDir,
    sourceFile,
    compiledFile: build.compiledFile,
    report: build.report,
    agent,
    imageUsd: imageSpend.reduce((sum, e) => sum + e.usd, 0),
    images: imageSpend.length,
    desktopFull: full("desktop"),
    mobileFull: full("mobile"),
  };
  writeFileSync(
    path.join(req.workDir, "result.json"),
    JSON.stringify(
      {
        label: req.label,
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
