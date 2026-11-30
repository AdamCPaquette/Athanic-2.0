import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export interface TileOptions {
  /** Tile height in image pixels. */
  tileHeight: number;
  /** Rows repeated between consecutive tiles so content cut by a seam is seen whole once. */
  overlap: number;
  /** Tiles are resized to this width first, so every image is read at a known scale. */
  width?: number;
  format?: "png" | "jpeg";
}

/**
 * Vision models downscale very tall images until text is unreadable, so a full-length email
 * is cut into screen-sized tiles that are each read at full resolution.
 */
export async function sliceIntoTiles(
  input: string | Buffer,
  outDir: string,
  prefix: string,
  opts: TileOptions,
): Promise<string[]> {
  await mkdir(outDir, { recursive: true });
  let image = sharp(input);
  const meta = await image.metadata();
  if (!meta.width || !meta.height) throw new Error("Cannot read image dimensions");
  let { width, height } = meta;
  if (opts.width && opts.width !== width) {
    height = Math.round((height * opts.width) / width);
    width = opts.width;
    image = sharp(await image.resize({ width }).toBuffer());
  }
  const buffer = await image.toBuffer();
  const step = opts.tileHeight - opts.overlap;
  const count = height <= opts.tileHeight ? 1 : Math.ceil((height - opts.overlap) / step);
  const ext = opts.format === "jpeg" ? "jpg" : "png";
  const paths: string[] = [];
  for (let i = 0; i < count; i++) {
    const top = Math.min(i * step, Math.max(0, height - opts.tileHeight));
    const tileHeight = Math.min(opts.tileHeight, height - top);
    const file = path.join(outDir, `${prefix}-${String(i + 1).padStart(2, "0")}.${ext}`);
    const tile = sharp(buffer).extract({ left: 0, top, width, height: tileHeight });
    await (opts.format === "jpeg" ? tile.jpeg({ quality: 82 }) : tile.png()).toFile(file);
    paths.push(file);
  }
  return paths;
}

/** One small image of the whole email, for judging overall rhythm rather than detail. */
export async function writeOverview(
  input: string | Buffer,
  outFile: string,
  maxHeight = 1500,
  maxWidth = 800,
): Promise<void> {
  await mkdir(path.dirname(outFile), { recursive: true });
  await sharp(input)
    .resize({ height: maxHeight, width: maxWidth, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toFile(outFile);
}
