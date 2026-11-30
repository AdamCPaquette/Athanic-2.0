import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { BENCH_ROOT, brandDir, listBrands } from "./paths.ts";

/**
 * Brand and product images are third-party material and are not committed. Each assets
 * directory instead has a committed `assets.json` recording where every file came from, so a
 * fresh checkout can download them again.
 */
export interface AssetRecord {
  file: string;
  /** Where the image was downloaded from. Absent for files made by cropping or redrawing. */
  url?: string;
}

const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** Every assets directory in the benchmark, with the manifest that describes it. */
export function assetDirs(): { dir: string; manifest: string }[] {
  const brands = listBrands().map((slug) => brandDir(slug));
  const casesRoot = path.join(BENCH_ROOT, "cases");
  const cases = existsSync(casesRoot)
    ? readdirSync(casesRoot).map((id) => path.join(casesRoot, id))
    : [];
  return [...brands, ...cases].map((base) => ({
    dir: path.join(base, "assets"),
    manifest: path.join(base, "assets.json"),
  }));
}

/**
 * Records the source URL of each asset by matching it, byte for byte, to an image saved by
 * `bench grab` somewhere under the given directories.
 */
export function indexAssets(grabRoots: string[]): void {
  const sources = new Map<string, string>();
  for (const root of grabRoots.filter((r) => existsSync(r))) {
    for (const pageFile of walk(root).filter((f) => path.basename(f) === "page.json")) {
      const page = JSON.parse(readFileSync(pageFile, "utf8")) as {
        images?: { file: string; src: string }[];
      };
      for (const image of page.images ?? []) {
        const file = path.join(path.dirname(pageFile), image.file);
        if (existsSync(file)) sources.set(sha(file), image.src);
      }
    }
  }
  for (const { dir, manifest } of assetDirs()) {
    if (!existsSync(dir)) continue;
    const previous = existsSync(manifest)
      ? (JSON.parse(readFileSync(manifest, "utf8")) as AssetRecord[])
      : [];
    const records: AssetRecord[] = readdirSync(dir)
      .filter((f) => statSync(path.join(dir, f)).isFile())
      .sort()
      .map((file) => {
        const url =
          sources.get(sha(path.join(dir, file))) ?? previous.find((p) => p.file === file)?.url;
        return url ? { file, url } : { file };
      });
    writeFileSync(manifest, `${JSON.stringify(records, null, 2)}\n`);
    const missing = records.filter((r) => !r.url).length;
    console.log(
      `${path.relative(BENCH_ROOT, dir)}: ${records.length} assets, ${missing} without a source URL`,
    );
  }
}

/** Downloads any asset that is listed in a manifest but missing on disk. */
export async function restoreAssets(): Promise<void> {
  for (const { dir, manifest } of assetDirs()) {
    if (!existsSync(manifest)) continue;
    const records = JSON.parse(readFileSync(manifest, "utf8")) as AssetRecord[];
    for (const record of records) {
      const out = path.join(dir, record.file);
      if (existsSync(out)) continue;
      if (!record.url) {
        console.warn(
          `${path.relative(BENCH_ROOT, out)}: no source URL; rebuild the kit to recreate it.`,
        );
        continue;
      }
      const response = await fetch(record.url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!response.ok) {
        console.warn(`${path.relative(BENCH_ROOT, out)}: download failed (${response.status})`);
        continue;
      }
      mkdirSync(dir, { recursive: true });
      // Same processing as `bench grab`, so a restored file matches the original.
      const image = sharp(Buffer.from(await response.arrayBuffer())).resize({
        width: 1600,
        withoutEnlargement: true,
      });
      await (path.extname(out) === ".png" ? image.png() : image.jpeg({ quality: 88 })).toFile(out);
      console.log(`restored ${path.relative(BENCH_ROOT, out)}`);
    }
  }
}
