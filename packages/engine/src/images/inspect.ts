import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export interface Swatch {
  hex: string;
  /** Share of the image this colour covers, 0 to 1. */
  share: number;
}

const toHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/**
 * The dominant flat colours of an image, measured rather than guessed. Colours are bucketed
 * coarsely and each bucket reports its true average, so brand colours come back exact enough
 * to use as hex values.
 */
export async function dominantColours(file: string, count = 8): Promise<Swatch[]> {
  const { data, info } = await sharp(file)
    .resize({ width: 160, withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bucket.n += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }
  const total = data.length / info.channels;
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((b) => ({ hex: toHex(b.r / b.n, b.g / b.n, b.b / b.n), share: b.n / total }));
}

/** Cuts a rectangle out of an image, in pixels of the source image. */
export async function cropImage(
  input: string,
  out: string,
  box: { left: number; top: number; width: number; height: number },
): Promise<{ width: number; height: number }> {
  const meta = await sharp(input).metadata();
  const left = Math.max(0, Math.min(box.left, (meta.width ?? 1) - 1));
  const top = Math.max(0, Math.min(box.top, (meta.height ?? 1) - 1));
  const width = Math.min(box.width, (meta.width ?? 0) - left);
  const height = Math.min(box.height, (meta.height ?? 0) - top);
  await mkdir(path.dirname(path.resolve(out)), { recursive: true });
  await sharp(input).extract({ left, top, width, height }).toFile(out);
  return { width, height };
}
