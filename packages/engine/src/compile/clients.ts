import type { CheerioAPI } from "cheerio";
import { appendStyle, cssPixels, paddingSides, parseStyle, pixels, styleValue } from "./style.ts";

/**
 * Repairs for particular email clients, made after the CSS is inlined. Each one only adds
 * something the other clients ignore (a conditional comment, an `mso-` property, an attribute
 * that inline CSS overrides), so the email a browser draws is unchanged.
 *
 * "Word" below is classic Outlook for Windows, which lays email out with Word's engine.
 */

type Elements = ReturnType<CheerioAPI>;

const WORD_ONLY = /\[if [^\]]*mso/i;

/** True when the node just before the element is a conditional comment for Word. */
export function hasWordWrapper(el: Elements): boolean {
  let node = el.get(0)?.prev;
  while (node && node.nodeType === 3 && !node.data.trim()) node = node.prev;
  return node?.nodeType === 8 && WORD_ONLY.test(node.data);
}

/** A width the element is held to in pixels, from CSS or the attribute. */
function fixedWidth(el: Elements): number | undefined {
  const declarations = parseStyle(el.attr("style"));
  const css = styleValue(declarations, "width");
  // CSS wins over the attribute everywhere, so `width:100%` means fluid whatever the attribute.
  return css ? cssPixels(css) : pixels(el.attr("width"));
}

const maxWidth = (el: Elements) => cssPixels(styleValue(parseStyle(el.attr("style")), "max-width"));

/**
 * The email's outer containers: blocks that fill the window up to a `max-width`, with nothing
 * around them that already fixes a width. Word ignores `max-width` on a `<div>` (and, in older
 * builds, on a `<table>`), so without help these stretch to the full width of the window.
 */
export function fluidContainers($: CheerioAPI): { el: Elements; width: number }[] {
  const found: { el: Elements; width: number }[] = [];
  $("div, table").each((_, node) => {
    const el = $(node);
    const width = maxWidth(el);
    if (!width || fixedWidth(el) !== undefined) return;
    const bounded = el
      .parents()
      .toArray()
      .some((p) => maxWidth($(p)) !== undefined || fixedWidth($(p)) !== undefined);
    if (!bounded) found.push({ el, width });
  });
  return found;
}

/** Gives each outer container a fixed-width table that only Word sees. */
function wrapContainersForWord($: CheerioAPI): void {
  for (const { el, width } of fluidContainers($)) {
    if (hasWordWrapper(el)) continue;
    const declarations = parseStyle(el.attr("style"));
    // A browser centres the block for any of these reasons; Word needs it said on the table.
    const centred =
      el.attr("align") === "center" ||
      el.parent().attr("align") === "center" ||
      /\bauto\b/.test(styleValue(declarations, "margin") ?? "") ||
      styleValue(declarations, "margin-left") === "auto";
    const align = centred ? ' align="center"' : "";
    el.before(
      `<!--[if mso]><table role="presentation"${align} width="${width}" cellpadding="0" cellspacing="0" border="0" style="width:${width}px;"><tr><td><![endif]-->`,
    );
    el.after("<!--[if mso]></td></tr></table><![endif]-->");
  }
}

/**
 * Word sizes an image from the file itself unless the `width` attribute is in pixels, so an
 * image saved at twice its display size is drawn twice as wide. Where the inline CSS already
 * sets the width for every other client, the attribute is free to carry the pixel width.
 */
function sizeImagesForWord($: CheerioAPI): void {
  $("img").each((_, node) => {
    const el = $(node);
    if (pixels(el.attr("width")) !== undefined) return;
    const declarations = parseStyle(el.attr("style"));
    const cssWidth = styleValue(declarations, "width");
    if (!cssWidth) return;
    const width = cssPixels(cssWidth) ?? cssPixels(styleValue(declarations, "max-width"));
    if (width) el.attr("width", String(width));
  });
}

/**
 * Word ignores padding on a link, so a button padded on its `<a>` shrinks to its label. When
 * the link is all its cell holds, the cell takes the same padding for Word alone.
 */
function padButtonsForWord($: CheerioAPI): void {
  $("td > a[style]").each((_, node) => {
    const link = $(node);
    const cell = link.parent();
    const linkStyle = parseStyle(link.attr("style"));
    const cellStyle = parseStyle(cell.attr("style"));
    const sides = paddingSides(linkStyle);
    if (!sides || sides.some((s) => cssPixels(s) === undefined)) return;
    if (sides.every((s) => cssPixels(s) === 0)) return;
    const alone =
      cell.children().length === 1 && !cell.clone().children().remove().end().text().trim();
    const cellPadded = paddingSides(cellStyle)?.some((s) => cssPixels(s) !== 0);
    if (!alone || cellPadded || styleValue(cellStyle, "mso-padding-alt")) return;
    cell.attr("style", appendStyle(cell.attr("style"), "mso-padding-alt", sides.join(" ")));
    if (!styleValue(linkStyle, "mso-padding-alt")) {
      link.attr("style", appendStyle(link.attr("style"), "mso-padding-alt", "0px"));
    }
  });
}

/** How an inline style hides its element, by the CSS feature each way relies on. */
export function hidingMethods(style: string | undefined): string[] {
  const declarations = parseStyle(style);
  const is = (prop: string, pattern: RegExp) => pattern.test(styleValue(declarations, prop) ?? "");
  const methods: string[] = [];
  if (is("display", /^none$/i)) methods.push("display:none");
  if (is("max-height", /^0(px)?$/i) && is("overflow", /^hidden$/i)) methods.push("max-height:0");
  if (is("opacity", /^0(\.0+)?$/)) methods.push("opacity:0");
  if (is("visibility", /^(hidden|collapse)$/i)) methods.push("visibility:hidden");
  if (is("mso-hide", /^all$/i)) methods.push("mso-hide:all");
  return methods;
}

/**
 * Word ignores `max-height`, `opacity` and `visibility`, and honours `display:none` only in
 * part, so anything hidden gets Word's own `mso-hide` as well.
 */
function hideFromWord($: CheerioAPI): void {
  $("[style]").each((_, node) => {
    const el = $(node);
    const methods = hidingMethods(el.attr("style"));
    if (methods.length === 0 || methods.includes("mso-hide:all")) return;
    el.attr("style", appendStyle(el.attr("style"), "mso-hide", "all"));
  });
}

/**
 * Outlook 2016 and older set every element in Times New Roman once they meet a web font they
 * cannot load, ignoring the fallback stack. Hidden from Word, the stack applies.
 */
function hideWebFontsFromWord($: CheerioAPI): void {
  $('link[rel="stylesheet"]').each((_, node) => {
    const el = $(node);
    const before = el.get(0)?.prev;
    if (before?.nodeType === 8 && /\[if !mso\]/i.test(before.data)) return;
    el.before("<!--[if !mso]><!-->");
    el.after("<!--<![endif]-->");
  });
}

/** Gmail reads `<style>` only from the `<head>`. */
function moveStylesToHead($: CheerioAPI): void {
  $("body style").each((_, node) => {
    $("head").append($(node));
  });
}

const DARK_STYLES = /prefers-color-scheme\s*:\s*dark/i;

/**
 * Declaring `color-scheme: light dark` tells Apple Mail the email has a dark version, and it
 * then darkens light backgrounds itself. The declaration is made only for an email that
 * carries dark styles; any other email is left alone and keeps the colours it was designed in.
 */
function declareColourScheme($: CheerioAPI): void {
  if (!DARK_STYLES.test($("style").text())) return;
  for (const name of ["supported-color-schemes", "color-scheme"]) {
    if ($(`meta[name="${name}"]`).length === 0) {
      $("head").prepend(`<meta name="${name}" content="light dark">`);
    }
  }
}

export function repairForClients($: CheerioAPI): void {
  moveStylesToHead($);
  declareColourScheme($);
  hideWebFontsFromWord($);
  wrapContainersForWord($);
  sizeImagesForWord($);
  padButtonsForWord($);
  hideFromWord($);
}
