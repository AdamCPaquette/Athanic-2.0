import { readFile } from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";
import juice from "juice";

export type Medium = "html" | "mjml";

export interface CompileResult {
  html: string;
  medium: Medium;
  /** Problems found while compiling. The author repairs these; they never reject a design. */
  issues: string[];
  bytes: number;
}

export function mediumOf(file: string): Medium {
  return path.extname(file).toLowerCase() === ".mjml" ? "mjml" : "html";
}

const HEAD_META: [selector: string, tag: string][] = [
  ["meta[charset]", '<meta charset="utf-8">'],
  ['meta[name="viewport"]', '<meta name="viewport" content="width=device-width, initial-scale=1">'],
  [
    'meta[name="x-apple-disable-message-reformatting"]',
    '<meta name="x-apple-disable-message-reformatting">',
  ],
  ['meta[name="color-scheme"]', '<meta name="color-scheme" content="light dark">'],
  [
    'meta[name="supported-color-schemes"]',
    '<meta name="supported-color-schemes" content="light dark">',
  ],
];

/** Classic Outlook renders at 120dpi unless told otherwise, which distorts every fixed width. */
const MSO_SETTINGS =
  "<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->";

function finishHtml(source: string, issues: string[]): string {
  const inlined = juice(source, {
    preserveMediaQueries: true,
    preserveFontFaces: true,
    preserveKeyFrames: true,
    preserveImportant: true,
    applyWidthAttributes: true,
    applyHeightAttributes: false,
    removeStyleTags: true,
  });
  const $ = cheerio.load(inlined);
  if ($("head").length === 0) $("html").prepend("<head></head>");
  for (const [selector, tag] of HEAD_META) {
    if ($(selector).length === 0) $("head").prepend(tag);
  }
  if (!$.html().includes("o:PixelsPerInch")) $("head").append(MSO_SETTINGS);
  if (!$("html").attr("lang")) $("html").attr("lang", "en");
  if ($("title").length === 0) {
    issues.push("Missing <title>; some clients show it and screen readers announce it.");
  }
  $("table").each((_, el) => {
    const table = $(el);
    if (table.attr("role") === undefined) table.attr("role", "presentation");
    if (table.attr("cellpadding") === undefined) table.attr("cellpadding", "0");
    if (table.attr("cellspacing") === undefined) table.attr("cellspacing", "0");
    if (table.attr("border") === undefined) table.attr("border", "0");
  });
  const html = $.html();
  return html.startsWith("<!DOCTYPE") || html.startsWith("<!doctype")
    ? html
    : `<!DOCTYPE html>\n${html}`;
}

/** Turns authored markup into client-safe HTML. Deterministic: same input, same output. */
export async function compileEmail(file: string): Promise<CompileResult> {
  const source = await readFile(file, "utf8");
  const medium = mediumOf(file);
  const issues: string[] = [];
  let html: string;
  if (medium === "mjml") {
    const { default: mjml2html } = await import("mjml");
    const out = await mjml2html(source, { validationLevel: "soft", filePath: file });
    for (const e of out.errors ?? []) issues.push(`MJML line ${e.line}: ${e.message}`);
    html = out.html;
  } else {
    html = finishHtml(source, issues);
  }
  return { html, medium, issues, bytes: Buffer.byteLength(html, "utf8") };
}

/**
 * Personalisation tokens look like `{{first_name|there}}`: a field name and what to show
 * when the field is empty. They stay in the compiled email for the sending platform to
 * fill. For screenshots and checks each token is replaced by its fallback, which is what a
 * subscriber with no data would see. The liquid form `{{ name | default: "x" }}` is accepted.
 */
export function previewPersonalisation(html: string): string {
  return html.replace(
    /\{\{\s*[\w.]+\s*\|\s*(?:default:\s*)?(?:"([^"}]*)"|'([^'}]*)'|&quot;([^}]*?)&quot;|([^}"']*?))\s*\}\}/g,
    (_match, a?: string, b?: string, c?: string, d?: string) => (a ?? b ?? c ?? d ?? "").trim(),
  );
}
