import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { type CheckReport, checkEmail } from "./check/index.ts";
import { compileEmail, previewPersonalisation } from "./compile/index.ts";
import { assembleEmail, type EmailSpec } from "./library/assemble.ts";
import { renderEmail, type ViewportRender } from "./render/screenshot.ts";
import { readZones } from "./zones/manifest.ts";
import { markZones, zoneFindings } from "./zones/markup.ts";

export interface BuildOutput {
  compiledFile: string;
  /** The compiled email as a subscriber with no data sees it: what was drawn and checked. */
  previewFile: string;
  renders: ViewportRender[];
  report: CheckReport;
  bytes: number;
  /** The ids of the image zones the email shows, filled or not. */
  zonesPlaced: string[];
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
  // An email drafted with image zones gets each one marked, so an app can find and target it.
  const zones = readZones(dir);
  let zonesPlaced: string[] = [];
  if (zones.length) {
    const marked = markZones(compiled.html, zones);
    compiled.html = marked.html;
    compiled.bytes = Buffer.byteLength(marked.html, "utf8");
    zonesPlaced = marked.placed;
  }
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
  if (zones.length) {
    const found = zoneFindings(zones, zonesPlaced, renders);
    report.findings.push(...found);
    report.pass = report.pass && found.every((f) => f.severity !== "fail");
    // Where each zone is drawn at each width, for drawing over a screenshot of the email.
    const boxes = renders.flatMap((r) =>
      r.metrics.zones.map((z) => ({ viewport: r.viewport.name, ...z })),
    );
    await writeFile(path.join(outDir, "zones.json"), JSON.stringify(boxes, null, 2));
  }
  // Written last: its arrival tells a watcher that this render is complete.
  await writeFile(path.join(outDir, "checks.json"), JSON.stringify(report, null, 2));
  return { compiledFile, previewFile, renders, report, bytes: compiled.bytes, zonesPlaced };
}
