import { assertPublicUrl } from "../intake/public-url.ts";
import type { Catalog, CatalogProduct } from "./catalog.ts";

/** The address answers, but nothing about it is a Shopify store. */
export class NotAShopifyStore extends Error {}

/** The store, or the bot protection in front of it, turned us away. Trying later may work. */
export class StoreRefused extends Error {}

/**
 * Shopify retires a Storefront API version about a year after release and answers requests
 * for a retired one with the oldest it still serves, so this lags safely but should be moved
 * forward once a year.
 */
const API_VERSION = "2026-10";

/**
 * Says what we are without naming anyone. A production deployment should set its own, with
 * an address a store owner can write to.
 */
const USER_AGENT =
  process.env.ATHANIC_CATALOG_USER_AGENT ??
  "catalog-reader/0.1 (email design tool; product catalogue sync)";

/**
 * Enough for every benchmark store (the largest lists 7,930 products) with room to spare,
 * and at 250 products a request it is at most 40 polite requests. The fact check needs the
 * whole catalogue, so the cap is a guard against a runaway walk, not a sample size; a
 * snapshot that hit it says so in `complete`.
 */
export const DEFAULT_MAX_PRODUCTS = 10_000;

/** Measured at a query cost of about 570 against Shopify's limit of 1,000. */
const PAGE_SIZE = 250;
const MIN_PAGE_SIZE = 25;
const VARIANTS_PER_PAGE = 100;
/**
 * A configurable product (a sofa in every fabric and size) can have hundreds of variants at
 * different prices, and a price can only be verified if its variant was read.
 */
const MAX_VARIANTS_PER_PRODUCT = 1000;
const MAX_REDIRECTS = 5;

const SHOP_QUERY = `{
  shop { name primaryDomain { host } paymentSettings { currencyCode } }
  localization { country { isoCode } }
}`;

const COLLECTIONS_QUERY = `query Collections($after: String) {
  collections(first: 250, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { handle title }
  }
}`;

const VARIANT_FIELDS = `pageInfo { hasNextPage endCursor }
  nodes {
    id title sku availableForSale
    price { amount currencyCode }
    compareAtPrice { amount currencyCode }
  }`;

/** Best-selling first, so the order of the snapshot is itself a fact the recommender can use. */
const productsQuery = (withTags: boolean) => `query Products($first: Int!, $after: String) {
  products(first: $first, after: $after, sortKey: BEST_SELLING) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title vendor productType onlineStoreUrl availableForSale createdAt
      description(truncateAt: 800)
      ${withTags ? "tags" : ""}
      options { name values }
      collections(first: 10) { nodes { handle } }
      images(first: 10) { nodes { url altText width height } }
      variants(first: ${VARIANTS_PER_PAGE}) { ${VARIANT_FIELDS} }
    }
  }
}`;

const MORE_VARIANTS_QUERY = `query MoreVariants($id: ID!, $after: String) {
  product(id: $id) { variants(first: 250, after: $after) { ${VARIANT_FIELDS} } }
}`;

type Fetch = typeof fetch;
type Resolve = (hostname: string) => Promise<string[]>;

export interface CatalogRequest {
  /** The brand's site as a person would type it: "brand.com" or a full address. */
  address: string;
  maxProducts?: number;
  /** Milliseconds to wait between requests to the same store. */
  pauseMs?: number;
  fetch?: Fetch;
  /** DNS lookup for the public-address guard; tests supply a table. */
  resolve?: Resolve;
  now?: () => Date;
}

interface Http {
  fetch: Fetch;
  resolve?: Resolve;
  pauseMs: number;
}

interface Answer {
  status: number;
  /** The host that finally answered, after redirects. */
  host: string;
  text: string;
  json: Record<string, unknown> | null;
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * One request, with every address on the way checked by the public-address guard. Redirects
 * are followed by hand so each hop is checked too, and so a POST stays a POST: a store on
 * "brand.com" commonly redirects to "www.brand.com", and fetch would turn that into a GET.
 */
async function request(http: Http, url: string, body?: unknown): Promise<Answer> {
  let target = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const checked = await assertPublicUrl(target, http.resolve);
    const response = await http.fetch(checked, {
      method: body === undefined ? "GET" : "POST",
      redirect: "manual",
      headers: {
        "user-agent": USER_AGENT,
        accept: body === undefined ? "text/html,*/*" : "application/json",
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      target = new URL(location, checked).toString();
      // A password-protected store sends every visitor to its password page.
      if (new URL(target).pathname.replace(/\/$/, "") === "/password") {
        throw new StoreRefused(`${checked.host} is behind a storefront password.`);
      }
      continue;
    }
    const text = await response.text();
    let json: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(text);
      if (typeof parsed === "object" && parsed !== null) json = parsed as Record<string, unknown>;
    } catch {
      // Not JSON: a web page, or a bot check.
    }
    return { status: response.status, host: checked.host, text, json };
  }
  throw new StoreRefused(`${new URL(url).host} redirected more than ${MAX_REDIRECTS} times.`);
}

const endpoint = (host: string) => `https://${host}/api/${API_VERSION}/graphql.json`;

/** Statuses a firewall, a rate limiter or Shopify's own abuse protection answers with. */
const TURNED_AWAY = [401, 403, 429, 430, 503];

interface GraphqlError {
  message?: string;
  path?: unknown[];
  extensions?: { code?: string };
}

const errorsOf = (answer: Answer): GraphqlError[] =>
  Array.isArray(answer.json?.errors) ? (answer.json.errors as GraphqlError[]) : [];

/**
 * A catalogue query, retried when the store asks us to slow down. Anything else that is not
 * a clean answer is the store refusing: by now we know it is a Shopify store.
 */
async function query(
  http: Http,
  host: string,
  body: { query: string; variables?: Record<string, unknown> },
): Promise<{ data: Record<string, unknown>; errors: GraphqlError[] }> {
  for (let attempt = 0; ; attempt++) {
    const answer = await request(http, endpoint(host), body);
    const errors = errorsOf(answer);
    const throttled =
      answer.status === 429 ||
      answer.status === 430 ||
      errors.some((e) => e.extensions?.code === "THROTTLED");
    if (throttled && attempt < 3) {
      await pause(Math.max(http.pauseMs, 1) * 8 * 2 ** attempt);
      continue;
    }
    const data = answer.json?.data;
    if (answer.status === 200 && typeof data === "object" && data !== null) {
      return { data: data as Record<string, unknown>, errors };
    }
    const reason = errors[0]?.message || `HTTP ${answer.status}`;
    throw new StoreRefused(`${host} refused a catalogue request: ${reason}`);
  }
}

interface FoundStore {
  /** The brand's public site. */
  host: string;
  /** Where the catalogue is served from. */
  apiHost: string;
  name: string;
  currency: string;
  country: string | null;
}

type Probe = { kind: "shop"; store: FoundStore } | { kind: "refused" | "blocked" | "absent" };

/** Asks one host whether it is a Shopify store that will answer us without a token. */
async function probe(http: Http, host: string): Promise<Probe> {
  const answer = await request(http, endpoint(host), { query: SHOP_QUERY });
  const data = answer.json?.data as
    | {
        shop?: { name?: string; paymentSettings?: { currencyCode?: string } };
        localization?: { country?: { isoCode?: string } };
      }
    | undefined;
  if (answer.status === 200 && data?.shop?.name) {
    return {
      kind: "shop",
      store: {
        host: answer.host,
        apiHost: answer.host,
        name: data.shop.name,
        currency: data.shop.paymentSettings?.currencyCode ?? "USD",
        country: data.localization?.country?.isoCode ?? null,
      },
    };
  }
  // Shopify answers in JSON even when it says no; a firewall answers with a web page.
  if (answer.json && errorsOf(answer).length) return { kind: "refused" };
  if (TURNED_AWAY.includes(answer.status)) return { kind: "blocked" };
  return { kind: "absent" };
}

/** Reduces whatever a person typed to the site's host name. */
export function storeHost(address: string): string {
  const trimmed = address.trim();
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`).host;
  } catch {
    throw new NotAShopifyStore(`Not a web address: ${address}`);
  }
}

/**
 * Finds where a brand's catalogue is served. Most stores answer on their public domain. A
 * headless store (its own front end on another host, Shopify behind it) does not, but its
 * pages name the `myshopify.com` domain that does, so the home page is read to find it.
 *
 * The two ways of failing are kept apart because they need different things from the user:
 * a site that is not on Shopify needs another source of products; a store that refused us
 * needs a retry later or a connection the merchant grants.
 */
export async function findStore(
  address: string,
  http: Http = { fetch, pauseMs: 300 },
): Promise<FoundStore> {
  const host = storeHost(address);
  const direct = await probe(http, host);
  if (direct.kind === "shop") return direct.store;
  if (direct.kind === "refused") {
    throw new StoreRefused(`${host} is a Shopify store but does not allow tokenless reads.`);
  }

  const home = await request(http, `https://${host}/`);
  if (TURNED_AWAY.includes(home.status)) {
    throw new StoreRefused(
      `${home.host} turned the request away (HTTP ${home.status}) before it could be identified as a Shopify store.`,
    );
  }
  const named = new Map<string, number>();
  for (const [domain] of home.text.matchAll(/\b[a-z0-9][a-z0-9-]*\.myshopify\.com\b/gi)) {
    named.set(domain.toLowerCase(), (named.get(domain.toLowerCase()) ?? 0) + 1);
  }
  const candidates = [...named].sort((a, b) => b[1] - a[1]).map(([domain]) => domain);
  for (const candidate of candidates.slice(0, 3)) {
    const behind = await probe(http, candidate);
    if (behind.kind === "shop") return { ...behind.store, host: home.host };
  }
  if (candidates.length || /cdn\.shopify\.com|Shopify\.shop\b/.test(home.text)) {
    throw new StoreRefused(
      `${home.host} looks like a Shopify store but its catalogue did not answer a tokenless request.`,
    );
  }
  throw new NotAShopifyStore(`${home.host} is not a Shopify store.`);
}

interface RawMoney {
  amount: string;
  currencyCode: string;
}

/** A product as the Storefront API returns it for `productsQuery`. */
export interface RawProduct {
  id: string;
  handle: string;
  title: string;
  description?: string | null;
  vendor?: string | null;
  productType?: string | null;
  onlineStoreUrl?: string | null;
  availableForSale: boolean;
  createdAt?: string | null;
  tags?: string[] | null;
  options?: { name: string; values: string[] }[] | null;
  collections?: { nodes: { handle: string }[] } | null;
  images?: {
    nodes: { url: string; altText: string | null; width: number | null; height: number | null }[];
  } | null;
  variants?: RawVariants | null;
}

interface RawVariants {
  pageInfo?: { hasNextPage: boolean; endCursor?: string | null };
  nodes: {
    id: string;
    title: string;
    sku: string | null;
    availableForSale: boolean;
    price: RawMoney;
    compareAtPrice: RawMoney | null;
  }[];
}

/**
 * The product's page on the public site. Shopify's own answer is used when it points there;
 * a headless store's points at its checkout domain, so the conventional path on the public
 * host is used instead.
 */
function productUrl(raw: RawProduct, host: string): string {
  if (raw.onlineStoreUrl) {
    try {
      if (new URL(raw.onlineStoreUrl).host === host) return raw.onlineStoreUrl;
    } catch {
      // Fall through to the conventional address.
    }
  }
  return `https://${host}/products/${raw.handle}`;
}

export function normaliseProduct(raw: RawProduct, host: string): CatalogProduct {
  return {
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    description: raw.description ?? "",
    url: productUrl(raw, host),
    vendor: raw.vendor || null,
    type: raw.productType || null,
    tags: raw.tags ?? [],
    collections: (raw.collections?.nodes ?? []).map((c) => c.handle),
    available: raw.availableForSale,
    options: raw.options ?? [],
    variants: (raw.variants?.nodes ?? []).map((v) => {
      const price = Number(v.price.amount);
      const was = v.compareAtPrice ? Number(v.compareAtPrice.amount) : null;
      return {
        id: v.id,
        title: v.title,
        sku: v.sku || null,
        price,
        // Stores often leave a compare-at price equal to the price; that is not a markdown.
        compareAtPrice: was !== null && was > price ? was : null,
        currency: v.price.currencyCode,
        available: v.availableForSale,
      };
    }),
    images: (raw.images?.nodes ?? []).map((i) => ({
      url: i.url,
      alt: i.altText,
      width: i.width,
      height: i.height,
    })),
    createdAt: raw.createdAt ?? null,
  };
}

interface Page<T> {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: T[];
}

const deniedTags = (errors: GraphqlError[]) =>
  errors.some((e) => e.extensions?.code === "ACCESS_DENIED" && e.path?.at(-1) === "tags");

const tooCostly = (error: unknown) =>
  error instanceof StoreRefused && /cost|complex/i.test(error.message);

/** Appends the variants the product page left out. False if the per-product cap cut it short. */
async function readRemainingVariants(
  http: Http,
  store: FoundStore,
  raw: RawProduct,
): Promise<boolean> {
  const variants = raw.variants;
  if (!variants) return true;
  let after = variants.pageInfo?.endCursor ?? null;
  while (after && variants.nodes.length < MAX_VARIANTS_PER_PRODUCT) {
    await pause(http.pauseMs);
    const result = await query(http, store.apiHost, {
      query: MORE_VARIANTS_QUERY,
      variables: { id: raw.id, after },
    });
    const more = (result.data.product as { variants?: RawVariants } | null)?.variants;
    if (!more) return false;
    variants.nodes.push(...more.nodes);
    after = more.pageInfo?.hasNextPage ? (more.pageInfo.endCursor ?? null) : null;
  }
  return after === null;
}

/**
 * Reads a store's whole public catalogue through Shopify's Storefront API without a token:
 * what any visitor to the shop can see, asked for one page at a time, one request at a time.
 * Nothing is installed on the store and nothing private is read. Stock counts, unpublished
 * products and metafields are not available this way.
 */
export async function fetchCatalog(req: CatalogRequest): Promise<Catalog> {
  const http: Http = {
    fetch: req.fetch ?? fetch,
    resolve: req.resolve,
    pauseMs: req.pauseMs ?? 300,
  };
  const maxProducts = req.maxProducts ?? DEFAULT_MAX_PRODUCTS;
  const store = await findStore(req.address, http);
  const warnings: string[] = [];
  if (store.apiHost !== store.host) {
    warnings.push(
      `${store.host} is a headless store served from ${store.apiHost}. Headless stores often publish their catalogue only to their own front end, so this snapshot may be a fraction of what the site sells, and product links are the conventional /products/<handle> on ${store.host}.`,
    );
  }

  const products = new Map<string, CatalogProduct>();
  let withTags = true;
  let pageSize = PAGE_SIZE;
  let after: string | null = null;
  let complete = true;
  let cutVariantLists = 0;
  for (;;) {
    await pause(http.pauseMs);
    const first = Math.min(pageSize, maxProducts - products.size);
    let result: Awaited<ReturnType<typeof query>>;
    try {
      result = await query(http, store.apiHost, {
        query: productsQuery(withTags),
        variables: { first, after },
      });
    } catch (error) {
      if (!tooCostly(error) || pageSize <= MIN_PAGE_SIZE) throw error;
      pageSize = Math.max(MIN_PAGE_SIZE, Math.floor(pageSize / 2));
      continue;
    }
    // Shopify's documentation says tags need a token; the stores tried returned them
    // without one. A store that does refuse them still gives everything else.
    if (withTags && deniedTags(result.errors)) {
      withTags = false;
      warnings.push("The store does not expose product tags without a token.");
      continue;
    }
    const page = result.data.products as Page<RawProduct> | undefined;
    if (!page) {
      const reason = result.errors[0]?.message ?? "no products in the answer";
      throw new StoreRefused(`${store.apiHost} refused a catalogue request: ${reason}`);
    }
    for (const raw of page.nodes) {
      if (raw.variants?.pageInfo?.hasNextPage && !(await readRemainingVariants(http, store, raw))) {
        cutVariantLists += 1;
      }
      products.set(raw.id, normaliseProduct(raw, store.host));
    }
    if (!page.pageInfo.hasNextPage) break;
    if (products.size >= maxProducts) {
      complete = false;
      break;
    }
    after = page.pageInfo.endCursor;
  }
  if (!complete) {
    warnings.push(
      `The store lists more than ${maxProducts} products; only the ${maxProducts} best-selling were read.`,
    );
  }
  if (cutVariantLists) {
    warnings.push(
      `${cutVariantLists} products have more than ${MAX_VARIANTS_PER_PRODUCT} variants; only the first ${MAX_VARIANTS_PER_PRODUCT} of each were read.`,
    );
  }

  const collections: { handle: string; title: string }[] = [];
  for (let cursor: string | null = null; ; ) {
    await pause(http.pauseMs);
    const result = await query(http, store.apiHost, {
      query: COLLECTIONS_QUERY,
      variables: { after: cursor },
    });
    const page = result.data.collections as Page<{ handle: string; title: string }> | undefined;
    if (!page) break;
    collections.push(...page.nodes);
    if (!page.pageInfo.hasNextPage || collections.length >= 5000) break;
    cursor = page.pageInfo.endCursor;
  }

  return {
    version: 1,
    fetchedAt: (req.now?.() ?? new Date()).toISOString(),
    store: {
      address: req.address,
      host: store.host,
      apiHost: store.apiHost,
      name: store.name,
      currency: store.currency,
      country: store.country,
    },
    route: "storefront-tokenless",
    complete,
    warnings,
    collections,
    products: [...products.values()],
  };
}
