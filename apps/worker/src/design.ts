import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { designEmail } from "@athanic/engine";
import { type JobHandler, PermanentJobError } from "@athanic/platform";
import { writeBrandDirectory } from "./brand-files.ts";
import type { HandlerDeps } from "./handlers.ts";
import { jobLabel, recordJobSpend } from "./spend.ts";

/**
 * Designs one email for a brand from a written brief, by calling the engine's `designEmail`.
 *
 * This is the wiring for the campaign studio, not the studio: it proves a queued job can lay
 * a brand out for the engine, run a design that resumes after an interruption, and account
 * for its cost. What it does not do yet is recorded where the result is returned.
 */
export function emailDesign(deps: HandlerDeps): JobHandler {
  const { db, store } = deps;
  const design = deps.design ?? designEmail;
  return async (job, context) => {
    const brandId = job.brandId;
    const brief = job.payload.brief;
    if (!brandId) throw new PermanentJobError("A design job needs a brand.");
    if (typeof brief !== "string" || !brief.trim()) {
      throw new PermanentJobError("A design job needs a brief.");
    }
    // The engine treats a working directory that already holds a brief as an interrupted
    // design and continues it, so the inputs are only laid out for a fresh start.
    const workDir = path.join(deps.workRoot, job.id);
    const inputDir = path.join(deps.workRoot, `${job.id}.input`);
    const briefFile = path.join(inputDir, "brief.md");
    const brandDir = path.join(inputDir, "brand");
    if (!existsSync(path.join(workDir, "brief.md"))) {
      await rm(inputDir, { recursive: true, force: true });
      await mkdir(inputDir, { recursive: true });
      await writeFile(briefFile, brief);
      await writeBrandDirectory(db, store, job.organizationId, brandId, brandDir);
    }
    await context.progress("Designing the email");
    try {
      const result = await design({
        label: jobLabel(job),
        briefFile,
        brandDir,
        workDir,
        // Hybrid, the product's default, needs the brand's section library, which the app
        // does not keep yet; until it does, every design is made fresh for its brief.
        mode: "bespoke",
        review: job.payload.review !== false,
        model: deps.model,
        runner: deps.runner,
      });
      // Only the compiled HTML is kept so far. Its images still sit in the working
      // directory and are referred to by relative path; saving them, and the campaign this
      // email belongs to, is the campaign studio's work.
      const htmlKey = `org/${job.organizationId}/brand/${brandId}/design/${job.id}/email.html`;
      await store.put(htmlKey, await readFile(result.compiledFile), "text/html; charset=utf-8");
      return {
        htmlKey,
        checksPass: result.report.pass,
        seatUsd: result.agent.seatUsd,
        imageUsd: result.imageUsd,
        images: result.images,
      };
    } finally {
      await recordJobSpend(db, job);
    }
  };
}
