import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { assertUnderCeiling, cacheRoot, recordSpend } from "../spend.ts";

export type ImageQuality = "low" | "medium" | "high";

export interface ImageRequest {
  prompt: string;
  /** Output file. `.png` keeps transparency; anything else is written as JPEG. */
  out: string;
  /** Generation size, WIDTHxHEIGHT. */
  size: string;
  /** Brand or product images the result must stay faithful to. */
  refs?: string[];
  transparent?: boolean;
  quality?: ImageQuality;
  /** Final pixel width after downscaling. Twice the displayed width is enough. */
  width?: number;
  model?: string;
  /** Names the job in the spend ledger, for a caller that is not an agent's command. */
  label?: string;
}

export interface ImageResult {
  out: string;
  cached: boolean;
  usd: number;
  width: number;
  height: number;
  bytes: number;
}

export const DEFAULT_IMAGE_MODEL = "gpt-image-2.6-sunburst";

/** The image account is out of credit or the key is refused: no image can be made by anyone. */
export class ImageServiceDown extends Error {}

/**
 * Left in a design's working directory when the image service refuses the account, so the job
 * stops instead of delivering an email quietly designed around having no images.
 */
export const IMAGE_SERVICE_DOWN_FILE = "image-service-down.txt";

/**
 * How a job gets its images. `generate` makes them, `assets-only` uses the brand's own alone,
 * and `zones` places the brand's own and leaves a sized, briefed zone wherever an image would
 * have been generated, to be filled after the draft has been seen.
 */
export type Imagery = "generate" | "assets-only" | "zones";

/** Carries a job's imagery setting to the commands its designer runs. */
export const IMAGERY_ENV = "ATHANIC_IMAGERY";

/**
 * The job forbids generated images. Unlike `ImageServiceDown` this is the job working as
 * asked, so nothing stops: the designer is told, and carries on with the brand's own images.
 */
export class ImagesNotAllowed extends Error {}

/** Dollars per million tokens. Estimated from published rates; the OpenAI invoice is the truth. */
const RATES = { textIn: 5, imageIn: 8, imageOut: 30 };

const SIZE_ALIASES: Record<string, string> = {
  landscape: "1536x1024",
  portrait: "1024x1536",
  square: "1024x1024",
  wide: "1792x1024",
  tall: "1024x1792",
};

export function resolveSize(size: string): string {
  const resolved = SIZE_ALIASES[size] ?? size;
  if (!/^\d{3,4}x\d{3,4}$/.test(resolved)) {
    throw new Error(
      `Invalid size "${size}". Use WIDTHxHEIGHT or one of: ${Object.keys(SIZE_ALIASES).join(", ")}.`,
    );
  }
  return resolved;
}

interface Usage {
  input_tokens_details?: { text_tokens?: number; image_tokens?: number };
  output_tokens?: number;
}

export function estimateUsd(usage: Usage | undefined): number {
  if (!usage) return 0;
  const text = usage.input_tokens_details?.text_tokens ?? 0;
  const imageIn = usage.input_tokens_details?.image_tokens ?? 0;
  const out = usage.output_tokens ?? 0;
  return (text * RATES.textIn + imageIn * RATES.imageIn + out * RATES.imageOut) / 1_000_000;
}

async function callOpenAi(
  req: ImageRequest,
  model: string,
  size: string,
): Promise<{ b64: string; usage?: Usage }> {
  // In cloud sessions a proxy injects the real key; elsewhere OPENAI_API_KEY supplies it.
  const headers: Record<string, string> = {
    Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? "proxy-injected"}`,
  };
  const common = {
    model,
    prompt: req.prompt,
    size,
    quality: req.quality ?? "medium",
    background: req.transparent ? "transparent" : "opaque",
    output_format: "png",
  };
  let response: Response;
  if (req.refs?.length) {
    const form = new FormData();
    for (const [k, v] of Object.entries(common)) form.append(k, v);
    for (const ref of req.refs) {
      const png = await sharp(ref)
        .resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true })
        .png()
        .toBuffer();
      form.append(
        "image[]",
        new Blob([new Uint8Array(png)], { type: "image/png" }),
        `${path.parse(ref).name}.png`,
      );
    }
    response = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers,
      body: form,
    });
  } else {
    response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(common),
    });
  }
  const body = (await response.json()) as {
    data?: { b64_json?: string }[];
    usage?: Usage;
    error?: { message?: string; code?: string };
  };
  const b64 = body.data?.[0]?.b64_json;
  // An account problem will not clear by trying again or prompting differently.
  if (
    response.status === 401 ||
    response.status === 403 ||
    body.error?.code?.match(/quota|credit|billing/)
  ) {
    throw new ImageServiceDown(
      `Image service unavailable (${response.status}): ${body.error?.message ?? "request refused"}`,
    );
  }
  if (!response.ok || !b64) {
    throw new Error(
      `Image generation failed (${response.status}): ${body.error?.message ?? "no image returned"}`,
    );
  }
  return { b64, usage: body.usage };
}

/** Generates one image, or returns the cached result for an identical request. */
export async function generateImage(req: ImageRequest): Promise<ImageResult> {
  // Checked before the cache: an image generated for another job is still a generated image.
  if (process.env[IMAGERY_ENV] === "zones") {
    throw new ImagesNotAllowed(
      "No image is generated while this email is being drafted. This is a rule of the job, not a fault, so do not try again. Wherever you would generate an image, place an image zone with `athanic zone` and brief it; it is filled after the draft has been seen.",
    );
  }
  if (process.env[IMAGERY_ENV] === "assets-only") {
    throw new ImagesNotAllowed(
      "No image can be generated for this job: it may use only the brand's own images, the files in assets/ and brand/assets/. This is a rule of the job, not a fault, so do not try again. Use those images whole, or cut a different framing from one with `athanic crop`, and plan the email around them.",
    );
  }
  const model = req.model ?? process.env.ATHANIC_IMAGE_MODEL ?? DEFAULT_IMAGE_MODEL;
  const size = resolveSize(req.size);
  const hash = createHash("sha256");
  hash.update(
    JSON.stringify([model, req.prompt, size, req.quality ?? "medium", !!req.transparent]),
  );
  for (const ref of req.refs ?? []) hash.update(await readFile(ref));
  const cacheFile = path.join(cacheRoot(), "images", `${hash.digest("hex").slice(0, 32)}.png`);
  await mkdir(path.dirname(cacheFile), { recursive: true });

  let usd = 0;
  const cached = existsSync(cacheFile);
  if (!cached) {
    assertUnderCeiling();
    const { b64, usage } = await callOpenAi(req, model, size);
    await writeFile(cacheFile, Buffer.from(b64, "base64"));
    usd = estimateUsd(usage);
    // The runner names the job in ATHANIC_LABEL so concurrent designs can be costed apart.
    const job = req.label ?? process.env.ATHANIC_LABEL ?? "manual";
    recordSpend({ kind: "image", model, usd, label: `${job}|${path.basename(req.out)}` });
  }

  await mkdir(path.dirname(path.resolve(req.out)), { recursive: true });
  const keepPng = path.extname(req.out).toLowerCase() === ".png";
  let pipeline = sharp(cacheFile);
  if (req.width) pipeline = pipeline.resize({ width: req.width, withoutEnlargement: true });
  if (keepPng) {
    await pipeline.png({ compressionLevel: 9, palette: false }).toFile(req.out);
  } else if (
    path.extname(req.out).toLowerCase() === ".jpg" ||
    path.extname(req.out).toLowerCase() === ".jpeg"
  ) {
    await pipeline
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(req.out);
  } else {
    await copyFile(cacheFile, req.out);
  }
  const meta = await sharp(req.out).metadata();
  const bytes = (await readFile(req.out)).byteLength;
  return { out: req.out, cached, usd, width: meta.width ?? 0, height: meta.height ?? 0, bytes };
}
