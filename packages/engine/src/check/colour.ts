/** Colours as written in CSS, and the contrast between two of them. */

export interface Colour {
  r: number;
  g: number;
  b: number;
  /** Opacity from 0 to 1. */
  a: number;
  /** Written as rgba(), or rgb() with an alpha: syntax classic Outlook does not read. */
  alphaSyntax: boolean;
}

// The handful of names that turn up in email markup; anything else is treated as unknown.
const NAMED: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  red: "#ff0000",
  blue: "#0000ff",
  gray: "#808080",
  grey: "#808080",
  silver: "#c0c0c0",
};

export function parseColour(value: string | undefined): Colour | null {
  const text = (value ?? "").trim().toLowerCase();
  if (text === "transparent") return { r: 0, g: 0, b: 0, a: 0, alphaSyntax: false };
  const hex = (NAMED[text] ?? text).match(/^#([0-9a-f]{3,8})$/)?.[1];
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const wide = hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex;
    const channel = (i: number) => Number.parseInt(wide.slice(i, i + 2), 16);
    const a = wide.length === 8 ? channel(6) / 255 : 1;
    return { r: channel(0), g: channel(2), b: channel(4), a, alphaSyntax: false };
  }
  const rgb = text.match(/^rgba?\(([^)]+)\)$/);
  if (!rgb?.[1]) return null;
  const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const channel = (part: string | undefined) =>
    part?.endsWith("%") ? (Number.parseFloat(part) / 100) * 255 : Number(part);
  const alpha = parts[3];
  const a =
    alpha === undefined ? 1 : alpha.endsWith("%") ? Number.parseFloat(alpha) / 100 : Number(alpha);
  const [r, g, b] = [channel(parts[0]), channel(parts[1]), channel(parts[2])];
  if ([r, g, b, a].some(Number.isNaN)) return null;
  return { r, g, b, a, alphaSyntax: alpha !== undefined || text.startsWith("rgba") };
}

function luminance({ r, g, b }: Pick<Colour, "r" | "g" | "b">): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** The WCAG contrast ratio of two opaque colours, from 1 (identical) to 21. */
export function contrast(a: Colour, b: Colour): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** The ratio text needs: less when it is large, by WCAG's definition of large. */
export function requiredContrast(fontSize: number, fontWeight: number): number {
  return fontSize >= 24 || (fontSize >= 18.5 && fontWeight >= 700) ? 3 : 4.5;
}

/** Well short of the requirement blocks; a little short is a warning. */
export function contrastSeverity(ratio: number, required: number): "fail" | "warn" | undefined {
  if (ratio >= required) return undefined;
  return ratio < required - 1.5 ? "fail" : "warn";
}

export const toHex = ({ r, g, b }: Colour) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
