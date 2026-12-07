import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { AgentRunner } from "../agent/runner.ts";
import { type BuildOutput, buildEmail, findSource } from "../build.ts";
import { type ProgressListener, progressReporter } from "../design/progress.ts";
import { inspectImages } from "../images/inspect-image.ts";
import {
  generateImage,
  type ImageQuality,
  type ImageRequest,
  type ImageResult,
} from "../images/openai.ts";
import { findZone, readZones, writeZones, type Zone, type ZoneFill, zoneFile } from "./manifest.ts";

/** The picture cannot fill the zone: it is not an image, or far too small to show sharp. */
export class ZoneFillRejected extends Error {}

/** The point of a picture that must survive the crop, as fractions of its width and height. */
export interface Focus {
  x: number;
  y: number;
}

export interface FitOptions {
  /** Where to centre the crop. Without it the crop keeps the most eye-catching region. */
  focus?: Focus;
  /** Accept a picture with fewer pixels than the zone shows; it will look blurred. */
  allowSoft?: boolean;
}

export interface Fit {
  width: number;
  height: number;
  warnings: string[];
}

/** Image pixels per CSS pixel below which the floor checks call an image soft. */
const SHARP_ENOUGH = 1.4;

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

/**
 * Fits a picture to a zone: cropped to the zone's exact proportions, then scaled to two image
 * pixels per CSS pixel, never enlarged. The proportions are what matter. The email sizes the
 * image by width alone, so a fill of any other shape would move everything below it.
 */
export async function fitToZone(
  input: string | Buffer,
  out: string,
  zone: Pick<Zone, "width" | "height">,
  opts: FitOptions = {},
): Promise<Fit> {
  const name = typeof input === "string" ? path.basename(input) : "The generated image";
  const meta = await sharp(input)
    .metadata()
    .catch(() => undefined);
  // A phone photo is stored on its side with a note to turn it; measure it the way it is seen.
  const srcW = meta?.autoOrient?.width ?? meta?.width;
  const srcH = meta?.autoOrient?.height ?? meta?.height;
  if (!meta || !srcW || !srcH) {
    throw new ZoneFillRejected(
      `${name} is not an image that can be read. Supply a JPEG, PNG or WebP.`,
    );
  }
  const shape = zone.width / zone.height;
  const wider = srcW / srcH > shape;
  const cropW = wider ? Math.round(srcH * shape) : srcW;
  const cropH = wider ? srcH : Math.round(srcW / shape);
  const warnings: string[] = [];
  if (cropW < zone.width && !opts.allowSoft) {
    throw new ZoneFillRejected(
      `${name} is ${cropW}px wide once cropped to this zone's shape, and the zone is shown ${zone.width}px wide, so it would look blurred. Supply a picture at least ${Math.ceil(zone.width * SHARP_ENOUGH)}px wide; ${zone.width * 2}px is ideal.`,
    );
  }
  if (cropW < zone.width * SHARP_ENOUGH) {
    warnings.push(
      `The picture gives ${cropW}px for a zone shown ${zone.width}px wide, so it will look soft on high-density screens. ${zone.width * 2}px is ideal.`,
    );
  }
  const kept = (cropW * cropH) / (srcW * srcH);
  if (kept < 0.5) {
    warnings.push(
      `Only ${Math.round(kept * 100)}% of the picture fits this zone's ${zone.width}:${zone.height} shape; the rest is cropped away. Check the crop, or set a focal point.`,
    );
  }
  if ((meta.pages ?? 1) > 1) warnings.push("Only the first frame of the animation is used.");

  const width = Math.min(zone.width * 2, cropW);
  const height = Math.round(width / shape);
  let image = sharp(input).rotate();
  if (opts.focus) {
    const left = clamp(Math.round(opts.focus.x * srcW - cropW / 2), 0, srcW - cropW);
    const top = clamp(Math.round(opts.focus.y * srcH - cropH / 2), 0, srcH - cropH);
    image = image
      .extract({ left, top, width: cropW, height: cropH })
      .resize({ width, height, fit: "fill" });
  } else {
    image = image.resize({ width, height, fit: "cover", position: sharp.strategy.attention });
  }
  mkdirSync(path.dirname(out), { recursive: true });
  if (path.extname(out).toLowerCase() === ".png") {
    await image.png({ compressionLevel: 9 }).toFile(out);
  } else {
    await image.flatten({ background: "#ffffff" }).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  }
  return { width, height, warnings };
}

/** Anything that makes an image from a request. Faked in tests; the image service otherwise. */
export type ImageGenerator = (req: ImageRequest) => Promise<ImageResult>;

/**
 * The widest and tallest shapes an image is generated at. A zone outside them (a thin band
 * across the email) is generated at the nearest allowed shape and cropped through its middle.
 */
const WIDEST_SHAPE = 3;

/** The longer side of a generated image, enough for a full-width zone at 2x. */
const LONG_SIDE = 1536;

/** The size to generate a zone's image at: its own shape where allowed, in multiples of 16. */
export function generationSize(zone: Pick<Zone, "width" | "height">): {
  size: string;
  /** The zone is more extreme than any generated shape, so the result is cropped to it. */
  cropped: boolean;
} {
  const shape = zone.width / zone.height;
  const allowed = clamp(shape, 1 / WIDEST_SHAPE, WIDEST_SHAPE);
  const round16 = (n: number) => Math.round(n / 16) * 16;
  const w = allowed >= 1 ? LONG_SIDE : round16(LONG_SIDE * allowed);
  const h = allowed >= 1 ? round16(LONG_SIDE / allowed) : LONG_SIDE;
  return { size: `${w}x${h}`, cropped: allowed !== shape };
}

/** The prompt a zone is generated from: its brief, then whatever narrows or amends it. */
export function zonePrompt(zone: Zone, amendment?: string): string {
  const parts = [zone.brief];
  if (zone.overlay) {
    parts.push(
      `Live text will be set over this image: ${zone.overlay}. Keep that area quiet, with no detail a reader's eye would catch on.`,
    );
  }
  if (generationSize(zone).cropped) {
    parts.push(
      `Only a ${zone.width}:${zone.height} strip through the middle of this image will be shown. Keep everything that matters inside that strip.`,
    );
  }
  if (amendment?.trim()) {
    parts.push(
      `A change asked for by the brand, which wins wherever it differs from the above: ${amendment.trim()}`,
    );
  }
  return parts.join("\n\n");
}

export interface GenerateOptions {
  /** What the user asked to change about the brief. */
  prompt?: string;
  quality?: ImageQuality;
  /** Names the job in the spend ledger. */
  label?: string;
  generate?: ImageGenerator;
}

/** Generates a zone's image from its brief and fits it. Touches neither email nor manifest. */
async function generateFill(workDir: string, zone: Zone, opts: GenerateOptions): Promise<ZoneFill> {
  const file = `images/zone-${zone.id}.${zone.transparent ? "png" : "jpg"}`;
  // Generated at full size without loss, so the picture is compressed once, when it is fitted.
  const made = path.join(workDir, `images/zone-${zone.id}.src.png`);
  await (opts.generate ?? generateImage)({
    prompt: zonePrompt(zone, opts.prompt),
    out: made,
    size: generationSize(zone).size,
    refs: zone.refs.map((ref) => path.join(workDir, ref)),
    transparent: zone.transparent,
    quality: opts.quality,
    label: opts.label,
  });
  // Generated to the zone's shape, so this trims a few pixels at most and centres any crop.
  const fit = await fitToZone(made, path.join(workDir, file), zone, {
    focus: { x: 0.5, y: 0.5 },
    allowSoft: true,
  });
  unlinkSync(made);
  return {
    file,
    source: "generated",
    at: new Date().toISOString(),
    ...(opts.prompt?.trim() ? { amendment: opts.prompt.trim() } : {}),
    warnings: fit.warnings,
  };
}

/** Puts a fill into the email in place of whatever the zone showed, and records it. */
function placeFill(workDir: string, id: string, fill: ZoneFill): Zone {
  const zones = readZones(workDir);
  const zone = zones.find((z) => z.id === id);
  const source = findSource(workDir);
  if (!zone || !source) throw new Error(`No zone "${id}" to fill in ${workDir}.`);
  const shown = zoneFile(zone);
  if (shown !== fill.file) {
    // The path is swapped as text, so the author's markup comes through untouched.
    const text = readFileSync(source, "utf8");
    if (!text.includes(shown)) {
      throw new Error(`The email does not show zone "${id}" (${shown}), so it cannot be filled.`);
    }
    writeFileSync(source, text.replaceAll(shown, fill.file));
  }
  zone.fill = fill;
  writeZones(workDir, zones);
  return zone;
}

const rebuild = (workDir: string) =>
  buildEmail(findSource(workDir) ?? path.join(workDir, "email.html"), path.join(workDir, "render"));

export interface FilledZone {
  zone: Zone;
  /** What a person should know about the fit. Empty when the picture suits the zone. */
  warnings: string[];
  /** The email rebuilt and checked with the fill in place. */
  build: BuildOutput;
  /** What the retoucher found wrong with a generated fill. Empty when it passed. */
  defects: string[];
}

export interface FileFillRequest extends FitOptions {
  /** The drafted email's working directory. */
  workDir: string;
  zone: string;
  /** The picture the user supplied, anywhere on disk. */
  file: string;
  onProgress?: ProgressListener;
}

/**
 * Fills a zone with the user's own picture. It is cropped to the zone's proportions around
 * the focal point, refused if it is too small to show sharp, and kept apart from generated
 * images so the retoucher is never asked to judge the brand's own photography.
 */
export async function fillZoneFromFile(req: FileFillRequest): Promise<FilledZone> {
  const report = progressReporter(req.onProgress);
  const zone = findZone(req.workDir, req.zone);
  // Only a picture that is really see-through stays a PNG: a screenshot saved with an unused
  // alpha channel is a photograph, and a photograph belongs in a JPEG a tenth of the size.
  const opaque = await sharp(req.file)
    .stats()
    .then((s) => s.isOpaque)
    .catch(() => true);
  const file = `media/${zone.id}.${opaque ? "jpg" : "png"}`;
  const fit = await fitToZone(req.file, path.join(req.workDir, file), zone, req);
  const filled = placeFill(req.workDir, zone.id, {
    file,
    source: "upload",
    at: new Date().toISOString(),
    warnings: fit.warnings,
  });
  const build = await rebuild(req.workDir);
  report({ stage: "zone-filled", zone: filled });
  return { zone: filled, warnings: fit.warnings, build, defects: [] };
}

export interface GeneratedFillRequest extends GenerateOptions {
  workDir: string;
  zone: string;
  /** Have the retoucher inspect the result. On unless the whole set is inspected later. */
  inspect?: boolean;
  inspectorModel?: string;
  runner?: AgentRunner;
  onProgress?: ProgressListener;
}

/**
 * Fills a zone by generating from its brief, amended by the user's prompt if there is one.
 * The retoucher inspects the result as it does every generated image; what it finds is
 * returned, not acted on, so the person filling the zone decides whether to try again.
 */
export async function fillZoneByGenerating(req: GeneratedFillRequest): Promise<FilledZone> {
  const report = progressReporter(req.onProgress);
  const zone = findZone(req.workDir, req.zone);
  const fill = await generateFill(req.workDir, zone, req);
  const filled = placeFill(req.workDir, zone.id, fill);
  const build = await rebuild(req.workDir);
  let defects: string[] = [];
  if (req.inspect ?? true) {
    const inspection = await inspectImages({
      workDir: req.workDir,
      // The retoucher is pointed at this one image, not at every image the email uses.
      html: fill.file,
      label: `inspect:fill:${req.label ?? zone.id}`,
      model: req.inspectorModel,
      runner: req.runner,
    });
    defects = inspection.images.flatMap((i) => i.defects);
  }
  report({ stage: "zone-filled", zone: filled });
  return { zone: filled, warnings: fill.warnings, build, defects };
}

/**
 * Fills every empty zone from its brief, with nobody choosing: how a zoned draft finishes on
 * its own. The images are made side by side and placed one after another, then the email is
 * built once. Nothing is inspected here; the review that follows inspects the whole set.
 */
export async function fillEmptyZones(
  workDir: string,
  opts: Omit<GenerateOptions, "prompt"> & { onFilled?: (zone: Zone) => void } = {},
): Promise<BuildOutput> {
  const empty = readZones(workDir).filter((z) => !z.fill);
  const fills = await Promise.all(empty.map((zone) => generateFill(workDir, zone, opts)));
  empty.forEach((zone, i) => {
    const fill = fills[i];
    if (!fill) return;
    const placed = placeFill(workDir, zone.id, fill);
    opts.onFilled?.(placed);
  });
  return rebuild(workDir);
}
