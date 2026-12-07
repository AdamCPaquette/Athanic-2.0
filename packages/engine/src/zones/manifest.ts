import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { parseColour } from "../check/colour.ts";

/**
 * An image zone is a place in a drafted email where a new image would have been generated.
 * The draft holds a sized placeholder there instead, and the zone carries everything needed
 * to make the image later: its exact size, a brief, and the brand images to stay faithful to.
 * `zones.json` in the working directory lists them; the compiled email marks each element
 * that shows one with `data-zone="<id>"`.
 */
export interface Zone {
  /** Stable name: lowercase letters, digits and hyphens. The `data-zone` value in the email. */
  id: string;
  /** What a person calls it in a list, such as "Hero: jar on a sunlit shelf". */
  label: string;
  /** Size on the page at desktop width, in CSS pixels. Fixes the zone's proportions. */
  width: number;
  height: number;
  /** The art direction for the image, complete enough to generate from with nothing else. */
  brief: string;
  /** Where live text sits over the image, if any does; the image must stay quiet there. */
  overlay?: string;
  /** Brand or product images the result must stay faithful to, relative to the directory. */
  refs: string[];
  /** A cut-out on a transparent ground. */
  transparent?: boolean;
  /** The placeholder's flat colour, as hex. */
  tone: string;
  /** The placeholder image, relative to the working directory. */
  placeholder: string;
  /** Absent until the zone is filled. */
  fill?: ZoneFill;
}

export interface ZoneFill {
  /** The image now shown in the zone, relative to the working directory. */
  file: string;
  /** `upload` is the brand's own media; `generated` was made from the brief. */
  source: "upload" | "generated";
  at: string;
  /** For a generated fill: what the user asked to change about the brief. */
  amendment?: string;
  /** What a person should know about the fit: a heavy crop, a soft image. */
  warnings: string[];
}

export const ZONES_FILE = "zones.json";

/** Where placeholders are kept, apart from images/ so the retoucher never inspects one. */
const PLACEHOLDER_DIR = "zones";

const DEFAULT_TONE = "#e8e5df";

/** The zones of the email in a working directory. None if it was not drafted with zones. */
export function readZones(workDir: string): Zone[] {
  const file = path.join(workDir, ZONES_FILE);
  if (!existsSync(file)) return [];
  return (JSON.parse(readFileSync(file, "utf8")) as { zones: Zone[] }).zones;
}

export function writeZones(workDir: string, zones: Zone[]): void {
  writeFileSync(
    path.join(workDir, ZONES_FILE),
    `${JSON.stringify({ version: 1, zones }, null, 2)}\n`,
  );
}

/** The image a zone shows right now: its fill, or its placeholder while it is empty. */
export const zoneFile = (zone: Zone) => zone.fill?.file ?? zone.placeholder;

export function findZone(workDir: string, id: string): Zone {
  const zones = readZones(workDir);
  const zone = zones.find((z) => z.id === id);
  if (!zone) {
    const known = zones.map((z) => z.id).join(", ") || "none";
    throw new Error(`No zone "${id}" in ${ZONES_FILE}. Zones: ${known}.`);
  }
  return zone;
}

export interface ZoneSpec {
  id: string;
  label: string;
  width: number;
  height: number;
  brief: string;
  overlay?: string;
  refs?: string[];
  transparent?: boolean;
  tone?: string;
}

/** A brief shorter than this cannot say subject, setting, light and framing. */
const SHORTEST_BRIEF = 80;

/** Emails are at most 680px wide, so a wider zone was given in image pixels by mistake. */
const WIDEST_ZONE = 700;

function validate(workDir: string, spec: ZoneSpec): void {
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(spec.id)) {
    throw new Error("A zone id is lowercase letters, digits and hyphens, such as hero or grid-2.");
  }
  if (!spec.label?.trim() || spec.label.length > 60) {
    throw new Error("A zone needs a --label of a few plain words (60 characters at most).");
  }
  const whole = (n: number) => Number.isInteger(n) && n >= 16;
  if (!whole(spec.width) || !whole(spec.height)) {
    throw new Error("A zone needs --width and --height in whole CSS pixels, 16 or more.");
  }
  if (spec.width > WIDEST_ZONE) {
    throw new Error(
      `A zone ${spec.width}px wide is wider than an email. Give the size the image is shown at on the page in CSS pixels, not the size of the image file.`,
    );
  }
  if ((spec.brief?.trim().length ?? 0) < SHORTEST_BRIEF) {
    throw new Error(
      "The --brief is too short to make an image from. Say what the image shows, the setting, the light, the palette as hex values, the framing, and where space is needed for text.",
    );
  }
  if (spec.tone && !parseColour(spec.tone)) {
    throw new Error(`--tone "${spec.tone}" is not a hex colour.`);
  }
  for (const ref of spec.refs ?? []) {
    if (path.isAbsolute(ref) || ref.startsWith("..") || !existsSync(path.join(workDir, ref))) {
      throw new Error(`Reference image not found in this directory: ${ref}`);
    }
  }
}

const mix = (from: number, to: number, share: number) => Math.round(from + (to - from) * share);

/** A quiet ink for the placeholder's label: the tone itself, pushed towards black or white. */
function inkFor(tone: string): string {
  const c = parseColour(tone) ?? { r: 232, g: 229, b: 223 };
  const light = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 140;
  const to = light ? 0 : 255;
  const share = light ? 0.5 : 0.6;
  return `rgb(${mix(c.r, to, share)},${mix(c.g, to, share)},${mix(c.b, to, share)})`;
}

const xml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Cuts a label to what fits on one line, since SVG text does not wrap. */
function fitText(text: string, fontSize: number, room: number): string {
  const most = Math.floor(room / (fontSize * 0.56));
  return text.length <= most ? text : `${text.slice(0, Math.max(0, most - 1)).trimEnd()}…`;
}

/**
 * The placeholder as SVG, drawn at two image pixels per CSS pixel like every other image.
 * It is meant to sit quietly in a designed email: the brand's own tone, a small picture
 * mark, the zone's label and its size. An app draws its own overlay on top to make the zone
 * interactive, so nothing here tries to look like a control.
 */
export function placeholderSvg(zone: ZoneSpec): string {
  const w = zone.width * 2;
  const h = zone.height * 2;
  const tone = zone.tone ?? DEFAULT_TONE;
  const ink = inkFor(tone);
  const font = `font-family="Inter, 'DejaVu Sans', Arial, sans-serif" fill="${ink}"`;
  const size = Math.max(16, Math.min(26, Math.round(w / 22)));
  const label = xml(fitText(zone.label, size, w - 48));
  const dims = `${zone.width} × ${zone.height}`;
  const parts: string[] = [
    `<rect width="${w}" height="${h}" fill="${zone.transparent ? "none" : tone}"/>`,
  ];
  // Too small to carry words legibly: the tone alone holds the space.
  if (w < 200 || h < 56) return svg(w, h, parts);
  if (zone.overlay) {
    // Live text sits over this zone, so the label keeps to the bottom edge, out of its way,
    // and to the middle of it, where a background cropped to a narrow phone still shows it.
    parts.push(
      `<text x="${w / 2}" y="${h - 22}" text-anchor="middle" font-size="${Math.min(size, 20)}" ${font} opacity="0.8">${label} · ${dims}</text>`,
    );
    return svg(w, h, parts);
  }
  const cx = w / 2;
  const withMark = h >= 220;
  const top = h / 2 - (withMark ? 46 : -6);
  if (withMark) {
    // A small picture mark: a frame, a sun and a hill.
    const x = cx - 28;
    const y = top - 30;
    parts.push(
      `<g fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" opacity="0.75">`,
      `<rect x="${x}" y="${y}" width="56" height="44" rx="6"/>`,
      `<circle cx="${x + 17}" cy="${y + 15}" r="5"/>`,
      `<polyline points="${x + 6},${y + 38} ${x + 24},${y + 22} ${x + 34},${y + 31} ${x + 42},${y + 25} ${x + 51},${y + 34}"/>`,
      "</g>",
    );
  }
  const line = withMark ? top + 52 : top;
  parts.push(
    `<text x="${cx}" y="${line}" text-anchor="middle" font-size="${size}" ${font}>${label}</text>`,
  );
  if (h >= 120) {
    parts.push(
      `<text x="${cx}" y="${line + size + 10}" text-anchor="middle" font-size="${Math.round(size * 0.8)}" ${font} opacity="0.7">${dims}</text>`,
    );
  }
  return svg(w, h, parts);
}

const svg = (w: number, h: number, parts: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>`;

/**
 * Declares a zone: checks it, draws its placeholder and records it in `zones.json`. Declaring
 * an id again replaces the zone, which is how a designer changes its size or brief mid-draft.
 */
export async function declareZone(workDir: string, spec: ZoneSpec): Promise<Zone> {
  validate(workDir, spec);
  const zones = readZones(workDir);
  const existing = zones.find((z) => z.id === spec.id);
  // A filled zone holds someone's image at a settled size; redrawing it would orphan the fill.
  if (existing?.fill) {
    throw new Error(
      `Zone "${spec.id}" is already filled, so its size and brief are settled. Give a new zone a different id.`,
    );
  }
  // Designers answer the option even when nothing overlays the image: "none: the headline
  // sits outside the picture". That is no overlay, and must not be briefed or drawn as one.
  const overlay = /^(none|no|n\/a)\b/i.test(spec.overlay?.trim() ?? "none")
    ? undefined
    : spec.overlay?.trim();
  const zone: Zone = {
    id: spec.id,
    label: spec.label.trim(),
    width: spec.width,
    height: spec.height,
    brief: spec.brief.trim(),
    ...(overlay ? { overlay } : {}),
    refs: spec.refs ?? [],
    ...(spec.transparent ? { transparent: true } : {}),
    tone: spec.tone ?? DEFAULT_TONE,
    placeholder: `${PLACEHOLDER_DIR}/${spec.id}.png`,
  };
  mkdirSync(path.join(workDir, PLACEHOLDER_DIR), { recursive: true });
  await sharp(Buffer.from(placeholderSvg(zone)))
    .png({ compressionLevel: 9 })
    .toFile(path.join(workDir, zone.placeholder));
  writeZones(
    workDir,
    existing ? zones.map((z) => (z.id === zone.id ? zone : z)) : [...zones, zone],
  );
  return zone;
}

/** The markup that places a zone as an image. Alt text is left for the designer to write. */
export function zoneTag(zone: Zone): string {
  return `<img src="${zoneFile(zone)}" data-zone="${zone.id}" width="${zone.width}" alt="…" style="display:block; width:100%; max-width:${zone.width}px; height:auto;">`;
}

/** Keeps only the zones the email shows, so the manifest never lists one nobody can see. */
export function pruneZones(workDir: string, placed: string[]): Zone[] {
  const zones = readZones(workDir);
  const kept = zones.filter((z) => placed.includes(z.id));
  if (kept.length !== zones.length) writeZones(workDir, kept);
  return kept;
}
