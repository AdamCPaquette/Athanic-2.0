import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { type CheckReport, checkEmail } from "./check/index.ts";
import { compileEmail, previewPersonalisation } from "./compile/index.ts";
import { assembleEmail, type EmailSpec } from "./library/assemble.ts";
import { renderEmail, type ViewportRender } from "./render/screenshot.ts";

export interface BuildOutput {
  compiledFile: string;
  renders: ViewportRender[];
  report: CheckReport;
  bytes: number;
}

/** Where a working directory keeps its section library, if it has one. */
export function findLibrary(dir: string): string | undefined {
  return [path.join(dir, "brand", "library"), path.join(dir, "library")].find((d) =>
    existsSync(path.join(d, "shell.html")),
  );
}

/** The file a working directory's email is authored in, by precedence. */
export function findSource(dir: string): string | undefined {
  return ["email.json", "email.mjml", "email.html"]
    .map((f) => path.join(dir, f))
    .find((f) => existsSync(f));
}

/**
 * Compile, render and check one email. The single entry point used by people and agents.
 * A `.json` source is an email assembled from library sections; anything else is markup.
 */
export async function buildEmail(source: string, outDir = "render"): Promise<BuildOutput> {
  const dir = path.dirname(source);
  const name = path.basename(source, path.extname(source));
  let markup = source;
  let assemblyProblems: string[] = [];
  if (path.extname(source) === ".json") {
    const libraryDir = findLibrary(dir);
    if (!libraryDir)
      throw new Error("No section library found (expected brand/library/shell.html).");
    const spec = JSON.parse(await readFile(source, "utf8")) as EmailSpec;
    const assembled = assembleEmail(spec, libraryDir);
    assemblyProblems = assembled.problems;
    markup = path.join(dir, `${name}.html`);
    await writeFile(markup, assembled.html);
  }
  const compiled = await compileEmail(markup);
  // The compiled file sits beside the source so relative image paths keep working.
  const compiledFile = path.join(dir, `${name}.compiled.html`);
  await writeFile(compiledFile, compiled.html);
  // What gets screenshotted and checked is the email as a subscriber with no data sees it.
  const previewFile = path.join(dir, `${name}.preview.html`);
  const preview = { ...compiled, html: previewPersonalisation(compiled.html) };
  await writeFile(previewFile, preview.html);
  const renders = await renderEmail(previewFile, outDir);
  const report = checkEmail(preview, renders);
  report.findings.unshift(
    ...assemblyProblems.map((message) => ({
      rule: "assembly",
      severity: "fail" as const,
      message,
    })),
  );
  report.pass = report.pass && assemblyProblems.length === 0;
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "checks.json"), JSON.stringify(report, null, 2));
  return { compiledFile, renders, report, bytes: compiled.bytes };
}
