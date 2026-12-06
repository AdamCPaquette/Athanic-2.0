import type { CheerioAPI } from "cheerio";
import { type Declaration, parseStyle } from "../../compile/style.ts";
import type { Finding } from "../index.ts";
import {
  type Client,
  type FeatureSlug,
  inOrder,
  lacking,
  listClients,
  severityFor,
} from "./support.ts";

/**
 * Checks that are one question each: does the email use a CSS or HTML feature that one of
 * our clients lacks? Which clients lack it comes from the caniemail snapshot; what the rule
 * adds is how to recognise the feature, what its absence does to the email, and the fix.
 *
 * Only features whose absence changes the layout or hides content are listed. Decoration
 * that simply drops away (rounded corners, shadows) is the graceful degradation we want.
 */

interface Use {
  slug: FeatureSlug;
  /** Counts a partial caniemail result as missing when one of its notes matches. */
  partial?: RegExp;
  /** Matches the declaration's property. */
  prop?: RegExp;
  /** Matches the declaration's value. */
  value?: RegExp;
  /** Matches elements, for features that are markup. */
  selector?: string;
}

export interface FeatureRule {
  rule: string;
  /** What the email is using, as the message names it. */
  name: string;
  uses: Use[];
  /** What happens where it is missing, completing "… , so". */
  effect: string;
  fix: string;
  /** For losses that never break the email, whichever client has them. */
  cap?: "warn";
}

export const FEATURE_RULES: FeatureRule[] = [
  {
    rule: "css-position",
    name: "`position`",
    uses: [
      {
        slug: "css-position",
        partial: /but not[^.]*absolute/,
        prop: /^position$/,
        value: /absolute|fixed|sticky/,
      },
    ],
    effect: "the element drops back into the normal flow and any overlap is lost",
    fix: "Place it with table cells, or bake the overlap into one image.",
  },
  {
    rule: "css-flex",
    name: "flex layout",
    uses: [
      { slug: "css-display-flex", prop: /^display$/, value: /flex/ },
      { slug: "css-flex-direction", prop: /^flex-direction$/ },
      { slug: "css-flex-wrap", prop: /^flex-wrap$/ },
      { slug: "css-justify-content", prop: /^justify-content$/ },
      { slug: "css-align-items", prop: /^align-items$/ },
    ],
    effect: "the items lose their arrangement",
    fix: "Lay the row out as table cells.",
  },
  {
    rule: "css-grid",
    name: "grid layout",
    uses: [
      { slug: "css-display-grid", prop: /^display$/, value: /grid/ },
      { slug: "css-grid-template", prop: /^grid-template/ },
    ],
    effect: "the items stack in one column",
    fix: "Lay the grid out as table rows and cells.",
  },
  {
    rule: "css-float",
    name: "`float`",
    uses: [{ slug: "css-float", prop: /^float$/, value: /left|right/ }],
    effect: "floated blocks stack instead of sitting side by side",
    fix: "Use table cells for columns.",
  },
  {
    rule: "css-negative-margin",
    name: "a negative margin",
    uses: [{ slug: "css-margin", partial: /Negative values/, prop: /^margin/, value: /(^|\s)-\d/ }],
    effect: "the overlap or pull it creates is lost",
    fix: "Get the spacing from padding on table cells, or bake the overlap into one image.",
  },
  {
    rule: "css-variables",
    name: "CSS variables",
    uses: [
      { slug: "css-variables", value: /var\(/ },
      { slug: "css-variables", prop: /^--/ },
    ],
    effect: "every declaration using one is dropped",
    fix: "Write the value itself in place of each var().",
  },
  {
    rule: "css-functions",
    name: "calc(), clamp(), min() or max()",
    uses: [
      { slug: "css-unit-calc", value: /\bcalc\(/ },
      { slug: "css-function-clamp", value: /\bclamp\(/ },
      { slug: "css-function-min", value: /\bmin\(/ },
      { slug: "css-function-max", value: /\bmax\(/ },
    ],
    effect: "the whole declaration is dropped and the size falls back to the default",
    fix: "Write a fixed value, and change it for phones inside the media query.",
  },
  {
    rule: "css-transform",
    name: "`transform`",
    uses: [{ slug: "css-transform", prop: /^transform$/ }],
    effect: "the element is drawn unrotated, unscaled and unmoved",
    fix: "Bake the rotated or shifted element into an image if the effect matters.",
    cap: "warn",
  },
  {
    rule: "css-modern-colour",
    name: "an lch(), lab(), oklch() or oklab() colour",
    uses: [{ slug: "css-modern-color", value: /\b(ok)?(lch|lab)\(/ }],
    effect: "the colour is dropped, and Gmail removes every inline style on that element",
    fix: "Write the colour as hex.",
  },
  {
    rule: "css-rgb-syntax",
    name: "space-separated rgb() syntax",
    uses: [{ slug: "css-rgb", partial: /Whitespace syntax/, value: /rgba?\(\s*[\d.]+%?\s+[\d.]/ }],
    effect: "the element loses its whole style attribute",
    fix: "Write the colour as hex.",
  },
  {
    rule: "css-rgba",
    name: "rgba() for a text or background colour",
    // Only where the colour is the text or its ground; in a shadow or a gradient it is trim.
    uses: [
      {
        slug: "css-rgba",
        prop: /^(color|background-color)$/,
        value: /rgba\(\s*[\d.]+%?\s*,|rgb\(([^,)]*,){3}/,
      },
    ],
    effect: "the colour is dropped and whatever is underneath shows instead",
    fix: "Write the solid hex colour it looks like on its background.",
  },
  {
    rule: "css-viewport-units",
    name: "viewport units (vw, vh)",
    uses: [
      { slug: "css-unit-vw", value: /\d(vw|vmin|vmax)\b/ },
      { slug: "css-unit-vh", partial: /resolves to zero/, value: /\dvh\b/ },
    ],
    effect: "the size is dropped or collapses to nothing",
    fix: "Size in px, and change it for phones inside the media query.",
  },
  {
    rule: "css-rem",
    name: "rem units",
    uses: [{ slug: "css-unit-rem", value: /\d\s*rem\b/ }],
    effect: "the size is dropped and the default applies",
    fix: "Size in px.",
  },
  {
    rule: "css-object-fit",
    name: "`object-fit`",
    uses: [{ slug: "css-object-fit", prop: /^object-fit$/ }],
    effect: "the image is squashed to its box instead of cropped",
    fix: "Crop the image file to the shape it is shown at.",
  },
  {
    rule: "css-aspect-ratio",
    name: "`aspect-ratio`",
    uses: [{ slug: "css-aspect-ratio", prop: /^aspect-ratio$/ }],
    effect: "the box takes the height of its content, or none",
    fix: "Give it a height in px, or use an image of the right shape.",
  },
  {
    rule: "inline-svg",
    name: "an inline <svg>",
    uses: [{ slug: "html-svg", selector: "svg" }],
    effect: "the graphic is removed",
    fix: "Save it as a PNG and place it with <img>.",
  },
  {
    rule: "video",
    name: "<video>",
    uses: [{ slug: "html-video", selector: "video" }],
    effect: "nothing plays and the tag may be removed",
    fix: "Link a still image to the video instead.",
  },
  {
    rule: "image-format",
    name: "a WebP or AVIF image",
    uses: [
      { slug: "image-webp", selector: 'img[src$=".webp" i]' },
      { slug: "image-avif", selector: 'img[src$=".avif" i]' },
    ],
    effect: "the image does not show",
    fix: "Save it as JPEG or PNG.",
  },
];

const MEDIA_BLOCK = /@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;

/**
 * Every declaration that applies unconditionally. Styles inside a media query only ever
 * adjust an email that already works without them, so they are left out.
 */
export function baseDeclarations($: CheerioAPI): Declaration[] {
  const declarations = $("[style]")
    .toArray()
    .flatMap((el) => parseStyle($(el).attr("style")));
  const blocks = $("style").text().replace(MEDIA_BLOCK, "");
  for (const body of blocks.matchAll(/\{([^{}]*)\}/g)) declarations.push(...parseStyle(body[1]));
  return declarations;
}

function used(use: Use, $: CheerioAPI, declarations: Declaration[]): boolean {
  if (use.selector) return $(use.selector).length > 0;
  return declarations.some(
    (d) => (use.prop?.test(d.prop) ?? true) && (use.value?.test(d.value.toLowerCase()) ?? true),
  );
}

export function checkFeatures($: CheerioAPI): Finding[] {
  const declarations = baseDeclarations($);
  const findings: Finding[] = [];
  for (const rule of FEATURE_RULES) {
    const clients = new Set<Client>();
    for (const use of rule.uses) {
      if (used(use, $, declarations)) {
        for (const c of lacking(use.slug, use.partial)) clients.add(c);
      }
    }
    const affected = inOrder(clients);
    if (affected.length === 0) continue;
    const drop = affected.length === 1 ? "does" : "do";
    findings.push({
      rule: rule.rule,
      severity: rule.cap ?? severityFor(affected),
      message: `${listClients(affected)} ${drop} not support ${rule.name}, so ${rule.effect}. ${rule.fix}`,
    });
  }
  return findings;
}
