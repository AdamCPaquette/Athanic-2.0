import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { listCases } from "./cases.ts";
import { normalise } from "./judge.ts";
import { runDir } from "./run.ts";

const COLUMN = 600;
const GAP = 24;
const HEADER = 44;

const caption = (text: string, width: number) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEADER}"><rect width="100%" height="100%" fill="#111"/><text x="${width / 2}" y="29" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">${text}</text></svg>`,
  );

/**
 * Writes one image per case showing emails side by side at the same scale: each named run's
 * result, then the real email the brand sent. For a person reviewing a run by eye.
 */
export async function writeSheets(runs: string[], only?: string[]): Promise<string[]> {
  const first = runs[0];
  if (!first) throw new Error("sheet needs at least one run");
  const outDir = path.join(runDir(first), "sheets");
  mkdirSync(outDir, { recursive: true });
  const written: string[] = [];
  for (const c of listCases(only)) {
    const columns: { label: string; image: Buffer }[] = [];
    for (const run of runs) {
      const shot = path.join(runDir(run), c.id, "render", "desktop-full.png");
      if (existsSync(shot)) columns.push({ label: run, image: await normalise(shot) });
    }
    if (!columns.length) continue;
    columns.push({ label: "real", image: await normalise(path.join(c.targetDir, "full.jpg")) });
    const heights = await Promise.all(
      columns.map(async (col) => (await sharp(col.image).metadata()).height ?? 0),
    );
    const width = columns.length * COLUMN + (columns.length - 1) * GAP;
    const file = path.join(outDir, `${c.id}.jpg`);
    await sharp({
      create: { width, height: Math.max(...heights) + HEADER, channels: 3, background: "#cfcfcf" },
    })
      .composite(
        columns.flatMap((col, i) => [
          { input: caption(col.label, COLUMN), left: i * (COLUMN + GAP), top: 0 },
          { input: col.image, left: i * (COLUMN + GAP), top: HEADER },
        ]),
      )
      .jpeg({ quality: 84 })
      .toFile(file);
    written.push(file);
    console.log(file);
  }
  return written;
}
