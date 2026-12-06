import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { BlockedUrlError, buildBrandKit, IntakeRejected } from "@athanic/engine";
import {
  createDraftKit,
  DomainError,
  getBrand,
  getKitFromJob,
  type JobHandler,
  type KitFile,
  listAssets,
  PermanentJobError,
  recordAsset,
  type StoredFile,
  storeImage,
  withOrganization,
} from "@athanic/platform";
import { writeReferenceEmails } from "./brand-files.ts";
import type { HandlerDeps } from "./handlers.ts";
import { jobLabel, recordJobSpend } from "./spend.ts";

/**
 * Brand intake: from a brand's website address to a draft brand kit a person can review.
 *
 * The work happens in a directory named after the job. If the job is interrupted and taken
 * up again, the engine continues from what that directory already holds, and a job that had
 * already written its kit returns it instead of writing another.
 */
export function brandIntake(deps: HandlerDeps): JobHandler {
  const { db, store } = deps;
  return async (job, context) => {
    const brandId = job.brandId;
    if (!brandId) throw new PermanentJobError("A brand intake job needs a brand.");
    const { organizationId } = job;
    const { brand, written, emails } = await withOrganization(db, organizationId, async (t) => ({
      brand: await getBrand(t, brandId),
      written: await getKitFromJob(t, job.id),
      emails: await listAssets(t, brandId, { kind: "reference_email" }),
    }));
    if (written) return { kitId: written.id, version: written.version };
    if (!brand.websiteUrl) {
      throw new PermanentJobError("This brand has no website address to read.");
    }

    const workDir = path.join(deps.workRoot, job.id);
    await rm(path.join(workDir, "refs"), { recursive: true, force: true });
    const references = await writeReferenceEmails(store, emails, path.join(workDir, "refs"));
    await context.progress(
      references ? `Studying the website and ${references} real emails` : "Studying the website",
    );

    let built: Awaited<ReturnType<typeof buildBrandKit>>;
    try {
      built = await buildBrandKit({
        label: jobLabel(job),
        brandName: brand.name,
        siteUrl: brand.websiteUrl,
        workDir,
        model: deps.model,
        runner: deps.runner,
        grab: deps.grab,
      });
    } catch (error) {
      // An address we will not fetch, or material the designer rejected, stays wrong.
      if (error instanceof BlockedUrlError || error instanceof IntakeRejected) {
        throw new PermanentJobError(error.message);
      }
      throw error;
    } finally {
      await recordJobSpend(db, job);
    }

    await context.progress("Saving the kit");
    const stored: (StoredFile & { name: string })[] = [];
    const skipped: string[] = [];
    for (const name of built.assets) {
      try {
        const body = await readFile(path.join(built.assetsDir, name));
        const file = await storeImage(store, { organizationId, brandId, filename: name, body });
        stored.push({ ...file, name });
      } catch (error) {
        // The designer may leave a file that is not an image we accept; the kit goes ahead
        // without it and the result says so.
        if (!(error instanceof DomainError)) throw error;
        skipped.push(name);
      }
    }
    const content = await readFile(built.kitFile, "utf8");
    try {
      const kit = await withOrganization(db, organizationId, async (tenant) => {
        const files: KitFile[] = [];
        for (const { name, ...file } of stored) {
          const asset = await recordAsset(tenant, file, {
            kind: /^logo/i.test(name) ? "logo" : "image",
            origin: "intake",
            sourceJobId: job.id,
          });
          files.push({ name, assetId: asset.id });
        }
        return createDraftKit(tenant, {
          brandId,
          content,
          origin: "intake",
          files,
          sourceJobId: job.id,
          createdByUserId: job.createdByUserId ?? undefined,
        });
      });
      // The directory holds the brand's own site material; nothing needs it once the kit
      // and its files are saved.
      await rm(workDir, { recursive: true, force: true });
      return {
        kitId: kit.id,
        version: kit.version,
        files: stored.length,
        skippedFiles: skipped,
        seatUsd: built.agent.seatUsd,
      };
    } catch (error) {
      await Promise.allSettled(stored.map((file) => store.delete(file.storageKey)));
      throw error;
    }
  };
}
