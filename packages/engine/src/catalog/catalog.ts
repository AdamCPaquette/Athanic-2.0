import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface CatalogVariant {
  id: string;
  /** What distinguishes this variant, such as "8.5" or "Navy / Large". */
  title: string;
  sku: string | null;
  /** In major units of `currency`: 84 is $84.00. */
  price: number;
  /** The struck-through "was" price, or null when the variant is not marked down. */
  compareAtPrice: number | null;
  currency: string;
  available: boolean;
}

export interface CatalogImage {
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
}

export interface CatalogProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  /** The product's page on the brand's public site. */
  url: string;
  vendor: string | null;
  type: string | null;
  tags: string[];
  /** Handles of the collections the product is in; titles are in `Catalog.collections`. */
  collections: string[];
  available: boolean;
  options: { name: string; values: string[] }[];
  variants: CatalogVariant[];
  images: CatalogImage[];
  createdAt: string | null;
}

/**
 * A store's catalogue as it stood at one moment. Facts in an email are checked against a
 * snapshot, never the live store, so the answer to "was this price right?" does not change
 * after the email is approved.
 */
export interface Catalog {
  version: 1;
  /** When the walk of the store finished, ISO 8601. */
  fetchedAt: string;
  store: {
    /** The address the user gave. */
    address: string;
    /** The brand's public site, where product links in an email point. */
    host: string;
    /** The host that answered the catalogue requests; differs from `host` on headless stores. */
    apiHost: string;
    name: string;
    currency: string;
    country: string | null;
  };
  route: "storefront-tokenless";
  /** False when the product cap stopped the walk before the end of the catalogue. */
  complete: boolean;
  /** Things a person should know before trusting the snapshot. */
  warnings: string[];
  collections: { handle: string; title: string }[];
  /** Best-selling first, as the store ranks them. */
  products: CatalogProduct[];
}

export function writeCatalog(file: string, catalog: Catalog): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(catalog));
}

export function readCatalog(file: string): Catalog {
  const catalog = JSON.parse(readFileSync(file, "utf8")) as Catalog;
  if (catalog.version !== 1 || !Array.isArray(catalog.products)) {
    throw new Error(`${file} is not a catalogue snapshot this version can read`);
  }
  return catalog;
}

/** The lowest and highest current price across a product's variants. */
export function priceRange(product: CatalogProduct): { min: number; max: number } | null {
  const prices = product.variants.map((v) => v.price);
  if (!prices.length) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

const SYMBOLS: Record<string, string> = { USD: "$", CAD: "$", AUD: "$", GBP: "£", EUR: "€" };

/** A price as an email would print it: no decimals unless there are cents. */
export function formatMoney(amount: number, currency: string): string {
  const symbol = SYMBOLS[currency];
  const digits = Number.isInteger(amount) ? amount.toLocaleString("en-US") : amount.toFixed(2);
  return symbol ? `${symbol}${digits}` : `${digits} ${currency}`;
}
