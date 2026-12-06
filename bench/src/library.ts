import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { type AgentRunner, buildLibrary, runWithClaudeCli } from "@athanic/engine";
import { InputsRejected, rejectingBadInputs } from "./inputs.ts";
import { brandDir, listBrands } from "./paths.ts";
import { finishAll } from "./prep.ts";

/**
 * Stocks one brand's section library, unless it has one. The builder studies the same
 * reference emails the kit was written from, so it is given the same way to say they are
 * wrong: a library built on another brand's emails is as useless as a kit built on them.
 */
export async function stockLibrary(
  slug: string,
  dir: string,
  runner: AgentRunner = runWithClaudeCli,
): Promise<void> {
  const outDir = path.join(dir, "library");
  if (existsSync(path.join(outDir, "shell.html"))) {
    console.log(`library:${slug} already exists`);
    return;
  }
  // Without a kit the brand's inputs were never accepted (or were rejected since).
  if (!existsSync(path.join(dir, "kit.md"))) {
    throw new Error(
      `library:${slug} has no brand kit to build from; run "bench prep kit ${slug}".`,
    );
  }
  const workDir = mkdtempSync(path.join(tmpdir(), `library-${slug}-`));
  // The objection is raised inside buildLibrary, before it copies anything into place.
  const result = await buildLibrary({
    label: slug,
    brandDir: dir,
    workDir,
    outDir,
    runner: rejectingBadInputs(runner),
  }).catch((error: unknown) => {
    // Work on rejected material is thrown away; any other failure keeps it to be looked at.
    if (error instanceof InputsRejected) rmSync(workDir, { recursive: true, force: true });
    throw error;
  });
  console.log(
    `library:${slug} done — $${result.seatUsd.toFixed(2)} seat value. ${result.text.slice(0, 300)}`,
  );
}

/** Stocks the section library of each brand that does not have one yet. */
export async function stockLibraries(slugs: string[]): Promise<void> {
  const brands = slugs.length ? slugs : listBrands();
  await finishAll(brands.map((slug) => stockLibrary(slug, brandDir(slug))));
}
