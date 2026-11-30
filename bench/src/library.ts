import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildLibrary } from "@athanic/engine";
import { brandDir, listBrands } from "./paths.ts";

/** Stocks the section library of each brand that does not have one yet. */
export async function stockLibraries(slugs: string[]): Promise<void> {
  const jobs = (slugs.length ? slugs : listBrands()).map(async (slug) => {
    const outDir = path.join(brandDir(slug), "library");
    if (existsSync(path.join(outDir, "shell.html"))) {
      console.log(`library:${slug} already exists`);
      return;
    }
    const result = await buildLibrary({
      label: slug,
      brandDir: brandDir(slug),
      workDir: mkdtempSync(path.join(tmpdir(), `library-${slug}-`)),
      outDir,
    });
    console.log(
      `library:${slug} done — $${result.seatUsd.toFixed(2)} seat value. ${result.text.slice(0, 300)}`,
    );
  });
  for (const r of await Promise.allSettled(jobs)) {
    if (r.status === "rejected") console.error(String(r.reason));
  }
}
