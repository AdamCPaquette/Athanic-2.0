import type { CheerioAPI } from "cheerio";
import { fluidContainers, hasWordWrapper, hidingMethods } from "../../compile/clients.ts";
import { cssPixels, paddingSides, parseStyle, pixels, styleValue } from "../../compile/style.ts";
import {
  type Colour,
  contrast,
  contrastSeverity,
  parseColour,
  requiredContrast,
  toHex,
} from "../colour.ts";
import type { Finding } from "../index.ts";
import {
  type Client,
  type FeatureSlug,
  FULL_SUPPORT,
  lacking,
  listClients,
  severityFor,
  supporting,
} from "./support.ts";

/**
 * Checks that need to look at how the email is built, not just which features it names.
 * Each still takes its list of affected clients from the caniemail snapshot where caniemail
 * covers the behaviour; the three Gmail `<style>` rules follow Google's own documentation
 * (https://developers.google.com/workspace/gmail/design/css).
 */

type Elements = ReturnType<CheerioAPI>;

const ALL_CLIENTS: Client[] = ["Gmail", "Apple Mail", "new Outlook", "classic Outlook"];

const verb = (clients: Client[], one: string, many: string) => (clients.length === 1 ? one : many);

/** How the designer finds the element: its tag with the class or id they gave it. */
function describe(el: Elements): string {
  const tag = el.prop("tagName")?.toLowerCase() ?? "element";
  const cls = el.attr("class");
  const id = el.attr("id");
  return `<${tag}${cls ? ` class="${cls}"` : id ? ` id="${id}"` : ""}>`;
}

const snippet = (text: string) => text.replace(/\s+/g, " ").trim().slice(0, 40);

/** Whitespace and the zero-width characters preheaders are padded with: they are not text. */
const INVISIBLE = /(?:\s|\u00a0|\u200b|\u200c|\u200d|\ufeff|\u034f)+/g;

/** Text of the element itself, leaving out what its children hold. */
function ownText(el: Elements): string {
  return el
    .contents()
    .toArray()
    .map((node) => (node.nodeType === 3 ? node.data : ""))
    .join("")
    .replace(INVISIBLE, " ")
    .trim();
}

// ---------------------------------------------------------------------------------------
// What is behind a piece of text, as each client draws it.

interface Ground {
  colour?: Colour;
  picture: boolean;
  gradient: boolean;
}

/** Removes `name(...)` calls from a CSS value, brackets matched. */
function withoutFunctions(value: string, name: RegExp): string {
  let out = "";
  let rest = value;
  for (let match = rest.match(name); match?.index !== undefined; match = rest.match(name)) {
    out += rest.slice(0, match.index);
    let depth = 0;
    let end = match.index + match[0].length - 1;
    for (; end < rest.length; end++) {
      if (rest[end] === "(") depth++;
      else if (rest[end] === ")" && --depth === 0) break;
    }
    rest = rest.slice(end + 1);
  }
  return out + rest;
}

const COLOUR_TOKEN = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(white|black|transparent)\b/i;

function groundOf(el: Elements): Ground {
  const ground: Ground = {
    colour: parseColour(el.attr("bgcolor")) ?? undefined,
    picture: Boolean(el.attr("background")),
    gradient: false,
  };
  for (const { prop, value } of parseStyle(el.attr("style"))) {
    if (prop === "background-color") ground.colour = parseColour(value) ?? ground.colour;
    if (prop !== "background" && prop !== "background-image") continue;
    ground.picture = /url\(/i.test(value);
    ground.gradient = /gradient\(/i.test(value);
    const solid = withoutFunctions(value, /url\(|[a-z-]*gradient\(/i).match(COLOUR_TOKEN)?.[0];
    if (prop === "background" && solid) ground.colour = parseColour(solid) ?? ground.colour;
  }
  return ground;
}

/** Which kinds of paint a client draws. */
interface View {
  pictures: boolean;
  gradients: boolean;
  alpha: boolean;
}

function viewOf(client: Client): View {
  return {
    pictures: !lacking("css-background-image").includes(client),
    gradients: !lacking("css-linear-gradient").includes(client),
    alpha: !lacking("css-rgba").includes(client),
  };
}

interface Seen<T> {
  value: T;
  /** Paint the client skipped on the way to this answer. */
  lost: string[];
}

const WHITE: Colour = { r: 255, g: 255, b: 255, a: 1, alphaSyntax: false };
const BLACK: Colour = { r: 0, g: 0, b: 0, a: 1, alphaSyntax: false };

/** The solid colour behind an element in one client, or "unknown" over a picture or a blend. */
function groundSeen($: CheerioAPI, el: Elements, view: View): Seen<Colour | "unknown"> {
  const lost: string[] = [];
  for (const node of [el.get(0), ...el.parents().toArray()]) {
    if (!node) continue;
    const ground = groundOf($(node));
    if (ground.picture) {
      if (view.pictures) return { value: "unknown", lost };
      lost.push("background picture");
    }
    if (ground.gradient) {
      if (view.gradients) return { value: "unknown", lost };
      lost.push("gradient");
    }
    if (!ground.colour || ground.colour.a === 0) continue;
    if (ground.colour.alphaSyntax && !view.alpha) lost.push("rgba() colour");
    else return { value: ground.colour.a < 1 ? "unknown" : ground.colour, lost };
  }
  return { value: WHITE, lost };
}

/** The colour text is drawn in by one client, or "unknown" where the client picks it. */
function inkSeen($: CheerioAPI, el: Elements, view: View): Seen<Colour | "unknown"> {
  const lost: string[] = [];
  for (const node of [el.get(0), ...el.parents().toArray()]) {
    if (!node) continue;
    const value = styleValue(parseStyle($(node).attr("style")), "color");
    const colour = parseColour(value);
    if (colour?.alphaSyntax && !view.alpha) lost.push("rgba() colour");
    else if (colour) return { value: colour, lost };
    else if (value && value !== "inherit") return { value: "unknown", lost };
    // A link with no colour of its own takes the client's link colour, not its parent's.
    if ($(node).is("a")) return { value: "unknown", lost };
  }
  return { value: BLACK, lost };
}

function isHidden($: CheerioAPI, el: Elements): boolean {
  return [el.get(0), ...el.parents().toArray()].some(
    (node) => node && hidingMethods($(node).attr("style")).length > 0,
  );
}

/** The type size and weight an element is set in, read from the inlined styles. */
function typeOf($: CheerioAPI, el: Elements): { size: number; weight: number } {
  const chain = [el.get(0), ...el.parents().toArray()].map((node) =>
    parseStyle(node ? $(node).attr("style") : undefined),
  );
  const first = (prop: string) => chain.map((d) => styleValue(d, prop)).find(Boolean);
  const weight = first("font-weight") ?? (el.is("h1, h2, h3, b, strong, th") ? "bold" : "400");
  return {
    size: cssPixels(first("font-size")) ?? 16,
    weight: /bold/i.test(weight) ? 700 : Number.parseInt(weight, 10) || 400,
  };
}

interface Unreadable {
  clients: Set<Client>;
  severity: "fail" | "warn";
  ratio: number;
  texts: Set<string>;
  detail: string;
}

/**
 * Text set over a gradient or a background picture, or coloured with rgba(), where a client
 * that does not draw that paint leaves the text short of contrast on what remains. Contrast
 * the render can measure is the ordinary contrast check's business; this covers only what a
 * client's missing feature causes, which the screenshots never show.
 */
function backgroundFallback($: CheerioAPI): Finding[] {
  const views = ALL_CLIENTS.map((client) => ({ client, view: viewOf(client) })).filter(
    ({ view }) => !(view.pictures && view.gradients && view.alpha),
  );
  const groups = new Map<string, Unreadable>();
  $("body *").each((_, node) => {
    const el = $(node);
    const text = ownText(el);
    if (!text || el.is("style, script, title") || isHidden($, el)) return;
    const type = typeOf($, el);
    const required = requiredContrast(type.size, type.weight);
    for (const { client, view } of views) {
      const ground = groundSeen($, el, view);
      const ink = inkSeen($, el, view);
      const lost = [...new Set([...ground.lost, ...ink.lost])].join(" and ");
      if (!lost || ground.value === "unknown" || ink.value === "unknown") continue;
      const ratio = contrast(ink.value, ground.value);
      let severity = contrastSeverity(ratio, required);
      if (!severity) continue;
      // Classic Outlook is allowed to look worse; it blocks only when the text is as good as gone.
      if (!FULL_SUPPORT.includes(client)) severity = ratio < 2 ? "fail" : "warn";
      const group = groups.get(lost) ?? {
        clients: new Set(),
        severity,
        ratio: Number.POSITIVE_INFINITY,
        texts: new Set(),
        detail: "",
      };
      group.clients.add(client);
      group.texts.add(snippet(text));
      if (severity === "fail") group.severity = "fail";
      if (ratio < group.ratio) {
        group.ratio = ratio;
        group.detail = `"${snippet(text)}" is left as ${toHex(ink.value)} text on ${toHex(ground.value)} (${ratio.toFixed(1)}:1, needs ${required}:1)`;
      }
      groups.set(lost, group);
    }
  });
  return [...groups].map(([lost, group]) => {
    const clients = ALL_CLIENTS.filter((c) => group.clients.has(c));
    const more = group.texts.size > 1 ? `, as are ${group.texts.size - 1} more pieces of text` : "";
    return {
      rule: "background-fallback",
      severity: group.severity,
      message: `${listClients(clients)} ${verb(clients, "does", "do")} not draw the ${lost}, so ${group.detail}${more}. Add a solid background-color the text reads on, and write text colours as hex.`,
    };
  });
}

/** A picture placed as a CSS background is not there for every client. */
function backgroundPicture($: CheerioAPI): Finding[] {
  const clients = lacking("css-background-image");
  if (clients.length === 0) return [];
  const pictured = $("body [style], body [background]")
    .toArray()
    .map((node) => $(node))
    .filter((el) => groundOf(el).picture);
  const first = pictured[0];
  if (!first) return [];
  const more = pictured.length > 1 ? ` and ${pictured.length - 1} more` : "";
  return [
    {
      rule: "background-picture",
      severity: severityFor(clients),
      message: `${listClients(clients)} ${verb(clients, "does", "do")} not draw CSS background pictures, so ${describe(first)}${more} ${pictured.length > 1 ? "show" : "shows"} only the fallback colour there. Where the picture carries the message (a product, a hero), place it as an <img> with any text baked in.`,
    },
  ];
}

// ---------------------------------------------------------------------------------------
// Sizes classic Outlook works out differently.

function containerWidth($: CheerioAPI): Finding[] {
  for (const { el } of fluidContainers($)) {
    if (hasWordWrapper(el)) continue;
    const clients = el.is("table")
      ? lacking("css-max-width")
      : lacking("css-max-width", /Only works on `<table>`/);
    if (clients.length === 0) continue;
    return [
      {
        rule: "container-width",
        severity: severityFor(clients),
        message: `${listClients(clients)} ${verb(clients, "ignores", "ignore")} max-width on ${describe(el)}, so the email stretches to the full width of the window there. Make the outer container a <table> with a max-width.`,
      },
    ];
  }
  return [];
}

function imageWidth($: CheerioAPI): Finding[] {
  const clients = new Set<Client>();
  const unsized: string[] = [];
  $("img").each((_, node) => {
    const width = $(node).attr("width");
    if (pixels(width) !== undefined) return;
    const affected = width
      ? lacking("html-width", /Percentage width on `<img>`/)
      : lacking("css-width", /Not supported on[^.]*`<img>`/);
    for (const c of affected) clients.add(c);
    if (affected.length) unsized.push($(node).attr("src") ?? "");
  });
  if (unsized.length === 0) return [];
  const affected = ALL_CLIENTS.filter((c) => clients.has(c));
  return [
    {
      rule: "image-width",
      severity: severityFor(affected),
      message: `${listClients(affected)} ${verb(affected, "sizes", "size")} an image from its file unless it has a width attribute in pixels, so ${unsized[0]}${unsized.length > 1 ? ` and ${unsized.length - 1} more` : ""} would be drawn at full file size there. Add width="…" in pixels to each <img>.`,
    },
  ];
}

const padded = (el: Elements) =>
  paddingSides(parseStyle(el.attr("style")))?.some((side) => cssPixels(side) !== 0) ?? false;

/** A button whose size comes only from padding on its link. */
function buttonPadding($: CheerioAPI): Finding[] {
  const clients = lacking("css-padding", /Only supported on table cells/);
  if (clients.length === 0) return [];
  const shrunk = $("a[style]")
    .toArray()
    .map((node) => $(node))
    .filter((link) => {
      const cell = link.parent();
      const looksLikeButton = groundOf(link).colour || (cell.is("td, th") && groundOf(cell).colour);
      const cellPads =
        cell.is("td, th") &&
        (padded(cell) || styleValue(parseStyle(cell.attr("style")), "mso-padding-alt"));
      return padded(link) && looksLikeButton && !cellPads && !isHidden($, link);
    });
  const first = shrunk[0];
  if (!first) return [];
  return [
    {
      rule: "button-padding",
      severity: severityFor(clients),
      message: `${listClients(clients)} ${verb(clients, "ignores", "ignore")} padding on a link, so the button "${snippet(first.text())}"${shrunk.length > 1 ? ` and ${shrunk.length - 1} more` : ""} shrinks to its label there. Put each button link alone in its own <td>; the compiler then pads the cell for Outlook.`,
    },
  ];
}

// ---------------------------------------------------------------------------------------
// Hidden text, dark mode, fonts, and what Gmail does with <style>.

const HIDING_FEATURE: Record<string, FeatureSlug> = {
  "display:none": "css-display-none",
  "max-height:0": "css-max-height",
  "opacity:0": "css-opacity",
  "visibility:hidden": "css-visibility",
};

function honours(client: Client, method: string): boolean {
  if (method === "mso-hide:all") return client === "classic Outlook";
  const slug = HIDING_FEATURE[method];
  return slug !== undefined && !lacking(slug).includes(client);
}

/** Preheaders and other text hidden in a way one of the clients does not honour. */
function hiddenText($: CheerioAPI): Finding[] {
  const findings: Finding[] = [];
  $("body [style]").each((_, node) => {
    const el = $(node);
    const methods = hidingMethods(el.attr("style"));
    const text = snippet(el.text());
    // An element inside one that is already hidden adds nothing.
    if (methods.length === 0 || !text || isHidden($, el.parent())) return;
    const shown = ALL_CLIENTS.filter((client) => !methods.some((m) => honours(client, m)));
    if (shown.length === 0) return;
    findings.push({
      rule: "hidden-text",
      severity: severityFor(shown),
      message: `${listClients(shown)} ${verb(shown, "does", "do")} not honour ${methods.join(" or ")}, so the hidden text "${text}" shows there. Hide it with display:none as well.`,
    });
  });
  return findings;
}

/** An email that says it has a dark version and has none. */
function darkModeOptIn($: CheerioAPI): Finding[] {
  const declared = [
    $('meta[name="color-scheme"]').attr("content"),
    $('meta[name="supported-color-schemes"]').attr("content"),
    styleValue(parseStyle($("html").attr("style")), "color-scheme"),
    $("style")
      .text()
      .match(/color-scheme\s*:\s*([^;}]+)/i)?.[1],
  ].join(" ");
  const promisesDark = /\blight\b/i.test(declared) && /\bdark\b/i.test(declared);
  if (!promisesDark || /prefers-color-scheme\s*:\s*dark/i.test($("style").text())) return [];
  const clients = supporting("html-meta-color-scheme");
  if (clients.length === 0) return [];
  return [
    {
      rule: "dark-mode-opt-in",
      // The email changes colour unasked but stays readable, so this never blocks.
      severity: "warn",
      message: `${listClients(clients)} ${verb(clients, "takes", "take")} "color-scheme: light dark" as a promise of a dark version and, in dark mode, ${verb(clients, "darkens", "darken")} light backgrounds on its own. Remove the color-scheme declaration, or add @media (prefers-color-scheme: dark) styles.`,
    },
  ];
}

const SAFE_FAMILY =
  /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|inherit|arial|helvetica|helvetica neue|georgia|times|times new roman|courier|courier new|verdana|tahoma|trebuchet ms)$/i;

/** A font stack that names only fonts the client has to download. */
function fontFallback($: CheerioAPI): Finding[] {
  const clients = lacking("html-link");
  if (clients.length === 0) return [];
  const stacks = new Set<string>();
  $("body [style]").each((_, node) => {
    const stack = styleValue(parseStyle($(node).attr("style")), "font-family");
    if (!stack) return;
    const families = stack.split(",").map((f) => f.trim().replace(/^["']|["']$/g, ""));
    if (!families.some((f) => SAFE_FAMILY.test(f))) stacks.add(stack);
  });
  const [first] = stacks;
  if (!first) return [];
  return [
    {
      rule: "font-fallback",
      // Text in the wrong face is still text.
      severity: "warn",
      message: `${listClients(clients)} ${verb(clients, "does", "do")} not load web fonts, and "font-family: ${first}"${stacks.size > 1 ? ` (and ${stacks.size - 1} more)` : ""} names no fallback, so that text is set in the default serif there. End the stack with similar system fonts and a generic family.`,
    },
  ];
}

/** Gmail's documented limit on all `<style>` content together, in characters. */
export const GMAIL_STYLE_LIMIT = 16_384;

function gmailStyle($: CheerioAPI): Finding[] {
  const findings: Finding[] = [];
  const css = $("style").text();
  if (css.length > GMAIL_STYLE_LIMIT) {
    findings.push({
      rule: "gmail-style-size",
      severity: "fail",
      message: `Gmail discards <style> content past ${GMAIL_STYLE_LIMIT.toLocaleString("en")} characters and this email has ${css.length.toLocaleString("en")}, so its phone layout is lost there. Cut repeated rules from the <style> block.`,
    });
  }
  if ($("body style").length > 0) {
    findings.push({
      rule: "gmail-style-placement",
      severity: "fail",
      message:
        "Gmail reads <style> only from the <head>, so the rules in the <body> are ignored there. Move the <style> block into the <head>.",
    });
  }
  const range = css.match(/@media[^{]*[<>]=?[^{]*/)?.[0];
  if (range) {
    findings.push({
      rule: "gmail-media-query",
      severity: "fail",
      message: `Gmail discards the whole <style> block when a media query uses a range ("${snippet(range)}"), so every phone style is lost there. Write it as (max-width: …) or (min-width: …).`,
    });
  }
  return findings;
}

export function checkStructure($: CheerioAPI): Finding[] {
  return [
    ...gmailStyle($),
    ...hiddenText($),
    ...backgroundFallback($),
    ...backgroundPicture($),
    ...darkModeOptIn($),
    ...fontFallback($),
    ...containerWidth($),
    ...imageWidth($),
    ...buttonPadding($),
  ];
}
