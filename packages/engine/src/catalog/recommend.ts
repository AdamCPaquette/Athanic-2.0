import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  type AgentResult,
  type AgentRunner,
  type AgentTask,
  runWithClaudeCli,
} from "../agent/runner.ts";
import { type Catalog, type CatalogProduct, formatMoney, priceRange } from "./catalog.ts";
import { contentWords, familyName, fold } from "./text.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");

/**
 * The cheapest model on the seat. Measured on the benchmark it answers in about the time the
 * product step can afford, and the task (choose from a numbered list, say why) does not need
 * more; see the measurements recorded with the benchmark.
 */
export const DEFAULT_RECOMMEND_MODEL = "claude-haiku-5-5";

/** Choosing from a short list needs little deliberation, and deliberation is most of the wait. */
const DEFAULT_RECOMMEND_EFFORT = "low";

/** How many products the model is shown. Sixty lines is about 4,000 tokens: a short read. */
const CANDIDATES = 60;
/** At most this many listings of one product, so forty colourways cannot fill the list. */
const PER_FAMILY = 3;

/** How much a brief word counts when it is found in each part of a listing. */
const FIELD_WEIGHT = { title: 4, type: 2, collection: 1.5, tag: 1.5, option: 1, description: 0.5 };

export interface Candidate {
  product: CatalogProduct;
  /** How strongly the brief's words point at this product; 0 for a backfilled one. */
  score: number;
  /** Position in the store's best-selling order, 1 first. */
  bestSeller: number;
  /** Why it is on the list: the brief's words matched, or it was added to round the list out. */
  source: "brief" | "best-selling" | "newest";
}

type Field = keyof typeof FIELD_WEIGHT;

/** Each word of a listing with the heaviest field it appears in. */
function listingWords(product: CatalogProduct, collectionTitles: Map<string, string>) {
  const found = new Map<string, number>();
  const add = (field: Field, text: string) => {
    for (const word of contentWords(text)) {
      found.set(word, Math.max(found.get(word) ?? 0, FIELD_WEIGHT[field]));
    }
  };
  add("title", `${product.title} ${product.handle}`);
  add("type", product.type ?? "");
  for (const handle of product.collections) add("collection", collectionTitles.get(handle) ?? "");
  // Stores keep machine tags ("loop::returnable => true") beside the ones written for people.
  for (const tag of product.tags) if (!/::|=>|_/.test(tag)) add("tag", tag);
  for (const option of product.options) add("option", option.values.join(" "));
  add("description", product.description);
  return found;
}

const sellable = (product: CatalogProduct) => (priceRange(product)?.max ?? 0) > 0;

/**
 * Narrows a catalogue to the listings worth showing the model, without a network call or an
 * embedding: the brief's words are matched against each listing, rare words counting for
 * more than common ones, and the list is rounded out with best-sellers and the newest
 * products so a vague brief ("something for spring") still gets a sensible shortlist.
 *
 * Done locally on the snapshot rather than through the store's search because it adds no
 * latency to a step that has to feel immediate, gives the same answer every time, and a
 * store search needs the brief turned into queries first, which is itself a model call.
 */
export function narrowCatalog(brief: string, catalog: Catalog, limit = CANDIDATES): Candidate[] {
  const rank = new Map(catalog.products.map((product, i) => [product.id, i + 1]));
  const products = catalog.products.filter(sellable);
  const titles = new Map(catalog.collections.map((c) => [c.handle, c.title]));
  const listings = products.map((product) => listingWords(product, titles));

  const inBrief = new Map<string, number>();
  for (const word of contentWords(brief)) inBrief.set(word, (inBrief.get(word) ?? 0) + 1);
  const listingsWith = new Map<string, number>();
  for (const listing of listings) {
    for (const word of listing.keys()) {
      if (inBrief.has(word)) listingsWith.set(word, (listingsWith.get(word) ?? 0) + 1);
    }
  }

  const scored: Candidate[] = products.map((product, i) => {
    let score = 0;
    for (const [word, weight] of listings[i] ?? []) {
      const times = inBrief.get(word);
      if (!times) continue;
      const rarity = Math.log(1 + products.length / (listingsWith.get(word) ?? 1));
      score += weight * rarity * (1 + Math.log(times));
    }
    // A sold-out product can still be what the brief means, but it should not crowd out
    // one the reader can buy.
    if (!product.available) score *= 0.5;
    return { product, score, bestSeller: rank.get(product.id) ?? 0, source: "brief" };
  });

  const chosen: Candidate[] = [];
  const perFamily = new Map<string, number>();
  const take = (candidate: Candidate, source: Candidate["source"]) => {
    if (chosen.length >= limit || chosen.some((c) => c.product.id === candidate.product.id)) return;
    const family = fold(familyName(candidate.product.title));
    if ((perFamily.get(family) ?? 0) >= PER_FAMILY) return;
    perFamily.set(family, (perFamily.get(family) ?? 0) + 1);
    chosen.push({ ...candidate, source });
  };

  // Two thirds for what the brief's words point at; the rest split between what sells and
  // what is new, each available to buy.
  const matched = scored.filter((c) => c.score > 0).sort((a, b) => b.score - a.score);
  const forBrief = Math.ceil((limit * 2) / 3);
  for (const candidate of matched) {
    if (chosen.length >= forBrief) break;
    take(candidate, "brief");
  }
  const available = scored.filter((c) => c.product.available);
  const bestSellers = Math.ceil((limit - chosen.length) / 2);
  for (const candidate of available) {
    if (chosen.filter((c) => c.source === "best-selling").length >= bestSellers) break;
    take(candidate, "best-selling");
  }
  const newest = [...available].sort((a, b) =>
    (b.product.createdAt ?? "").localeCompare(a.product.createdAt ?? ""),
  );
  for (const candidate of newest) take(candidate, "newest");
  for (const candidate of matched) take(candidate, "brief");
  return chosen;
}

/** One listing as the model reads it: only what helps choose, and nothing it must copy. */
function candidateLine(candidate: Candidate, n: number, catalog: Catalog): string {
  const { product } = candidate;
  const range = priceRange(product);
  const currency = product.variants[0]?.currency ?? catalog.store.currency;
  const was = Math.max(0, ...product.variants.map((v) => v.compareAtPrice ?? 0));
  const price = !range
    ? "no price"
    : range.min === range.max
      ? formatMoney(range.min, currency)
      : `${formatMoney(range.min, currency)}–${formatMoney(range.max, currency)}`;
  const parts = [
    `${n}. ${product.title}`,
    product.type,
    `${price}${was ? ` (was ${formatMoney(was, currency)})` : ""}`,
    product.available ? null : "SOLD OUT",
    `best-seller #${candidate.bestSeller}`,
    product.createdAt ? `added ${product.createdAt.slice(0, 7)}` : null,
    product.description ? product.description.replace(/\s+/g, " ").slice(0, 110) : null,
  ];
  return parts.filter(Boolean).join(" | ");
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["hero", "picks"],
  properties: {
    hero: { type: "integer", description: "The number of the product to lead the email with." },
    picks: {
      type: "array",
      description: "Best fit first. The hero is one of them.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["n", "reason"],
        properties: {
          n: { type: "integer", description: "The product's number in the list." },
          reason: { type: "string", description: "One line on why it fits this brief." },
        },
      },
    },
  },
};

export interface RecommendRequest {
  /** What the user wrote: as rough as "the winter drop, lead with the parka". */
  brief: string;
  catalog: Catalog;
  /** Name for the spend ledger and the trace, such as "recommend:allbirds-2". */
  label: string;
  /** How many products to recommend. */
  count?: number;
  model?: string;
  effort?: AgentTask["effort"];
  runner?: AgentRunner;
}

export interface RecommendedProduct {
  product: CatalogProduct;
  reason: string;
  hero: boolean;
}

export interface RecommendResult {
  /** Best fit first. Every product is a listing from the catalogue, never the model's words. */
  picks: RecommendedProduct[];
  /** How many listings the model chose from. */
  candidates: number;
  agent: AgentResult;
}

/**
 * Recommends products for a brief: a ranked shortlist with a reason each and a proposed hero.
 * The model is shown a numbered list and answers with numbers, so it chooses and explains
 * but never writes a product's name or price; those are read back from the catalogue.
 */
export async function recommendProducts(req: RecommendRequest): Promise<RecommendResult> {
  const count = req.count ?? 8;
  const candidates = narrowCatalog(req.brief, req.catalog);
  if (!candidates.length) throw new Error("The catalogue has no products that can be sold.");
  const list = candidates.map((c, i) => candidateLine(c, i + 1, req.catalog)).join("\n");
  const agent = await (req.runner ?? runWithClaudeCli)({
    label: req.label,
    systemPrompt: readFileSync(path.join(PROMPTS, "product-recommender.md"), "utf8"),
    prompt: `# The brief\n\n${req.brief.trim()}\n\n# Products in ${req.catalog.store.name}'s store (${candidates.length})\n\n${list}\n\nRecommend up to ${count} of these for the email, best fit first, and name the hero.`,
    cwd: tmpdir(),
    model: req.model ?? DEFAULT_RECOMMEND_MODEL,
    fileTools: [],
    schema: SCHEMA,
    effort: req.effort ?? DEFAULT_RECOMMEND_EFFORT,
    timeoutMs: 2 * 60_000,
  });
  const answer = (agent.structured ?? JSON.parse(agent.text)) as {
    hero: number;
    picks: { n: number; reason: string }[];
  };
  const picks: RecommendedProduct[] = [];
  for (const pick of answer.picks) {
    const candidate = candidates[pick.n - 1];
    // A number off the list, or the same product twice, is dropped rather than guessed at.
    if (!candidate || picks.some((p) => p.product.id === candidate.product.id)) continue;
    picks.push({ product: candidate.product, reason: pick.reason.trim(), hero: false });
  }
  picks.splice(count);
  if (!picks.length) throw new Error(`${req.label}: the model recommended nothing on the list.`);
  const heroId = candidates[answer.hero - 1]?.product.id;
  const hero = picks.find((p) => p.product.id === heroId) ?? picks[0];
  if (hero) hero.hero = true;
  return { picks, candidates: candidates.length, agent };
}
