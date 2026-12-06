import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { type AgentRunner, runWithClaudeCli } from "@athanic/engine";
import { InputsRejected, rejectingBadInputs } from "./inputs.ts";
import { BENCH_ROOT, type BrandSources, brandDir, listBrands, readSources } from "./paths.ts";

const prompt = (name: string) => readFileSync(path.join(BENCH_ROOT, "prompts", name), "utf8");
const BENCH_BIN = path.join(BENCH_ROOT, "bin");

export const caseDir = (slug: string, n: number) => path.join(BENCH_ROOT, "cases", `${slug}-${n}`);

/**
 * When an agent rejects its inputs, nothing made from them may stay where a later step would
 * pick it up: not the scratch work, and not the file an earlier run published from the same
 * material. Removing that file is what stops the run and the library builder for this brand.
 */
function withdraw(error: unknown, work: string, published: string): never {
  if (error instanceof InputsRejected) {
    rmSync(work, { recursive: true, force: true });
    if (existsSync(published)) {
      rmSync(published);
      error.message += ` Removed ${path.basename(published)} from an earlier run on the same inputs.`;
    }
  }
  throw error;
}

export interface KitJob {
  slug: string;
  sources: BrandSources;
  /** The brand's directory: `refs/` is read from it, `kit.md` and `assets/` are written to it. */
  brandDir: string;
  runner?: AgentRunner;
}

/**
 * Builds a brand kit from the brand's reference emails and website. The agent works in a
 * scratch directory that contains only the references, so it cannot see the held-out emails.
 */
export async function buildKit(job: KitJob): Promise<void> {
  const { slug, sources } = job;
  const runner = rejectingBadInputs(job.runner ?? runWithClaudeCli);
  const kitFile = path.join(job.brandDir, "kit.md");
  const work = mkdtempSync(path.join(tmpdir(), `kit-${slug}-`));
  cpSync(path.join(job.brandDir, "refs"), path.join(work, "refs"), { recursive: true });
  const result = await runner({
    label: `kit:${slug}`,
    systemPrompt: prompt("kit-builder.md"),
    prompt: `Brand: ${sources.brand}\nWebsite: ${sources.site}\n\nBuild the brand kit in this directory.`,
    cwd: work,
    commands: ["bench", "athanic", "cp", "mkdir", "ls"],
    effort: "high",
    timeoutMs: 40 * 60_000,
  }).catch((error: unknown) => withdraw(error, work, kitFile));
  if (!existsSync(path.join(work, "kit.md"))) throw new Error(`kit:${slug} wrote no kit.md`);
  cpSync(path.join(work, "kit.md"), kitFile);
  rmSync(path.join(job.brandDir, "assets"), { recursive: true, force: true });
  if (existsSync(path.join(work, "assets"))) {
    cpSync(path.join(work, "assets"), path.join(job.brandDir, "assets"), { recursive: true });
  }
  console.log(
    `kit:${slug} done — $${result.seatUsd.toFixed(2)} seat value, ${Math.round(result.durationMs / 1000)}s. ${result.text.slice(0, 160)}`,
  );
}

export interface BriefJob extends KitJob {
  /** Which held-out email the brief is for, counting from 1. */
  n: number;
  /** Where `brief.md` and the campaign's `assets/` are written. */
  caseDir: string;
}

/** Writes the brief for one held-out email. The agent sees the target; the designer never will. */
export async function buildBrief(job: BriefJob): Promise<void> {
  const { slug, sources, n } = job;
  const runner = rejectingBadInputs(job.runner ?? runWithClaudeCli);
  const target = sources.heldout[n - 1];
  if (!target) throw new Error(`${slug} has no held-out email ${n}`);
  const briefFile = path.join(job.caseDir, "brief.md");
  const work = mkdtempSync(path.join(tmpdir(), `brief-${slug}-${n}-`));
  cpSync(path.join(job.brandDir, "heldout", target.id), path.join(work, "target"), {
    recursive: true,
  });
  const result = await runner({
    label: `brief:${slug}-${n}`,
    systemPrompt: prompt("brief-writer.md"),
    prompt: `Brand: ${sources.brand}\nWebsite: ${sources.site}\n\nWrite the brief in this directory.`,
    cwd: work,
    commands: ["bench", "cp", "mkdir", "ls"],
    effort: "medium",
    timeoutMs: 30 * 60_000,
  }).catch((error: unknown) => withdraw(error, work, briefFile));
  if (!existsSync(path.join(work, "brief.md")))
    throw new Error(`brief:${slug}-${n} wrote no brief.md`);
  mkdirSync(job.caseDir, { recursive: true });
  cpSync(path.join(work, "brief.md"), briefFile);
  rmSync(path.join(job.caseDir, "assets"), { recursive: true, force: true });
  if (existsSync(path.join(work, "assets")))
    cpSync(path.join(work, "assets"), path.join(job.caseDir, "assets"), { recursive: true });
  console.log(
    `brief:${slug}-${n} done — $${result.seatUsd.toFixed(2)} seat value. ${result.text.slice(0, 160)}`,
  );
}

/**
 * Runs every job to the end, then fails if any of them failed, so one brand's bad inputs do
 * not stop the others and the command still cannot be mistaken for a success.
 */
export async function finishAll(jobs: Promise<unknown>[]): Promise<void> {
  const failed = (await Promise.allSettled(jobs)).filter((r) => r.status === "rejected");
  for (const r of failed) console.error(r.reason instanceof Error ? r.reason.message : r.reason);
  if (failed.length) throw new Error(`${failed.length} of ${jobs.length} jobs failed.`);
}

export async function prep(kind: string, slugs: string[]): Promise<void> {
  const brands = slugs.length ? slugs : listBrands();
  process.env.PATH = `${BENCH_BIN}:${process.env.PATH ?? ""}`;
  const jobs = brands.flatMap((slug) => {
    const job = { slug, sources: readSources(slug), brandDir: brandDir(slug) };
    if (kind === "kit") return [buildKit(job)];
    return job.sources.heldout.map((_, i) =>
      buildBrief({ ...job, n: i + 1, caseDir: caseDir(slug, i + 1) }),
    );
  });
  await finishAll(jobs);
}
