import * as cheerio from "cheerio";
import { type Catalog, type CatalogProduct, formatMoney } from "../catalog/catalog.ts";
import { familyName, fold, STOPWORDS, words } from "../catalog/text.ts";
import type { Finding } from "./index.ts";

/** A tag in the parsed email. Cheerio does not export the type by name. */
type Element = Extract<ReturnType<cheerio.CheerioAPI>[number], { tagName: string }>;

/**
 * The product-fact check. Everything an email says that a customer could hold the brand to
 * (which product, what price, how much off, what code, until when, where a link goes) is
 * pulled out of the HTML and looked up in the two places a true fact can come from: the
 * store's catalogue and the brief the user wrote. A claim found in neither is unverified.
 *
 * Extraction and lookup are both plain code. A model may suggest extra product names to look
 * up (`names`), but no model ever decides that a claim is true: a model that invented an
 * offer would vouch for it just as readily.
 */

export type ClaimKind =
  | "product"
  | "price"
  | "was-price"
  | "percent-off"
  | "amount-off"
  | "code"
  | "date"
  | "shipping"
  | "threshold"
  | "offer"
  | "link";

export interface FactClaim {
  kind: ClaimKind;
  /** The claim as the email words it. */
  text: string;
  status: "catalogue" | "brief" | "unverified";
  /** What it matched, or why nothing did. */
  evidence: string;
  /** Set when a source that should know says otherwise: the catalogue lists another price. */
  conflict?: string;
  where: {
    /** A CSS path to the element, for linking a finding to its place in the email. */
    selector: string;
    /** The words around the claim. */
    context: string;
    source: "text" | "image alt" | "image lettering" | "link";
  };
}

export interface FactReport {
  claims: FactClaim[];
  findings: Finding[];
}

export interface FactRequest {
  /** The finished, compiled email. */
  html: string;
  catalog: Catalog;
  /** The brief as the user wrote it. */
  brief: string;
  /**
   * Product names someone (a model, usually) read in the email, exactly as written. The
   * code finds names the catalogue or the brief knows; this is how a name neither of them
   * knows gets noticed at all.
   */
  names?: string[];
  /**
   * Words that are part of a picture, as someone who looked at it transcribed them. The HTML
   * cannot show these; whoever inspects the images supplies them, keyed by the `src` the
   * email uses.
   */
  lettering?: { src: string; lines: string[] }[];
}

// ---------------------------------------------------------------------------------------
// The email as blocks of text, each tied to its element.

const INLINE = new Set(
  `a abbr b big br code del em font i img ins label mark nobr s small span strike strong sub
   sup time u wbr`.split(/\s+/),
);
const STRUCK = new Set(["s", "del", "strike"]);
/** Wrapped around struck-through text so a "was" price is still known once text is flat. */
const STRUCK_OPEN = "\ue000";
const STRUCK_CLOSE = "\ue001";

const MARKS = /[\ue000\ue001]/g;

interface Block {
  text: string;
  el: Element;
  /** Position in reading order. */
  order: number;
  source: FactClaim["where"]["source"];
}

const isStruck = (el: Element) =>
  STRUCK.has(el.tagName) || /line-through/i.test(el.attribs.style ?? "");

/** The text an element shows directly: its own words and those of inline children. */
function inlineText(el: Element): string {
  let out = "";
  for (const node of el.children) {
    if (node.type === "text") out += node.data;
    else if (node.type === "tag") {
      if (node.tagName === "br") out += " ";
      // A block inside this one is read on its own; the break keeps their words apart.
      else if (!INLINE.has(node.tagName)) out += "\n";
      else if (isStruck(node)) out += `${STRUCK_OPEN}${inlineText(node)}${STRUCK_CLOSE}`;
      else out += inlineText(node);
    }
  }
  return out;
}

/** Zero-width characters and soft hyphens: preheader padding, not words. */
const INVISIBLE = /\u200b|\u200c|\u200d|\ufeff|\u034f|\u00ad/g;

const tidy = (text: string) =>
  text
    .replace(INVISIBLE, "")
    .replace(/[ \t\u00a0]+/g, " ")
    .trim();

function cssPath(el: Element): string {
  const steps: string[] = [];
  for (let node: Element | null = el; node && node.tagName !== "html"; ) {
    const parent: Element | null = node.parent?.type === "tag" ? (node.parent as Element) : null;
    if (node.tagName === "body" || !parent) {
      steps.unshift(node.tagName);
      break;
    }
    const twins = parent.children.filter(
      (c) => c.type === "tag" && (c as Element).tagName === node?.tagName,
    );
    const nth = twins.length > 1 ? `:nth-of-type(${twins.indexOf(node) + 1})` : "";
    steps.unshift(`${node.tagName}${nth}`);
    node = parent;
  }
  return steps.join(" > ");
}

function readBlocks($: cheerio.CheerioAPI, lettering: FactRequest["lettering"] = []): Block[] {
  const blocks: Block[] = [];
  const add = (text: string, el: Element, source: Block["source"]) => {
    const clean = tidy(text);
    // Template tags are filled in by the sending platform, not written by the designer.
    if (clean && !/^\{\{.*\}\}$/.test(clean)) {
      blocks.push({ text: clean, el, order: blocks.length, source });
    }
  };
  $("body *").each((_, el) => {
    if (el.tagName === "style" || el.tagName === "script" || el.tagName === "title") return;
    if (el.tagName === "img") {
      add(el.attribs.alt ?? "", el, "image alt");
      for (const image of lettering) {
        if (image.src === el.attribs.src)
          for (const line of image.lines) add(line, el, "image lettering");
      }
    }
    if (INLINE.has(el.tagName)) return;
    for (const run of inlineText(el).split("\n")) add(run, el, "text");
  });
  return blocks;
}

/** Every piece of text the email carries, in reading order, image alt text included. */
export function emailText(html: string): string[] {
  return readBlocks(cheerio.load(html)).map((block) => block.text.replace(MARKS, ""));
}

// ---------------------------------------------------------------------------------------
// Product names: what the catalogue calls things, and how an email's wording is matched.

const GENDER = new Set(["men", "mens", "women", "womens", "kid", "kids", "unisex", "the"]);
const key = (list: string[]) => list.join(" ");

interface NameIndex {
  /** A name an email could use (full title, family, family without "Men's") to its listings. */
  byName: Map<string, CatalogProduct[]>;
  /** The longest name, in words. */
  longest: number;
  /** Words that never make a name a different product: "the", "women's", the store's name. */
  filler: Set<string>;
  /** Words that describe some listing in the store: colours, sizes, types. */
  descriptors: Set<string>;
  /** Each listing's own colours, sizes and type. */
  details: Map<CatalogProduct, Set<string>>;
  /** Each listing's words, for names that leave words out. */
  titles: { product: CatalogProduct; words: Set<string> }[];
  /** Every word of every listing's name, and the store's. */
  vocabulary: Set<string>;
}

function indexNames(catalog: Catalog): NameIndex {
  const byName = new Map<string, CatalogProduct[]>();
  // The brand's own name in front of a product ("Larkfield Fen Parka") changes nothing.
  const filler = new Set<string>([...STOPWORDS, ...GENDER, ...words(catalog.store.name)]);
  const descriptors = new Set<string>();
  const details: NameIndex["details"] = new Map();
  const titles: NameIndex["titles"] = [];
  let longest = 1;
  const put = (name: string[], product: CatalogProduct) => {
    if (!name.length || name.every((w) => STOPWORDS.has(w) || GENDER.has(w))) return;
    const list = byName.get(key(name));
    if (!list) byName.set(key(name), [product]);
    else if (!list.includes(product)) list.push(product);
    longest = Math.max(longest, name.length);
  };
  for (const product of catalog.products) {
    const full = words(product.title);
    const family = words(familyName(product.title));
    put(full, product);
    put(family, product);
    put(
      family.filter((w) => !GENDER.has(w)),
      product,
    );
    titles.push({ product, words: new Set(full) });
    const own = new Set([
      ...full,
      ...words(product.type ?? ""),
      ...product.options.flatMap((option) => words(option.values.join(" "))),
    ]);
    details.set(product, own);
    for (const word of [...own].filter((w) => !family.includes(w))) descriptors.add(word);
  }
  const vocabulary = new Set([
    ...words(catalog.store.name),
    ...titles.flatMap((t) => [...t.words]),
  ]);
  return { byName, longest, filler, descriptors, details, titles, vocabulary };
}

/** The listings a name refers to, or none. `how` says how sure the match is. */
function matchName(
  name: string,
  index: NameIndex,
): { products: CatalogProduct[]; how: "exact" | "with details" | "shortened" } | null {
  const said = words(name);
  const exact = index.byName.get(key(said));
  if (exact) return { products: exact, how: "exact" };
  // Words written small describe ("Varsity sneakers"); words written as part of the name
  // ("Varsity Cushion Top") claim to be one.
  const small = new Set(
    words(
      name
        .split(/\s+/)
        .filter((w) => /^[a-z]/.test(w))
        .join(" "),
    ),
  );
  // The catalogue's name with a colour, size or type around it: "Varsity in Parchment". The
  // extra words must be that product's own, or an invented "Varsity Cushion Top" would pass
  // because some other product comes in "Cushion" or is a "Top".
  for (let length = Math.min(index.longest, said.length - 1); length >= 1; length--) {
    for (let start = 0; start + length <= said.length; start++) {
      const found = index.byName.get(key(said.slice(start, start + length)));
      if (!found) continue;
      const rest = [...said.slice(0, start), ...said.slice(start + length)];
      const own = (w: string) => found.some((product) => index.details.get(product)?.has(w));
      const described = (w: string) => small.has(w) && index.descriptors.has(w);
      if (rest.every((w) => index.filler.has(w) || own(w) || described(w))) {
        return { products: found, how: "with details" };
      }
    }
  }
  // The catalogue's name with words left out: "Cruiser Slip On" for "Canvas Cruiser Slip On".
  const content = said.filter((w) => !STOPWORDS.has(w) && !GENDER.has(w));
  if (!content.length) return null;
  const shortened = index.titles.filter((t) => content.every((w) => t.words.has(w)));
  return shortened.length ? { products: shortened.map((t) => t.product), how: "shortened" } : null;
}

interface Mention {
  /** The words as the email has them. */
  text: string;
  products: CatalogProduct[];
  block: Block;
}

/** Every place a block uses a name the catalogue knows, longest name first, no overlaps. */
function catalogueMentions(block: Block, index: NameIndex): Mention[] {
  const raw = block.text.replace(MARKS, " ").split(/\s+/);
  // Each folded word remembers which written word it came from, to quote the email exactly.
  const folded: { word: string; at: number }[] = [];
  raw.forEach((written, at) => {
    for (const word of words(written)) folded.push({ word, at });
  });
  const mentions: Mention[] = [];
  const used = new Set<number>();
  for (let length = Math.min(index.longest, folded.length); length >= 1; length--) {
    for (let start = 0; start + length <= folded.length; start++) {
      const span = folded.slice(start, start + length);
      if (span.some((_, i) => used.has(start + i))) continue;
      const products = index.byName.get(key(span.map((s) => s.word)));
      if (!products) continue;
      // A one-word name is only a name when it is written as one: "Sizzle", not "sizzle".
      const first = raw[span[0]?.at ?? 0] ?? "";
      if (length === 1 && !/^[^a-z]*[A-Z0-9]/.test(first)) continue;
      span.forEach((_, i) => {
        used.add(start + i);
      });
      const text = raw.slice(span[0]?.at ?? 0, (span.at(-1)?.at ?? 0) + 1).join(" ");
      mentions.push({ text: text.replace(/^[^\w“"']+|[^\w”"'’]+$/g, ""), products, block });
    }
  }
  return mentions;
}

// ---------------------------------------------------------------------------------------
// What the brief says.

interface BriefFacts {
  folded: string;
  /** Every amount of money the brief mentions. */
  amounts: Set<number>;
  percents: Set<number>;
  /** Month and day, as "5-12". */
  dates: Set<string>;
  /** Addresses as host and path, without "www.", a trailing slash or a query. */
  links: Set<string>;
  /** The words of each line, for names the brief words differently. */
  lines: Set<string>[];
}

const MONEY = /(?<![\w.])([$£€])\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?!\d)/g;
const amountOf = (match: RegExpMatchArray) =>
  Number(`${(match[2] ?? "").replace(/,/g, "")}${match[3] ?? ""}`);

const PERCENT = /(\d{1,3}(?:\.\d+)?)\s?%/g;

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAME =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
/** "May 12", "May 1–3", "Dec. 12th". */
const MONTH_DAY = new RegExp(
  `\\b${MONTH_NAME}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s?[-–—]\\s?(\\d{1,2})(?:st|nd|rd|th)?)?\\b`,
  "gi",
);
/** "12 May", "3rd of December". */
const DAY_MONTH = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_NAME}\\b`, "gi");
/** "5/12" or "5/12/26"; never "24/7" or a fraction, which fail the month and day test. */
const NUMERIC_DATE = /(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?(?![\d/])/g;

interface DateMention {
  text: string;
  days: string[];
}

function datesIn(text: string): DateMention[] {
  const found: DateMention[] = [];
  const month = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;
  for (const m of text.matchAll(MONTH_DAY)) {
    const days = [m[2], m[3]].filter((d): d is string => !!d && Number(d) >= 1 && Number(d) <= 31);
    if (days.length) {
      found.push({ text: m[0], days: days.map((d) => `${month(m[1] ?? "")}-${Number(d)}`) });
    }
  }
  for (const m of text.matchAll(DAY_MONTH)) {
    if (Number(m[1]) >= 1 && Number(m[1]) <= 31) {
      found.push({ text: m[0], days: [`${month(m[2] ?? "")}-${Number(m[1])}`] });
    }
  }
  for (const m of text.matchAll(NUMERIC_DATE)) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a >= 1 && a <= 12 && b >= 1 && b <= 31 && !(a === 24 && b === 7)) {
      found.push({ text: m[0], days: [`${a}-${b}`] });
    }
  }
  return found;
}

function linkKey(href: string): string | null {
  try {
    const url = new URL(href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.host.replace(/^www\./, "")}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return null;
  }
}

function readBrief(brief: string): BriefFacts {
  const links = new Set<string>();
  for (const [href] of brief.matchAll(/https?:\/\/[^\s)>\]|"'`]+/g)) {
    const link = linkKey(href.replace(/[.,;:]+$/, ""));
    if (link) links.add(link);
  }
  return {
    folded: ` ${fold(brief)} `,
    amounts: new Set([...brief.matchAll(MONEY)].map(amountOf)),
    percents: new Set([...brief.matchAll(PERCENT)].map((m) => Number(m[1]))),
    dates: new Set(datesIn(brief).flatMap((d) => d.days)),
    links,
    lines: brief.split("\n").map((line) => new Set(words(line))),
  };
}

/** True when the brief has these words, in this order, as whole words. */
const briefSays = (brief: BriefFacts, phrase: string) => {
  const folded = fold(phrase);
  return folded.length > 0 && brief.folded.includes(` ${folded} `);
};

/**
 * True when the brief names this product. The brief may word it differently ("Varsity Strap,
 * colourway Burlwood" for "Varsity Strap in Burlwood"), so every word of the name on one
 * line of the brief is enough.
 */
function briefNames(brief: BriefFacts, name: string): boolean {
  if (briefSays(brief, name)) return true;
  const content = words(name).filter((w) => !STOPWORDS.has(w));
  return content.length >= 2 && brief.lines.some((line) => content.every((w) => line.has(w)));
}

/** An offer may be worded differently too: "30 day returns" for "30-day returns policy". */
function briefOffers(brief: BriefFacts, offer: string): boolean {
  if (briefSays(brief, offer)) return true;
  const content = words(offer).filter((w) => !STOPWORDS.has(w));
  return content.length >= 2 && brief.lines.some((line) => content.every((w) => line.has(w)));
}

// ---------------------------------------------------------------------------------------
// The claims an email makes, found by pattern.

/** A discount percentage, not "100% cotton": the number must be said to come off something. */
const PERCENT_OFF =
  /(?:(?:save|take|get|enjoy|extra|additional|up to)\s+(?:up to\s+|an?\s+(?:extra\s+)?)?(\d{1,3}(?:\.\d+)?)\s?%(?:\s+off)?|(\d{1,3}(?:\.\d+)?)\s?%\s+(?:off|discount|savings?))/gi;

/**
 * A code follows the word "code", or sits where one is typed: "code SUMMER20", "use WELCOME
 * at checkout". The word around it may be in any case (a headline says "CODE: FROST25"); the
 * code itself is in capitals, which is checked after the match.
 */
const CODES = [
  /\b(?:(?:promo(?:tional)?|coupon|discount|offer)\s+)?(?:code|coupon|promo)\b(?:\s+(?:is|of))?\s*[:\-–—]?\s*["“'‘]?([A-Z0-9][A-Z0-9_-]{2,24})\b/gi,
  /\b(?:use|enter|apply|with)\s+["“'‘]?([A-Z0-9][A-Z0-9_-]{3,24})["”'’]?\s+(?:at|in|during)\s+(?:the\s+)?(?:checkout|cart)/gi,
];
const isCode = (word: string) => /^[A-Z0-9_-]+$/.test(word) && /[A-Z]/.test(word);
/**
 * Copy rarely says "code": "Pop SHINE20 in at checkout", "type GRAZAWEEN at the register".
 * So in a sentence about paying, any word shaped like a code is taken for one; and a word
 * that ends in digits ("MVP15") is taken for one wherever it is.
 */
const PAYING = /\b(?:check\s?out|register|cart|basket|redeem|promo|coupon|code)\b/i;
const CODE_SHAPED = /(?<![\w-])[A-Z][A-Z0-9]{3,24}(?![\w-])/g;
const ENDS_IN_DIGITS = /^(?!SPF|UPF|USB|COVID)[A-Z]{3,}\d{1,3}$/;
/** A line set in capitals has no word that stands out as a code. */
const mostlyCapitals = (text: string) => {
  const letters = text.replace(/[^A-Za-z]/g, "");
  return letters.replace(/[^A-Z]/g, "").length > letters.length / 2;
};
/** Capitalised words that follow "code" in an all-capitals line without being one. */
const NOT_CODES = new Set(
  `AT IN FOR AND THE TO IS ON APPLIED NEEDED REQUIRED EXPIRES ENDS VALID BELOW ABOVE HERE NOW
   WILL CAN MUST BEFORE TODAY AUTOMATICALLY CODE WITH YOUR FREE SALE SHOP`.split(/\s+/),
);

const SHIPPING =
  /\bfree\s+(?:(?:standard|express|ground|expedited|2-day|two-day|u\.?s\.?|domestic|international)\s+)*(?:shipping|delivery|returns)\b|\bships?\s+free\b/gi;

/**
 * An order value just before "ships free". The amount must be said to be an order's, or
 * "the $98 parka ships free" would make the parka's price a minimum.
 */
const ORDER_LEAD =
  /(?:\b(?:orders?|purchases?|spend|over|above)\s+(?:(?:of|over|above)\s+)?[$£€]\s?(\d[\d,]*)\+?[^.!?$£€]{0,25}|[$£€]\s?(\d[\d,]*)(?:\+[^.!?$£€]{0,25}|\W+))$/i;

const OFFERS: [RegExp, string][] = [
  [/\bbuy\s+(?:one|two|\d+)\W+get\s+(?:one|two|\d+)\b[^.!?]{0,20}|\bbogo\b/gi, "buy-and-get offer"],
  [/\bhalf\s+(?:off|price)\b/gi, "half-price offer"],
  [/\bfree\s+gifts?\b|\bgifts?\s+with\s+(?:every\s+|any\s+)?(?:purchase|order)\b/gi, "free gift"],
  [/\bfree\s+samples?\b/gi, "free sample"],
  [/\b(\d+)\s+for\s+[$£€]\s?\d+/gi, "multi-buy price"],
  // "30-day returns", "2 year warranty", "100-night trial": promises the store has to keep.
  [
    /\b(?:\d+|one|two|three|five|ten|lifetime)[\s\-‑](?:day|night|week|month|year)s?[\s\-‑](?:free\s+)?(?:returns?|exchanges?|warranty|guarantee|trial|money[\s-]back)\b|\b(?:lifetime|money[\s-]back)\s+(?:warranty|guarantee)\b/gi,
    "returns or warranty promise",
  ],
];
/** "a free Mini Laptop Mirror", "a free tote": something given away, by name. */
const FREE_ITEM =
  /(?<![\w-])(?:[Ff]ree|FREE|[Cc]omplimentary)\s+((?:[A-Z][\w’'-]*)(?:\s+[A-Z][\w’'-]*){0,4})/g;

/**
 * Words that tie a moment to the offer; a weekday or "tonight" alone is not a deadline, and
 * neither is "from Monday to Sunday".
 */
const DEADLINE =
  /\b(?:ends?|ending|until|through|thru|by|before|starts?|starting|only|last (?:day|chance)|expires?|deadline|closes?)\b/i;
/** Times that are a promise wherever they stand. */
const ALWAYS_MOMENTS =
  /\b(?:later this (?:week|month|year)|(?:end|rest) of (?:the |this )?(?:week|month|year)|next (?:week|month)|(?:mother|father|valentine|new year)[’']?s[’']? day|memorial day|labor day|independence day|(?:4th|fourth) of july|black friday|cyber monday|boxing day|prime day|thanksgiving|halloween|christmas(?: eve| day)?|easter|hanukkah)\b/gi;
/** "the 18th": a day of the month with no month, read as a date only beside a deadline word. */
const ORDINAL_DAY =
  /\b(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b(?!\s+(?:anniversary|birthday|time|year|century|edition|floor|order|purchase))/gi;
const MOMENTS =
  /\b(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|tonight|midnight|tomorrow|today|this weekend|\d{1,2}(?::\d{2})?\s?(?:am|pm)(?:\s?[A-Z]{2,4})?|\d+\s+(?:hours?|days?))\b/gi;

interface Found {
  kind: ClaimKind;
  text: string;
  start: number;
  end: number;
  amount?: number;
  /** For a date: the days it names. */
  days?: string[];
  /** For a date: the day of the month alone, as in "the 18th". */
  day?: number;
  /** For a code: taken for one by its shape, not because the email calls it a code. */
  loose?: boolean;
}

const sentenceAround = (text: string, start: number, end: number) => {
  const from = Math.max(text.lastIndexOf(".", start - 1), text.lastIndexOf("!", start - 1)) + 1;
  const stops = [text.indexOf(". ", end), text.indexOf("! ", end)].filter((i) => i >= 0);
  return text.slice(from, stops.length ? Math.min(...stops) : text.length);
};

function patternClaims(text: string): Found[] {
  const found: Found[] = [];
  const taken = (start: number, end: number) => found.some((f) => start < f.end && end > f.start);
  const add = (f: Found) => {
    if (!taken(f.start, f.end)) found.push(f);
  };
  const at = (m: RegExpMatchArray) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });

  for (const m of text.matchAll(SHIPPING)) {
    // "Free shipping on orders over $75": the amount belongs to this claim, not to a product.
    const { start, end } = at(m);
    const tail = text.slice(end, end + 60);
    const threshold = tail.match(/^[^.!?$£€]{0,40}?[$£€]\s?(\d[\d,]*(?:\.\d{1,2})?)\+?/);
    // "$75+ ships free", "orders over $150 ship free".
    const lead = threshold ? null : text.slice(Math.max(0, start - 45), start).match(ORDER_LEAD);
    add({
      kind: "shipping",
      text: `${lead ? lead[0] : ""}${m[0]}${threshold ? threshold[0] : ""}`,
      start: lead ? start - lead[0].length : start,
      end: end + (threshold ? threshold[0].length : 0),
      amount: threshold
        ? Number((threshold[1] ?? "").replace(/,/g, ""))
        : lead
          ? Number((lead[1] ?? lead[2] ?? "").replace(/,/g, ""))
          : undefined,
    });
  }
  for (const [pattern] of OFFERS) {
    for (const m of text.matchAll(pattern)) add({ kind: "offer", text: m[0].trim(), ...at(m) });
  }
  for (const m of text.matchAll(FREE_ITEM)) add({ kind: "offer", text: m[0], ...at(m) });
  for (const m of text.matchAll(PERCENT_OFF)) {
    add({ kind: "percent-off", text: m[0], ...at(m), amount: Number(m[1] ?? m[2]) });
  }
  // "Save 30% sitewide and 35% on bundles": the second figure is a discount too. Never 100%,
  // which is what something is made of.
  for (const m of text.matchAll(PERCENT)) {
    const { start, end } = at(m);
    const sentence = sentenceAround(text, start, end);
    const discounts = found.some((f) => f.kind === "percent-off" && sentence.includes(f.text));
    if (discounts && Number(m[1]) < 100) {
      add({ kind: "percent-off", text: m[0], start, end, amount: Number(m[1]) });
    }
  }
  for (const pattern of CODES) {
    for (const m of text.matchAll(pattern)) {
      const code = m[1] ?? "";
      if (NOT_CODES.has(code) || !isCode(code)) continue;
      const start = (m.index ?? 0) + m[0].indexOf(code);
      add({ kind: "code", text: code, start, end: start + code.length });
    }
  }
  for (const m of text.matchAll(CODE_SHAPED)) {
    const { start, end } = at(m);
    const sentence = sentenceAround(text, start, end);
    if (NOT_CODES.has(m[0]) || mostlyCapitals(sentence)) continue;
    if (ENDS_IN_DIGITS.test(m[0]) || PAYING.test(sentence)) {
      add({ kind: "code", text: m[0], start, end, loose: true });
    }
  }
  for (const m of text.matchAll(MONEY)) {
    const { start, end } = at(m);
    const before = text.slice(Math.max(0, start - 28), start);
    const after = text.slice(end, end + 24);
    const struck = text.lastIndexOf(STRUCK_OPEN, start) > text.lastIndexOf(STRUCK_CLOSE, start);
    const kind: ClaimKind =
      /^\s*(?:off|savings?)\b/i.test(after) ||
      /\b(?:save|saves|saving|take)\s+(?:up to\s+)?$/i.test(before)
        ? "amount-off"
        : /^\s?(?:\+|and up|or more|and over|minimum|spent\b|you spend\b)/i.test(after) ||
            /\b(?:under|below|less than)\s+$/i.test(before) ||
            /\b(?:orders?|purchases?|spend|spending|subtotals?)\s+(?:of|over|above|totall?ing)?\s*$/i.test(
              before,
            )
          ? "threshold"
          : struck ||
              /\b(?:was|were|reg(?:ular(?:ly)?)?|orig(?:inal(?:ly)?)?|compare at|rrp|msrp|valued? at|worth)\.?:?\s*$/i.test(
                before,
              )
            ? "was-price"
            : "price";
    add({ kind, text: m[0], start, end, amount: amountOf(m) });
  }
  for (const d of datesIn(text)) {
    const start = text.indexOf(d.text);
    add({ kind: "date", text: d.text, start, end: start + d.text.length, days: d.days });
  }
  for (const m of text.matchAll(ALWAYS_MOMENTS)) add({ kind: "date", text: m[0], ...at(m) });
  for (const m of text.matchAll(MOMENTS)) {
    const { start, end } = at(m);
    if (DEADLINE.test(sentenceAround(text, start, end)))
      add({ kind: "date", text: m[0], start, end });
  }
  for (const m of text.matchAll(ORDINAL_DAY)) {
    const { start, end } = at(m);
    const day = Number(m[1]);
    if (day >= 1 && day <= 31 && DEADLINE.test(sentenceAround(text, start, end)))
      add({ kind: "date", text: m[0], start, end, day });
  }
  return found.sort((a, b) => a.start - b.start);
}

// ---------------------------------------------------------------------------------------
// Looking each claim up.

const same = (a: number, b: number) => Math.abs(a - b) < 0.005;

/** The current and "was" prices of a set of listings, for saying what the catalogue has. */
function priceList(products: CatalogProduct[]): { now: number[]; was: number[]; currency: string } {
  const variants = products.flatMap((p) => p.variants);
  const distinct = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);
  return {
    now: distinct(variants.map((v) => v.price)),
    was: distinct(variants.flatMap((v) => (v.compareAtPrice ? [v.compareAtPrice] : []))),
    currency: variants[0]?.currency ?? "USD",
  };
}

const quoteRange = (values: number[], currency: string) =>
  values.length === 0
    ? "none"
    : values.length <= 3
      ? values.map((v) => formatMoney(v, currency)).join(", ")
      : `${formatMoney(values[0] ?? 0, currency)} to ${formatMoney(values.at(-1) ?? 0, currency)}`;

const named = (products: CatalogProduct[]) => {
  const families = [...new Set(products.map((p) => familyName(p.title)))];
  return families.length <= 2
    ? families.join(" or ")
    : `${families[0]} and ${families.length - 1} more`;
};

type Verdict = Pick<FactClaim, "status" | "evidence" | "conflict">;

/** How many different products a price may sit with and still be checked against them. */
const MAX_NEARBY = 3;
/**
 * How many pieces of text a part of the email may hold and still count as one place. A row
 * of three product cards is a dozen (picture, name, price and button each); beyond that the
 * part is most of the email, and a price in it could be matched to a product far away.
 */
const MAX_SECTION = 16;

function checkMoney(found: Found, near: CatalogProduct[], brief: BriefFacts): Verdict {
  const amount = found.amount ?? 0;
  const prices = priceList(near);
  const inBrief = brief.amounts.has(amount);
  if (found.kind === "amount-off") {
    const saving = near
      .flatMap((p) => p.variants)
      .some((v) => v.compareAtPrice && same(v.compareAtPrice - v.price, amount));
    if (saving) return { status: "catalogue", evidence: `the saving on ${named(near)}` };
    return inBrief
      ? { status: "brief", evidence: "the brief gives this amount" }
      : { status: "unverified", evidence: "no such saving in the catalogue or the brief" };
  }
  const was = found.kind === "was-price";
  const owners = near.filter((product) =>
    product.variants.some((v) => same((was ? v.compareAtPrice : v.price) ?? -1, amount)),
  );
  // Among a few products the price can be put to one of them. Among many (a price that
  // sits with no product of its own is compared with the whole email) a match says little.
  const families = new Set(near.map((p) => fold(familyName(p.title)))).size;
  if (owners.length && families <= MAX_NEARBY) {
    return { status: "catalogue", evidence: `${named(owners)} in the catalogue` };
  }
  // A full price shown for a product the store has since marked down, or the reverse.
  const other = found.kind === "was-price" ? prices.now : prices.was;
  const swapped = near.length > 0 && other.some((p) => same(p, amount));
  const oneProduct = new Set(near.map((p) => fold(familyName(p.title)))).size === 1;
  const listed = oneProduct
    ? `the catalogue lists ${named(near)} at ${quoteRange(prices.now, prices.currency)}${prices.was.length ? `, was ${quoteRange(prices.was, prices.currency)}` : ""}`
    : undefined;
  if (inBrief)
    return { status: "brief", evidence: "the brief gives this amount", conflict: listed };
  return {
    status: "unverified",
    evidence: swapped
      ? `the catalogue has this as the ${found.kind === "was-price" ? "current" : "earlier"} price of ${named(near)}`
      : near.length
        ? owners.length
          ? `the price of ${named(owners)}, but it sits with ${families} products and not clearly with that one`
          : "not a price of the products it sits with, and not in the brief"
        : "no product nearby to check it against, and not in the brief",
    conflict: listed,
  };
}

function checkPercent(found: Found, near: CatalogProduct[], brief: BriefFacts): Verdict {
  const percent = found.amount ?? 0;
  if (brief.percents.has(percent))
    return { status: "brief", evidence: "the brief gives this discount" };
  const markdown = near.filter((product) =>
    product.variants.some(
      (v) =>
        v.compareAtPrice &&
        Math.abs(((v.compareAtPrice - v.price) / v.compareAtPrice) * 100 - percent) <= 1,
    ),
  );
  return markdown.length
    ? {
        status: "catalogue",
        evidence: `the markdown on ${markdown[0]?.title}${markdown.length > 1 ? ` and ${markdown.length - 1} more` : ""}`,
      }
    : { status: "unverified", evidence: "no such discount in the brief or on the products nearby" };
}

/** A store address, sorted into what it points at. */
function checkLink(href: string, catalog: Catalog, brief: BriefFacts): Verdict | null {
  const link = linkKey(href);
  if (!link) return null;
  const url = new URL(href);
  const host = url.host.replace(/^www\./, "");
  const ours = [catalog.store.host, catalog.store.apiHost].some(
    (h) => h.replace(/^www\./, "") === host,
  );
  const product = url.pathname.match(/\/products\/([^/?#]+)/)?.[1];
  const collection = url.pathname.match(/\/collections\/([^/?#]+)/)?.[1];
  const home = url.pathname.replace(/\/+$/, "") === "";
  // Only addresses that stand for a product, a range or the shop are product facts. Whether
  // a help page or a social profile resolves is the link check's business.
  if (!product && !(ours && (collection || home))) return null;
  if (ours && product) {
    const listing = catalog.products.find((p) => p.handle === decodeURIComponent(product));
    if (listing) {
      return {
        status: "catalogue",
        evidence: `${listing.title}${listing.available ? "" : " (sold out in the catalogue)"}`,
      };
    }
  }
  if (ours && !product && collection && catalog.collections.some((c) => c.handle === collection)) {
    return { status: "catalogue", evidence: "a collection in the store" };
  }
  if (home) return { status: "catalogue", evidence: "the store's home page" };
  if (brief.links.has(link)) return { status: "brief", evidence: "the brief gives this address" };
  return {
    status: "unverified",
    evidence: product
      ? "no product at this address in the catalogue, and the brief does not give it"
      : "no collection at this address in the store, and the brief does not give it",
  };
}

const RULE: Record<ClaimKind, string> = {
  product: "fact-product",
  price: "fact-price",
  "was-price": "fact-price",
  "percent-off": "fact-discount",
  "amount-off": "fact-discount",
  code: "fact-code",
  date: "fact-date",
  shipping: "fact-shipping",
  threshold: "fact-shipping",
  offer: "fact-offer",
  link: "fact-link",
};

const LABEL: Record<ClaimKind, string> = {
  product: "Product name",
  price: "Price",
  "was-price": "Earlier price",
  "percent-off": "Discount",
  "amount-off": "Saving",
  code: "Discount code",
  date: "Date",
  shipping: "Shipping offer",
  threshold: "Order minimum",
  offer: "Offer",
  link: "Link",
};

/**
 * Checks every product fact in an email against the catalogue snapshot and the brief.
 *
 * A price is checked against the products it sits with: the listings named or linked in the
 * smallest part of the email that holds both. Checking it against the whole catalogue would
 * verify almost any round number in a store of a few hundred products.
 *
 * Out of reach: words that are part of a picture. Image alt text is read, the pixels are not.
 */
export function checkFacts(req: FactRequest): FactReport {
  const $ = cheerio.load(req.html);
  const blocks = readBlocks($, req.lettering);
  const index = indexNames(req.catalog);
  const brief = readBrief(req.brief);
  const claims: FactClaim[] = [];
  const where = (block: Block, source = block.source): FactClaim["where"] => ({
    selector: cssPath(block.el),
    context: block.text.replace(MARKS, "").slice(0, 140),
    source,
  });

  // Which products each part of the email is about: by name in its text, or by link.
  const about = new Map<Element, Set<CatalogProduct>>();
  const tie = (el: Element, products: CatalogProduct[]) => {
    for (let node: Element | null = el; node; ) {
      const set = about.get(node) ?? new Set<CatalogProduct>();
      for (const product of products) set.add(product);
      about.set(node, set);
      node = node.parent?.type === "tag" ? (node.parent as Element) : null;
    }
  };
  // How much text each part of the email holds, so "nearby" can stop before it means "anywhere".
  const holds = new Map<Element, number>();
  for (const block of blocks) {
    for (let node: Element | null = block.el; node; ) {
      holds.set(node, (holds.get(node) ?? 0) + 1);
      node = node.parent?.type === "tag" ? (node.parent as Element) : null;
    }
  }
  const nearby = (el: Element): CatalogProduct[] => {
    for (let node: Element | null = el; node && (holds.get(node) ?? 0) <= MAX_SECTION; ) {
      const set = about.get(node);
      if (set?.size) return [...set];
      node = node.parent?.type === "tag" ? (node.parent as Element) : null;
    }
    return [];
  };

  // Links first: a product link says what its part of the email is about.
  const linked = new Set<string>();
  $("a[href], area[href]").each((_, el) => {
    const href = (el.attribs.href ?? "").trim();
    const verdict = checkLink(href, req.catalog, brief);
    if (!verdict) return;
    const handle = href.match(/\/products\/([^/?#]+)/)?.[1];
    const listing = handle && req.catalog.products.find((p) => p.handle === handle);
    if (listing) tie(el, [listing]);
    // The same address on a picture, a name and a button is one claim, placed at the first.
    if (linked.has(href)) return;
    linked.add(href);
    claims.push({
      kind: "link",
      text: href,
      ...verdict,
      where: {
        selector: cssPath(el),
        context: tidy($(el).text()).slice(0, 140) || tidy($(el).find("img").attr("alt") ?? ""),
        source: "link",
      },
    });
  });

  // Names the catalogue knows.
  const mentioned = new Set<string>();
  for (const block of blocks) {
    for (const mention of catalogueMentions(block, index)) {
      tie(block.el, mention.products);
      mentioned.add(fold(mention.text));
      claims.push({
        kind: "product",
        text: mention.text,
        status: "catalogue",
        evidence: `${named(mention.products)} in the catalogue`,
        where: where(block),
      });
    }
  }

  // Names someone read in the email that the pass above did not recognise.
  const ranges = new Set(
    req.catalog.collections.map((c) => key(words(c.title).filter((w) => !GENDER.has(w)))),
  );
  for (const name of new Set((req.names ?? []).map((n) => n.trim()).filter(Boolean))) {
    if (mentioned.has(fold(name))) continue;
    const folded = fold(name);
    const block = blocks.find((b) => ` ${fold(b.text)} `.includes(` ${folded} `));
    // A name that is not in the email was misread; there is nothing to point a finding at.
    if (!block) continue;
    const match = matchName(name, index);
    if (match) tie(block.el, match.products);
    // The catalogue's own name with its own colour or size added says nothing the pass
    // above has not already recorded.
    const addsDetail = [...mentioned].some((known) => ` ${folded} `.includes(` ${known} `));
    if (match?.how === "with details" && addsDetail) continue;
    // A shortened name is the weakest catalogue match, so the brief is asked first. A range
    // ("The Winter Drop") is named like a product and is as real as one.
    const verdict: Verdict =
      match && match.how !== "shortened"
        ? { status: "catalogue", evidence: `${named(match.products)} in the catalogue` }
        : ranges.has(key(words(name).filter((w) => !GENDER.has(w))))
          ? { status: "catalogue", evidence: "a collection in the store" }
          : briefNames(brief, name)
            ? { status: "brief", evidence: "the brief names it" }
            : match
              ? { status: "catalogue", evidence: `short for ${named(match.products)}` }
              : {
                  status: "unverified",
                  evidence: "no product of this name in the catalogue or the brief",
                };
    claims.push({ kind: "product", text: name, ...verdict, where: where(block) });
  }

  for (const block of blocks) {
    for (const found of patternClaims(block.text)) {
      const near = nearby(block.el);
      let verdict: Verdict;
      if (found.kind === "price" || found.kind === "was-price" || found.kind === "amount-off") {
        verdict = checkMoney(found, near, brief);
      } else if (found.kind === "threshold") {
        verdict = brief.amounts.has(found.amount ?? 0)
          ? { status: "brief", evidence: "the brief gives this amount" }
          : { status: "unverified", evidence: "the brief gives no such order minimum" };
      } else if (found.kind === "percent-off") {
        verdict = checkPercent(found, near, brief);
      } else if (found.kind === "code") {
        // A capitalised word from the store's own vocabulary is a name, not a code.
        if (found.loose && words(found.text).every((w) => index.vocabulary.has(w))) continue;
        verdict = briefSays(brief, found.text)
          ? { status: "brief", evidence: "the brief gives this code" }
          : { status: "unverified", evidence: "the brief gives no such code" };
      } else if (found.kind === "date") {
        const known = found.days
          ? found.days.every((d) => brief.dates.has(d))
          : found.day
            ? [...brief.dates].some((d) => d.endsWith(`-${found.day}`)) ||
              briefSays(brief, found.text)
            : briefSays(brief, found.text);
        verdict = known
          ? { status: "brief", evidence: "the brief gives this date" }
          : { status: "unverified", evidence: "the brief gives no such date" };
      } else if (found.kind === "shipping") {
        const offered = /free (shipping|delivery|returns)|ships? free/.test(brief.folded);
        const threshold = found.amount === undefined || brief.amounts.has(found.amount);
        verdict =
          offered && threshold
            ? { status: "brief", evidence: "the brief gives this offer" }
            : {
                status: "unverified",
                evidence: offered
                  ? "the brief offers free shipping but not at this amount"
                  : "the brief does not offer it",
              };
      } else {
        verdict = briefOffers(brief, found.text)
          ? { status: "brief", evidence: "the brief gives this offer" }
          : { status: "unverified", evidence: "the brief gives no such offer" };
      }
      claims.push({
        kind: found.kind,
        text: found.text.replace(MARKS, ""),
        ...verdict,
        where: where(block),
      });
    }
  }

  const findings = new Map<string, Finding>();
  for (const claim of claims) {
    if (claim.status !== "unverified") continue;
    const message = `${LABEL[claim.kind]} "${claim.text}" is unverified: ${claim.evidence}${claim.conflict ? `; ${claim.conflict}` : ""}. Near "${claim.where.context.slice(0, 70)}".`;
    // A claim the catalogue contradicts is a defect; one nothing confirms may only be missing
    // from the brief, so it is put to the user rather than blocking.
    findings.set(message, {
      rule: RULE[claim.kind],
      severity: claim.conflict ? "fail" : "warn",
      message,
    });
  }
  return { claims, findings: [...findings.values()] };
}
