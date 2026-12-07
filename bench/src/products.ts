import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  type Catalog,
  type CatalogProduct,
  checkFacts,
  DEFAULT_RECOMMEND_MODEL,
  type FactClaim,
  fetchCatalog,
  NotAShopifyStore,
  narrowCatalog,
  readCatalog,
  readProductNames,
  recommendProducts,
  StoreRefused,
  writeCatalog,
} from "@athanic/engine";
import { listCases } from "./cases.ts";
import { BENCH_ROOT, listBrands, RUNS_DIR, readSources } from "./paths.ts";

/** Lower-cased, accents and punctuation removed: the comparison form for product names. */
export const fold = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Catalogue snapshots are third-party material: fetched on demand and never committed. */
export const CATALOGS_DIR = path.join(BENCH_ROOT, "catalogs");

export const catalogFile = (brand: string) => path.join(CATALOGS_DIR, `${brand}.json`);

/** The brand's catalogue snapshot, or null when the brand has none (not on Shopify, or refused). */
export function loadCatalog(brand: string): Catalog | null {
  return existsSync(catalogFile(brand)) ? readCatalog(catalogFile(brand)) : null;
}

/**
 * Snapshots each brand's store catalogue. A store already snapshotted is never fetched again
 * unless asked: the stores are other people's, and one read is all the benchmark needs.
 */
export async function fetchCatalogs(only: string[], again = false): Promise<void> {
  for (const brand of only.length ? only : listBrands()) {
    const file = catalogFile(brand);
    if (existsSync(file) && !again) {
      const have = readCatalog(file);
      console.log(`${brand}: have ${have.products.length} products from ${have.fetchedAt}`);
      continue;
    }
    const { site } = readSources(brand);
    const started = Date.now();
    try {
      const catalog = await fetchCatalog({ address: site });
      writeCatalog(file, catalog);
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      console.log(
        `${brand}: ${catalog.products.length} products, ${catalog.collections.length} collections from ${catalog.store.apiHost} in ${seconds}s`,
      );
      for (const warning of catalog.warnings) console.log(`  note: ${warning}`);
    } catch (error) {
      if (error instanceof NotAShopifyStore)
        console.log(`${brand}: not on Shopify. ${error.message}`);
      else if (error instanceof StoreRefused) console.log(`${brand}: refused. ${error.message}`);
      else throw error;
    }
  }
}

/** Benchmark output that is derived from third-party material stays beside the snapshots. */
export const outDir = (name: string) => {
  const dir = path.join(CATALOGS_DIR, name);
  mkdirSync(dir, { recursive: true });
  return dir;
};

/** Runs `job` over `items`, a few at a time: the seat is shared with other work. */
export async function pooled<T>(
  items: T[],
  limit: number,
  job: (item: T) => Promise<void>,
): Promise<void> {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(limit, queue.length) }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await job(item);
    }),
  );
}

// ---------------------------------------------------------------------------------------
// The recommender against what each brand really featured.

/** A product the brand's real email featured, named by hand from the case's brief. */
interface Featured {
  name: string;
  /** The colour, flavour or shade the email showed, when it showed one. */
  variant?: string;
  hero?: boolean;
}

/**
 * What a user would type before any products are chosen: the campaign line and the goal,
 * without the brief's own list of products, links and assets. The full brief names every
 * product, which would make the recommender's job a lookup.
 */
export function roughBrief(brief: string): string {
  const kept: string[] = [];
  let keep = true;
  for (const line of brief.split("\n")) {
    if (line.startsWith("## ")) keep = /campaign|goal/i.test(line) && !/asset/i.test(line);
    if (keep) kept.push(line);
  }
  return kept.join("\n").trim();
}

const nameWords = (text: string) =>
  fold(text)
    .split(" ")
    .filter((w) => w && !["the", "men", "mens", "women", "womens", "s"].includes(w))
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));

/** True when a listing is the featured product: its name carries every word of the featured one. */
function isFeatured(product: CatalogProduct, featured: Featured, exact: boolean): boolean {
  const title = new Set(
    nameWords(`${product.title} ${product.options.map((o) => o.values.join(" ")).join(" ")}`),
  );
  const name = new Set(nameWords(product.title));
  if (!nameWords(featured.name).every((w) => name.has(w))) return false;
  return !exact || !featured.variant || nameWords(featured.variant).every((w) => title.has(w));
}

export interface RecommendBenchOptions {
  cases?: string[];
  model?: string;
  /** `rough` cuts each brief down to its campaign line and goal. */
  brief: "full" | "rough";
  concurrency?: number;
}

/**
 * Runs the recommender on each case's brief and compares its shortlist with the products the
 * brand's real email featured. A featured product the store no longer lists cannot be
 * recommended by anything, so those are counted apart.
 */
export async function benchRecommend(options: RecommendBenchOptions): Promise<void> {
  const featuredFile = path.join(CATALOGS_DIR, "featured.json");
  const featured = existsSync(featuredFile)
    ? (JSON.parse(readFileSync(featuredFile, "utf8")) as Record<string, Featured[]>)
    : {};
  const model = options.model ?? DEFAULT_RECOMMEND_MODEL;
  const rows: Record<string, unknown>[] = [];
  await pooled(listCases(options.cases), options.concurrency ?? 2, async (c) => {
    const catalog = loadCatalog(c.brand);
    if (!catalog) return;
    const text = readFileSync(c.briefFile, "utf8");
    const brief = options.brief === "rough" ? roughBrief(text) : text;
    const started = Date.now();
    const narrowed = narrowCatalog(brief, catalog);
    const narrowMs = Date.now() - started;
    const result = await recommendProducts({
      brief,
      catalog,
      label: `recommend:${options.brief}/${model}/${c.id}`,
      model,
    });
    const wallMs = Date.now() - started;
    const wanted = featured[c.id] ?? [];
    const listed = wanted.filter((f) => catalog.products.some((p) => isFeatured(p, f, false)));
    const picks = result.picks.map((p) => p.product);
    // A product the brief does not name can only be guessed at; the two are scored apart.
    const briefWords = new Set(nameWords(brief));
    const named = listed.filter((f) => nameWords(f.name).every((w) => briefWords.has(w)));
    const picked = (f: Featured) => picks.some((p) => isFeatured(p, f, false));
    const hero = result.picks.find((p) => p.hero)?.product;
    const heroes = listed.filter((f) => f.hero);
    rows.push({
      id: c.id,
      model,
      brief: options.brief,
      briefChars: brief.length,
      catalogue: catalog.products.length,
      wallMs,
      narrowMs,
      modelMs: result.agent.durationMs,
      outputTokens: result.agent.outputTokens,
      featured: wanted.length,
      listed: listed.length,
      inCandidates: listed.filter((f) => narrowed.some((n) => isFeatured(n.product, f, false)))
        .length,
      found: listed.filter(picked).length,
      named: named.length,
      foundNamed: named.filter(picked).length,
      foundExact: listed.filter((f) => picks.some((p) => isFeatured(p, f, true))).length,
      picks: picks.length,
      onTarget: picks.filter((p) => wanted.some((f) => isFeatured(p, f, false))).length,
      heroKnown: heroes.length > 0,
      heroRight: !!hero && heroes.some((f) => isFeatured(hero, f, false)),
      hero: hero?.title,
      picked: result.picks.map((p) => `${p.product.title} — ${p.reason}`),
      missing: listed.filter((f) => !picked(f)).map((f) => f.name),
      gone: wanted.filter((f) => !listed.includes(f)).map((f) => f.name),
    });
    console.log(`${c.id}: ${(wallMs / 1000).toFixed(1)}s, ${picks.length} picks`);
  });
  rows.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const file = path.join(outDir("recommend"), `${options.brief}-${model}.json`);
  writeFileSync(file, JSON.stringify(rows, null, 1));
  const sum = (field: string) => rows.reduce((total, row) => total + Number(row[field] ?? 0), 0);
  const walls = rows.map((r) => Number(r.wallMs)).sort((a, b) => a - b);
  const at = (q: number) =>
    ((walls[Math.min(walls.length - 1, Math.floor(q * walls.length))] ?? 0) / 1000).toFixed(1);
  const withHero = rows.filter((r) => r.heroKnown);
  console.log(
    [
      `\n${model}, ${options.brief} brief, ${rows.length} cases`,
      `latency: median ${at(0.5)}s, 90th percentile ${at(0.9)}s, slowest ${at(1)}s; under 10s in ${walls.filter((w) => w < 10_000).length} of ${walls.length}`,
      `featured products: ${sum("featured")} named in the briefs, ${sum("listed")} still listed in the store`,
      `of those listed: ${sum("inCandidates")} reached the model's list, ${sum("found")} were recommended (${sum("foundExact")} in the featured colour or flavour)`,
      `named in the brief: ${sum("named")}, of which ${sum("foundNamed")} were recommended; not named: ${sum("listed") - sum("named")}, of which ${sum("found") - sum("foundNamed")} were recommended`,
      `picks: ${sum("picks")} made, ${sum("onTarget")} were a featured product`,
      `hero: right in ${withHero.filter((r) => r.heroRight).length} of ${withHero.length} cases with a known, listed hero`,
      `written to ${file}`,
    ].join("\n"),
  );
}

// ---------------------------------------------------------------------------------------
// The fact check over the emails the engine has designed.

export interface FactsBenchOptions {
  /** Where the designed emails are; the main checkout's bench/runs when working in a worktree. */
  runsDir?: string;
  runs?: string[];
  cases?: string[];
  /** Also have a model read each email for product names the catalogue does not know. */
  names?: boolean;
  model?: string;
  concurrency?: number;
}

interface CheckedEmail {
  run: string;
  id: string;
  claims: FactClaim[];
}

export interface DesignedEmail {
  run: string;
  id: string;
  brand: string;
  html: string;
  brief: string;
}

/** Every designed email whose brand has a catalogue snapshot, in a stable order. */
export function designedEmails(
  options: Pick<FactsBenchOptions, "runsDir" | "runs" | "cases">,
): DesignedEmail[] {
  const runsDir = options.runsDir ?? process.env.BENCH_RUNS_DIR ?? RUNS_DIR;
  const runs = (options.runs ?? readdirSync(runsDir)).filter((run) =>
    existsSync(path.join(runsDir, run)),
  );
  const emails: DesignedEmail[] = [];
  for (const run of runs.sort()) {
    for (const entry of readdirSync(path.join(runsDir, run), { withFileTypes: true })) {
      const dir = path.join(runsDir, run, entry.name);
      const brand = entry.name.replace(/-\d+$/, "");
      const file = path.join(dir, "email.compiled.html");
      if (!entry.isDirectory() || !existsSync(file) || !existsSync(catalogFile(brand))) continue;
      if (options.cases && !options.cases.includes(entry.name) && !options.cases.includes(brand)) {
        continue;
      }
      const briefFile = path.join(dir, "brief.md");
      emails.push({
        run,
        id: entry.name,
        brand,
        html: readFileSync(file, "utf8"),
        brief: readFileSync(
          existsSync(briefFile)
            ? briefFile
            : path.join(BENCH_ROOT, "cases", entry.name, "brief.md"),
          "utf8",
        ),
      });
    }
  }
  return emails;
}

/** The same claim made twice in an email (on the picture and on the button) counts once. */
const distinct = (claims: FactClaim[]) => [
  ...new Map(claims.map((c) => [`${c.kind}|${fold(c.text)}|${c.status}`, c])).values(),
];

/**
 * Runs the fact check over every designed email whose brand has a catalogue snapshot, and
 * writes each email's claims beside the snapshots for reading by hand. The numbers it prints
 * are counts of what the checker said, not of what is true; the reading decides that.
 */
export async function benchFacts(options: FactsBenchOptions): Promise<void> {
  const emails = designedEmails(options);
  const out = outDir("facts");
  const catalogs = new Map<string, Catalog>();
  const checked: CheckedEmail[] = [];
  await pooled(emails, options.concurrency ?? 2, async (email) => {
    const catalog = catalogs.get(email.brand) ?? readCatalog(catalogFile(email.brand));
    catalogs.set(email.brand, catalog);
    const { html, brief } = email;
    let names: string[] | undefined;
    if (options.names) {
      // Read once and kept: the reading is a model call, and the email does not change.
      const namesFile = path.join(outDir("names"), `${email.run}__${email.id}.json`);
      if (existsSync(namesFile)) names = JSON.parse(readFileSync(namesFile, "utf8")) as string[];
      else {
        const read = await readProductNames({
          html,
          label: `fact-names:${email.run}/${email.id}`,
          model: options.model,
        });
        names = read.names;
        writeFileSync(namesFile, JSON.stringify(names, null, 1));
      }
    }
    const report = checkFacts({ html, catalog, brief, names });
    writeFileSync(
      path.join(out, `${email.run}__${email.id}.json`),
      JSON.stringify({ run: email.run, id: email.id, names, claims: report.claims }, null, 1),
    );
    checked.push({ run: email.run, id: email.id, claims: report.claims });
  });

  const all = checked.flatMap((email) => distinct(email.claims));
  const kinds = [...new Set(all.map((c) => c.kind))].sort();
  const count = (list: FactClaim[], status: string) =>
    list.filter((c) => c.status === status).length;
  console.log(
    `${checked.length} emails, ${all.length} distinct claims (${(all.length / Math.max(1, checked.length)).toFixed(1)} an email)`,
  );
  console.log("kind          claims  catalogue  brief  unverified");
  for (const kind of [...kinds, "all"]) {
    const list = kind === "all" ? all : all.filter((c) => c.kind === kind);
    console.log(
      `${kind.padEnd(13)} ${String(list.length).padStart(6)} ${String(count(list, "catalogue")).padStart(10)} ${String(count(list, "brief")).padStart(6)} ${String(count(list, "unverified")).padStart(11)}`,
    );
  }
  const flagged = checked.filter((email) => email.claims.some((c) => c.status === "unverified"));
  console.log(`${flagged.length} of ${checked.length} emails have at least one unverified claim`);
  console.log(`claims written to ${out}`);
}
