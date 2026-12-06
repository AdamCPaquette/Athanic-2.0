import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from "node:fs";
import path from "node:path";
import { type AgentResult, type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";
import { type GrabbedPage, grabPage } from "./grab.ts";

const PROMPT = path.resolve(import.meta.dirname, "../../prompts/kit-builder.md");

export interface BrandKitRequest {
  /** Short name for logs and the spend ledger. */
  label: string;
  brandName: string;
  /** The brand's public website. */
  siteUrl: string;
  /**
   * Directory the kit is built in. It may already hold `refs/` with the brand's real emails.
   * A directory left by an interrupted build is picked up where it stopped.
   */
  workDir: string;
  model?: string;
  runner?: AgentRunner;
  /** Captures a web page into a directory. Replaceable so tests need no browser. */
  grab?: (url: string, outDir: string) => Promise<GrabbedPage>;
}

export interface BrandKitResult {
  /** The kit, as markdown. */
  kitFile: string;
  /** The files the kit names: logo, product and lifestyle images. */
  assetsDir: string;
  /** Names of the files in `assetsDir`. */
  assets: string[];
  agent: AgentResult;
}

/** The material given for a brand cannot produce a kit, and trying again will not change it. */
export class IntakeRejected extends Error {}

const VERDICT = {
  type: "object",
  properties: {
    usable: { type: "boolean", description: "True if kit.md is a usable kit for this brand." },
    summary: { type: "string", description: "One line on what was written." },
    problem: { type: "string", description: "If not usable: what was wrong with the material." },
  },
  required: ["usable", "summary"],
  additionalProperties: false,
};

const NOT_RUN: AgentResult = {
  text: "",
  seatUsd: 0,
  durationMs: 0,
  turns: 0,
  outputTokens: 0,
  denied: [],
};

/**
 * Builds a draft brand kit from a brand's website and, when there are any, its real emails.
 * The home page is captured first, so an address that cannot be fetched fails before any
 * model is paid for. A brand designer agent then studies the material, captures a page or
 * two more, gathers the logo and imagery into `assets/` and writes `kit.md`.
 *
 * The agent's own verdict on its inputs is part of the result: if it says the material is
 * wrong (an error page, another company's site), the build fails instead of returning a kit.
 */
export async function buildBrandKit(req: BrandKitRequest): Promise<BrandKitResult> {
  const kitFile = path.join(req.workDir, "kit.md");
  const assetsDir = path.join(req.workDir, "assets");
  const home = path.join(req.workDir, "site", "home");
  mkdirSync(req.workDir, { recursive: true });
  let agent = NOT_RUN;
  // Each finished stage leaves its file behind, so a rerun starts at the first unfinished one.
  if (!existsSync(kitFile)) {
    const resumed = existsSync(path.join(home, "page.json"));
    if (!resumed) {
      const page = await (req.grab ?? grabPage)(req.siteUrl, home);
      if (!page.status || page.status >= 400) {
        throw new IntakeRejected(
          `The website answered with an error (${page.status ?? "no response"}): ${req.siteUrl}`,
        );
      }
    }
    const hasRefs = existsSync(path.join(req.workDir, "refs"));
    agent = await (req.runner ?? runWithClaudeCli)({
      label: `kit:${req.label}`,
      systemPrompt: readFileSync(PROMPT, "utf8").trim(),
      prompt: [
        `Brand: ${req.brandName}`,
        `Website: ${req.siteUrl}`,
        hasRefs ? "Reference emails are in refs/." : "No reference emails were supplied.",
        "",
        resumed
          ? "Build the brand kit in this directory. An earlier session here was interrupted: anything already in site/ and assets/ is your own unfinished work, so look at it and continue."
          : "Build the brand kit in this directory.",
      ].join("\n"),
      cwd: req.workDir,
      model: req.model,
      commands: ["athanic", "cp", "mkdir", "ls"],
      schema: VERDICT,
      effort: "high",
      timeoutMs: 40 * 60_000,
    });
    const verdict = agent.structured as { usable?: boolean; problem?: string } | undefined;
    if (verdict?.usable === false) {
      // A kit the agent itself disowned must not be found and used by a rerun.
      if (existsSync(kitFile)) renameSync(kitFile, `${kitFile}.rejected`);
      throw new IntakeRejected(
        `The brand kit could not be built from this material: ${verdict.problem ?? agent.text}`,
      );
    }
    if (!existsSync(kitFile)) throw new Error(`kit:${req.label} finished without writing kit.md`);
  }
  const assets = existsSync(assetsDir)
    ? readdirSync(assetsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .sort()
    : [];
  return { kitFile, assetsDir, assets, agent };
}
