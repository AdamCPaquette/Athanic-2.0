import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type CheckReport, checkEmail } from "./check/index.ts";
import { compileEmail } from "./compile/index.ts";
import { renderEmail, type ViewportRender } from "./render/screenshot.ts";

export interface BuildOutput {
  compiledFile: string;
  renders: ViewportRender[];
  report: CheckReport;
  bytes: number;
}

/** Compile, render and check one email. The single entry point used by people and agents. */
export async function buildEmail(source: string, outDir = "render"): Promise<BuildOutput> {
  const compiled = await compileEmail(source);
  // The compiled file sits beside the source so relative image paths keep working.
  const compiledFile = path.join(path.dirname(source), "email.compiled.html");
  await writeFile(compiledFile, compiled.html);
  const renders = await renderEmail(compiledFile, outDir);
  const report = checkEmail(compiled, renders);
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "checks.json"), JSON.stringify(report, null, 2));
  return { compiledFile, renders, report, bytes: compiled.bytes };
}
