import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

type Selection = ReturnType<cheerio.CheerioAPI["root"]>;

/**
 * A library section is a piece of email design saved with named slots, in the same markup
 * the designer writes. Anything the designer can build can therefore be saved and reused;
 * no taxonomy has to be extended first.
 *
 * Slot markup:
 *   data-slot="name"            element whose content is filled with text or simple inline HTML
 *   <img data-slot="name">      image; the value is a path, and `name_alt` supplies alt text
 *   data-href="name"            link; the value becomes its href
 *   data-optional="name"        element removed when `name` is not supplied
 *   data-repeat="name"          element repeated once per item of the array `name`, with the
 *                               slots inside it filled from each item
 */
export type SlotValue = string | SlotValues[];
export interface SlotValues {
  [slot: string]: SlotValue | undefined;
}

export interface SectionUse {
  /** File name of the library section, without extension. */
  use: string;
  slots?: SlotValues;
}

export interface EmailSpec {
  title: string;
  preheader?: string;
  sections: SectionUse[];
}

export interface AssembleResult {
  html: string;
  /** Problems the author should fix: unknown sections, unfilled or unknown slots. */
  problems: string[];
}

const SHELL_MARK = "<!-- sections -->";
/**
 * Section files are fragments such as a bare table. A strict HTML parser would rearrange
 * them, so they are parsed leniently and written back exactly as authored.
 */
const LENIENT = { xml: { xmlMode: false, decodeEntities: false } };
const INLINE_ONLY = /<(?!\/?(br|strong|em|b|i|u|span|a|sup|sub)\b)[a-z]/i;

function fill(
  $: cheerio.CheerioAPI,
  root: Selection | ReturnType<cheerio.CheerioAPI>,
  values: SlotValues,
  where: string,
  problems: string[],
): void {
  // Repeats first: each copy is filled from its own item and then no longer carries the marker.
  for (const el of root.find("[data-repeat]").toArray()) {
    const node = $(el);
    if (node.parents("[data-repeat]").length) continue;
    const name = node.attr("data-repeat") ?? "";
    const items = values[name];
    node.removeAttr("data-repeat");
    if (!Array.isArray(items) || items.length === 0) {
      problems.push(`${where}: "${name}" needs a list of items.`);
      node.remove();
      continue;
    }
    items.forEach((item, i) => {
      const copy = node.clone();
      node.before(copy);
      fill($, copy, item, `${where} ${name}[${i + 1}]`, problems);
    });
    node.remove();
  }

  for (const el of root.find("[data-optional]").addBack("[data-optional]").toArray()) {
    const node = $(el);
    const name = node.attr("data-optional") ?? "";
    if (values[name] === undefined || values[name] === "") node.remove();
    else node.removeAttr("data-optional");
  }

  const used = new Set<string>();
  for (const el of root.find("[data-href]").addBack("[data-href]").toArray()) {
    const node = $(el);
    const name = node.attr("data-href") ?? "";
    const value = values[name];
    used.add(name);
    node.removeAttr("data-href");
    if (typeof value === "string" && value) node.attr("href", value);
    else problems.push(`${where}: link "${name}" has no destination.`);
  }
  for (const el of root.find("[data-slot]").addBack("[data-slot]").toArray()) {
    const node = $(el);
    const name = node.attr("data-slot") ?? "";
    const value = values[name];
    used.add(name);
    node.removeAttr("data-slot");
    if (typeof value !== "string" || !value) {
      problems.push(`${where}: slot "${name}" is empty.`);
      continue;
    }
    if (node.is("img")) {
      node.attr("src", value);
      const alt = values[`${name}_alt`];
      used.add(`${name}_alt`);
      node.attr("alt", typeof alt === "string" ? alt : "");
    } else if (INLINE_ONLY.test(value)) {
      problems.push(`${where}: slot "${name}" may contain only text and inline tags.`);
      node.text(value.replace(/<[^>]+>/g, ""));
    } else {
      node.html(value);
    }
  }
  for (const name of Object.keys(values)) {
    if (!used.has(name) && !Array.isArray(values[name])) {
      const known = root.find(`[data-optional="${name}"]`).length;
      if (!known) problems.push(`${where}: no slot named "${name}" in this section.`);
    }
  }
}

/** Lists the sections in a library directory. */
export function listSections(libraryDir: string): string[] {
  return readdirSync(libraryDir)
    .filter((f) => f.endsWith(".html") && f !== "shell.html")
    .map((f) => f.replace(/\.html$/, ""))
    .sort();
}

/**
 * Builds an email from library sections and slot values. Deterministic: the author chooses
 * and fills; the structure comes only from the library.
 */
export function assembleEmail(spec: EmailSpec, libraryDir: string): AssembleResult {
  const problems: string[] = [];
  const shellFile = path.join(libraryDir, "shell.html");
  if (!existsSync(shellFile)) throw new Error(`Library has no shell.html: ${libraryDir}`);
  const shell = readFileSync(shellFile, "utf8");
  if (!shell.includes(SHELL_MARK)) throw new Error(`shell.html must contain ${SHELL_MARK}`);

  const parts: string[] = [];
  spec.sections.forEach((section, i) => {
    const file = path.join(libraryDir, `${section.use}.html`);
    const where = `Section ${i + 1} (${section.use})`;
    if (!existsSync(file)) {
      problems.push(
        `${where}: no such section. Available: ${listSections(libraryDir).join(", ")}.`,
      );
      return;
    }
    const fragment = cheerio.load(readFileSync(file, "utf8"), LENIENT, false);
    fill(fragment, fragment.root(), section.slots ?? {}, where, problems);
    parts.push(`<!-- ${section.use} -->\n${fragment.html()}`);
  });

  const page = cheerio.load(shell.replace(SHELL_MARK, parts.join("\n")));
  fill(
    page,
    page.root(),
    { title: spec.title, preheader: spec.preheader ?? "" },
    "Shell",
    [], // The shell's own slots are optional conveniences; nothing to report.
  );
  if (page("title").length === 0) page("head").append(`<title>${spec.title}</title>`);
  return { html: page.html(), problems };
}
