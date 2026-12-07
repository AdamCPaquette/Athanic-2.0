import type { Catalog, CatalogProduct } from "../../src/catalog/catalog.ts";

/** Larkfield Outfitters: an invented store, so no real brand's products sit in the tests. */

interface Listing {
  handle: string;
  title: string;
  type: string;
  price: number;
  was?: number;
  available?: boolean;
  collections?: string[];
  description?: string;
  createdAt?: string;
  options?: string[];
}

export function product(listing: Listing): CatalogProduct {
  return {
    id: `gid://shopify/Product/${listing.handle}`,
    handle: listing.handle,
    title: listing.title,
    description: listing.description ?? "",
    url: `https://www.larkfield.example/products/${listing.handle}`,
    vendor: "Larkfield",
    type: listing.type,
    tags: [],
    collections: listing.collections ?? [],
    available: listing.available ?? true,
    options: listing.options ? [{ name: "Size", values: listing.options }] : [],
    variants: [
      {
        id: `gid://shopify/ProductVariant/${listing.handle}`,
        title: "Default",
        sku: listing.handle.toUpperCase(),
        price: listing.price,
        compareAtPrice: listing.was ?? null,
        currency: "USD",
        available: listing.available ?? true,
      },
    ],
    images: [
      {
        url: `https://cdn.larkfield.example/${listing.handle}.jpg`,
        alt: listing.title,
        width: 1600,
        height: 1600,
      },
    ],
    createdAt: listing.createdAt ?? "2026-01-10T00:00:00Z",
  };
}

/** Best-selling first, as a snapshot is. */
export const LISTINGS: Listing[] = [
  { handle: "heron-trail-boot", title: "Heron Trail Boot", type: "Boots", price: 180 },
  { handle: "tarn-beanie", title: "Tarn Wool Beanie", type: "Hats", price: 38 },
  {
    handle: "mens-fen-parka-slate",
    title: "Men's Fen Parka - Slate",
    type: "Jackets",
    price: 240,
    was: 320,
    collections: ["winter-drop"],
    description: "A down parka for deep winter.",
    createdAt: "2026-11-01T00:00:00Z",
  },
  {
    handle: "womens-fen-parka-moss",
    title: "Women's Fen Parka - Moss",
    type: "Jackets",
    price: 320,
    collections: ["winter-drop"],
    createdAt: "2026-11-01T00:00:00Z",
  },
  {
    handle: "womens-fen-parka-slate",
    title: "Women's Fen Parka - Slate",
    type: "Jackets",
    price: 320,
  },
  {
    handle: "womens-fen-parka-ember",
    title: "Women's Fen Parka - Ember",
    type: "Jackets",
    price: 320,
  },
  {
    handle: "womens-fen-parka-snow",
    title: "Women's Fen Parka - Snow",
    type: "Jackets",
    price: 320,
  },
  { handle: "rook-rain-shell", title: "Rook Rain Shell", type: "Jackets", price: 150 },
  {
    handle: "wren-mitten",
    title: "Wren Mitten",
    type: "Gloves",
    price: 45,
    available: false,
    collections: ["winter-drop"],
  },
  { handle: "fabric-swatch", title: "Parka Fabric Swatch", type: "Samples", price: 0 },
  {
    handle: "kestrel-daypack",
    title: "Kestrel Daypack",
    type: "Bags",
    price: 95,
    createdAt: "2026-11-20T00:00:00Z",
  },
];

export function larkfield(listings: Listing[] = LISTINGS): Catalog {
  return {
    version: 1,
    fetchedAt: "2026-12-01T09:00:00.000Z",
    store: {
      address: "larkfield.example",
      host: "www.larkfield.example",
      apiHost: "www.larkfield.example",
      name: "Larkfield Outfitters",
      currency: "USD",
      country: "US",
    },
    route: "storefront-tokenless",
    complete: true,
    warnings: [],
    collections: [
      { handle: "winter-drop", title: "The Winter Drop" },
      { handle: "boots", title: "Boots" },
    ],
    products: listings.map(product),
  };
}
