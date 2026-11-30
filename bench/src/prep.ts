import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runWithClaudeCli } from "@athanic/engine";
import { BENCH_ROOT, brandDir, listBrands, readSources } from "./paths.ts";

const prompt = (name: string) => readFileSync(path.join(BENCH_ROOT, "prompts", name), "utf8");
const BENCH_BIN = path.join(BENCH_ROOT, "bin");

export const caseDir = (slug: string, n: number) => path.join(BENCH_ROOT, "cases", `${slug}-${n}`);

/**
 * Builds a brand kit from the brand's reference emails and website. The agent works in a
 * scratch directory that contains only the references, so it cannot see the held-out emails.
 */
export async function buildKit(slug: string): Promise<void> {
  const sources = readSources(slug);
  const work = mkdtempSync(path.join(tmpdir(), `kit-${slug}-`));
  cpSync(path.join(brandDir(slug), "refs"), path.join(work, "refs"), { recursive: true });
  const result = await runWithClaudeCli({
    label: `kit:${slug}`,
    systemPrompt: prompt("kit-builder.md"),
    prompt: `Brand: ${sources.brand}\nWebsite: ${sources.site}\n\nBuild the brand kit in this directory.`,
    cwd: work,
    commands: ["bench", "athanic", "cp", "mkdir", "ls"],
    effort: "high",
    timeoutMs: 40 * 60_000,
  });
  if (!existsSync(path.join(work, "kit.md"))) throw new Error(`kit:${slug} wrote no kit.md`);
  cpSync(path.join(work, "kit.md"), path.join(brandDir(slug), "kit.md"));
  rmSync(path.join(brandDir(slug), "assets"), { recursive: true, force: true });
  if (existsSync(path.join(work, "assets"))) {
    cpSync(path.join(work, "assets"), path.join(brandDir(slug), "assets"), { recursive: true });
  }
  console.log(
    `kit:${slug} done — $${result.seatUsd.toFixed(2)} seat value, ${Math.round(result.durationMs / 1000)}s. ${result.text.slice(0, 160)}`,
  );
}

/** Writes the brief for one held-out email. The agent sees the target; the designer never will. */
export async function buildBrief(slug: string, n: number): Promise<void> {
  const sources = readSources(slug);
  const target = sources.heldout[n - 1];
  if (!target) throw new Error(`${slug} has no held-out email ${n}`);
  const work = mkdtempSync(path.join(tmpdir(), `brief-${slug}-${n}-`));
  cpSync(path.join(brandDir(slug), "heldout", target.id), path.join(work, "target"), {
    recursive: true,
  });
  const result = await runWithClaudeCli({
    label: `brief:${slug}-${n}`,
    systemPrompt: prompt("brief-writer.md"),
    prompt: `Brand: ${sources.brand}\nWebsite: ${sources.site}\n\nWrite the brief in this directory.`,
    cwd: work,
    commands: ["bench", "cp", "mkdir", "ls"],
    effort: "medium",
    timeoutMs: 30 * 60_000,
  });
  if (!existsSync(path.join(work, "brief.md")))
    throw new Error(`brief:${slug}-${n} wrote no brief.md`);
  const out = caseDir(slug, n);
  mkdirSync(out, { recursive: true });
  cpSync(path.join(work, "brief.md"), path.join(out, "brief.md"));
  rmSync(path.join(out, "assets"), { recursive: true, force: true });
  if (existsSync(path.join(work, "assets")))
    cpSync(path.join(work, "assets"), path.join(out, "assets"), { recursive: true });
  console.log(
    `brief:${slug}-${n} done — $${result.seatUsd.toFixed(2)} seat value. ${result.text.slice(0, 160)}`,
  );
}

export async function prep(kind: string, slugs: string[]): Promise<void> {
  const brands = slugs.length ? slugs : listBrands();
  process.env.PATH = `${BENCH_BIN}:${process.env.PATH ?? ""}`;
  const jobs =
    kind === "kit"
      ? brands.map((slug) => buildKit(slug))
      : brands.flatMap((slug) => readSources(slug).heldout.map((_, i) => buildBrief(slug, i + 1)));
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error(String(r.reason));
}
