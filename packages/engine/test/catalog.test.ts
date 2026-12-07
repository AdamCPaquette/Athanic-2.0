import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatMoney, readCatalog, writeCatalog } from "../src/catalog/catalog.ts";
import {
  fetchCatalog,
  NotAShopifyStore,
  type RawProduct,
  StoreRefused,
  storeHost,
} from "../src/catalog/shopify.ts";
import { BlockedUrlError } from "../src/intake/public-url.ts";
import { larkfield } from "./fixtures/larkfield.ts";

/** Every host in these tests is public unless a test says otherwise. */
const resolve = async (hostname: string) =>
  hostname === "inside.example" ? ["10.0.0.5"] : ["93.184.216.34"];

const raw = (handle: string, over: Partial<RawProduct> = {}): RawProduct => ({
  id: `gid://shopify/Product/${handle}`,
  handle,
  title: handle,
  description: "",
  vendor: "Larkfield",
  productType: "Jackets",
  onlineStoreUrl: `https://www.larkfield.example/products/${handle}`,
  availableForSale: true,
  createdAt: "2026-11-01T00:00:00Z",
  tags: ["winter"],
  options: [],
  collections: { nodes: [{ handle: "winter-drop" }] },
  images: {
    nodes: [
      {
        url: `https://cdn.larkfield.example/${handle}.jpg`,
        altText: null,
        width: 800,
        height: 600,
      },
    ],
  },
  variants: {
    pageInfo: { hasNextPage: false, endCursor: null },
    nodes: [
      {
        id: `gid://shopify/ProductVariant/${handle}`,
        title: "M",
        sku: "",
        availableForSale: true,
        price: { amount: "240.0", currencyCode: "USD" },
        compareAtPrice: { amount: "320.0", currencyCode: "USD" },
      },
    ],
  },
  ...over,
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const page = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html" } });

const SHOP = {
  data: {
    shop: { name: "Larkfield Outfitters", paymentSettings: { currencyCode: "USD" } },
    localization: { country: { isoCode: "US" } },
  },
};

interface Call {
  url: string;
  method: string;
  query: string;
  variables: Record<string, unknown>;
  userAgent: string;
}

/** A store that answers from a table: one function per kind of request. */
function store(answers: {
  shop?: (call: Call) => Response;
  products?: (call: Call) => Response;
  variants?: (call: Call) => Response;
  home?: (call: Call) => Response;
}) {
  const calls: Call[] = [];
  const fake = (async (input: string | URL | Request, init?: RequestInit) => {
    const body = init?.body ? (JSON.parse(String(init.body)) as Partial<Call>) : {};
    const call: Call = {
      url: String(input),
      method: init?.method ?? "GET",
      query: body.query ?? "",
      variables: body.variables ?? {},
      userAgent: ((init?.headers ?? {}) as Record<string, string>)["user-agent"] ?? "",
    };
    calls.push(call);
    if (call.method === "GET")
      return (answers.home ?? (() => page("<html>Larkfield</html>")))(call);
    if (call.query.includes("MoreVariants")) return (answers.variants ?? (() => json({})))(call);
    if (call.query.includes("query Products")) {
      return (answers.products ?? (() => json({ data: { products: onePage([]) } })))(call);
    }
    if (call.query.includes("query Collections")) {
      return json({
        data: { collections: onePage([{ handle: "winter-drop", title: "The Winter Drop" }]) },
      });
    }
    return (answers.shop ?? (() => json(SHOP)))(call);
  }) as typeof fetch;
  return { fake, calls };
}

const onePage = <T>(nodes: T[], next: string | null = null) => ({
  pageInfo: { hasNextPage: next !== null, endCursor: next },
  nodes,
});

const read = (fake: typeof fetch, address = "www.larkfield.example", maxProducts?: number) =>
  fetchCatalog({
    address,
    fetch: fake,
    resolve,
    pauseMs: 0,
    maxProducts,
    now: () => new Date("2026-12-01T09:00:00Z"),
  });

describe("reading a store's catalogue", () => {
  it("walks every page and keeps the store's order", async () => {
    const { fake, calls } = store({
      products: (call) =>
        json({
          data: {
            products: call.variables.after
              ? onePage([raw("tarn-beanie")])
              : onePage([raw("fen-parka"), raw("heron-boot")], "cursor-1"),
          },
        }),
    });
    const catalog = await read(fake);
    expect(catalog.products.map((p) => p.handle)).toEqual([
      "fen-parka",
      "heron-boot",
      "tarn-beanie",
    ]);
    expect(catalog.complete).toBe(true);
    expect(catalog.fetchedAt).toBe("2026-12-01T09:00:00.000Z");
    expect(catalog.store).toMatchObject({
      name: "Larkfield Outfitters",
      currency: "USD",
      country: "US",
    });
    expect(catalog.collections).toEqual([{ handle: "winter-drop", title: "The Winter Drop" }]);
    expect(calls.every((c) => c.url.startsWith("https://www.larkfield.example/"))).toBe(true);
    expect(calls.every((c) => /catalog-reader/.test(c.userAgent))).toBe(true);
  });

  it("turns the store's answer into plain facts", async () => {
    const { fake } = store({
      products: () =>
        json({
          data: {
            products: onePage([
              raw("fen-parka"),
              raw("heron-boot", {
                onlineStoreUrl: null,
                variants: {
                  nodes: [
                    {
                      id: "v1",
                      title: "9",
                      sku: "HB-9",
                      availableForSale: false,
                      price: { amount: "180.0", currencyCode: "USD" },
                      // The same as the price: left over in the admin, not a markdown.
                      compareAtPrice: { amount: "180.0", currencyCode: "USD" },
                    },
                  ],
                },
              }),
            ]),
          },
        }),
    });
    const [parka, boot] = (await read(fake)).products;
    expect(parka?.variants[0]).toMatchObject({
      price: 240,
      compareAtPrice: 320,
      currency: "USD",
      sku: null,
    });
    expect(parka?.images[0]).toMatchObject({ width: 800, height: 600, alt: null });
    expect(parka?.collections).toEqual(["winter-drop"]);
    expect(boot?.variants[0]).toMatchObject({ price: 180, compareAtPrice: null, available: false });
    expect(boot?.url).toBe("https://www.larkfield.example/products/heron-boot");
  });

  it("reads the rest of a long list of variants", async () => {
    const variant = (n: number) => ({
      id: `v${n}`,
      title: `Fabric ${n}`,
      sku: null,
      availableForSale: true,
      price: { amount: String(1000 + n), currencyCode: "USD" },
      compareAtPrice: null,
    });
    const { fake } = store({
      products: () =>
        json({
          data: {
            products: onePage([
              raw("sofa", {
                variants: {
                  pageInfo: { hasNextPage: true, endCursor: "v-1" },
                  nodes: [variant(1)],
                },
              }),
            ]),
          },
        }),
      variants: () => json({ data: { product: { variants: onePage([variant(2), variant(3)]) } } }),
    });
    const catalog = await read(fake);
    expect(catalog.products[0]?.variants.map((v) => v.price)).toEqual([1001, 1002, 1003]);
    expect(catalog.warnings).toEqual([]);
  });

  it("stops at the cap and says the snapshot is partial", async () => {
    const { fake } = store({
      products: () => json({ data: { products: onePage([raw("a"), raw("b")], "more") } }),
    });
    const catalog = await read(fake, "www.larkfield.example", 2);
    expect(catalog.products).toHaveLength(2);
    expect(catalog.complete).toBe(false);
    expect(catalog.warnings.join(" ")).toMatch(/more than 2 products/);
  });

  it("goes without tags when the store keeps them behind a token", async () => {
    const { fake, calls } = store({
      products: (call) =>
        /\btags\b/.test(call.query)
          ? json({
              data: { products: onePage([raw("fen-parka", { tags: null })]) },
              errors: [
                { extensions: { code: "ACCESS_DENIED" }, path: ["products", "nodes", 0, "tags"] },
              ],
            })
          : json({ data: { products: onePage([raw("fen-parka", { tags: undefined })]) } }),
    });
    const catalog = await read(fake);
    expect(catalog.products[0]?.tags).toEqual([]);
    expect(catalog.warnings.join(" ")).toMatch(/tags/);
    expect(calls.filter((c) => c.query.includes("query Products"))).toHaveLength(2);
  });

  it("asks for smaller pages when the store says a query costs too much", async () => {
    const sizes: unknown[] = [];
    const { fake } = store({
      products: (call) => {
        sizes.push(call.variables.first);
        return call.variables.first === 250
          ? json({
              errors: [{ message: "Query has a cost of 1200, which exceeds the max cost of 1000" }],
            })
          : json({ data: { products: onePage([raw("fen-parka")]) } });
      },
    });
    expect((await read(fake)).products).toHaveLength(1);
    expect(sizes).toEqual([250, 125]);
  });

  it("waits and asks again when the store says to slow down", async () => {
    let asked = 0;
    const { fake } = store({
      products: () =>
        asked++ === 0 ? page("slow down", 429) : json({ data: { products: onePage([raw("a")]) } }),
    });
    expect((await read(fake)).products).toHaveLength(1);
    expect(asked).toBe(2);
  });
});

describe("finding where a store's catalogue is served", () => {
  it("follows a redirect to the www host and keeps asking by POST", async () => {
    const { fake, calls } = store({
      shop: (call) =>
        call.url.startsWith("https://larkfield.example/")
          ? new Response(null, {
              status: 301,
              headers: { location: call.url.replace("//", "//www.") },
            })
          : json(SHOP),
    });
    const catalog = await read(fake, "larkfield.example");
    expect(catalog.store.host).toBe("www.larkfield.example");
    expect(calls[1]).toMatchObject({
      method: "POST",
      url: "https://www.larkfield.example/api/2026-10/graphql.json",
    });
  });

  it("finds a headless store's Shopify domain on its home page", async () => {
    const { fake } = store({
      shop: (call) => (call.url.includes("myshopify.com") ? json(SHOP) : page("Not found", 404)),
      home: () => page('<script>{"shopifyStoreDomain":"larkfield-us.myshopify.com"}</script>'),
      products: () =>
        json({
          data: {
            products: onePage([
              raw("fen-parka", {
                onlineStoreUrl: "https://checkout.larkfield.example/products/fen-parka",
              }),
            ]),
          },
        }),
    });
    const catalog = await read(fake, "https://larkfield.example/collections/winter");
    expect(catalog.store).toMatchObject({
      host: "larkfield.example",
      apiHost: "larkfield-us.myshopify.com",
    });
    expect(catalog.products[0]?.url).toBe("https://larkfield.example/products/fen-parka");
    expect(catalog.warnings.join(" ")).toMatch(/headless/);
  });

  it("says a site is not a Shopify store when nothing about it is", async () => {
    const { fake } = store({
      shop: () => page("Not found", 404),
      home: () => page("<html>A shop</html>"),
    });
    await expect(read(fake)).rejects.toThrow(NotAShopifyStore);
  });

  it("says the store refused when bot protection answers instead", async () => {
    const { fake } = store({
      shop: () => page("Just a moment...", 403),
      home: () => page("Just a moment...", 403),
    });
    await expect(read(fake)).rejects.toThrow(StoreRefused);
    await expect(read(fake)).rejects.not.toThrow(NotAShopifyStore);
  });

  it("says the store refused when Shopify itself answers no", async () => {
    const { fake } = store({ shop: () => json({ errors: [{ message: "Unauthorized" }] }, 401) });
    await expect(read(fake)).rejects.toThrow(/does not allow tokenless reads/);
  });

  it("says the store refused when it looks like Shopify but will not answer", async () => {
    const { fake } = store({
      shop: () => page("Not found", 404),
      home: () => page('<img src="https://cdn.shopify.com/s/files/1/logo.png">'),
    });
    await expect(read(fake)).rejects.toThrow(StoreRefused);
  });

  it("says a password-protected store refused", async () => {
    const { fake } = store({
      shop: () => new Response(null, { status: 302, headers: { location: "/password" } }),
    });
    await expect(read(fake)).rejects.toThrow(/storefront password/);
  });

  it("never asks an address that is not public", async () => {
    const { fake, calls } = store({});
    await expect(read(fake, "inside.example")).rejects.toThrow(BlockedUrlError);
    await expect(read(fake, "http://127.0.0.1")).rejects.toThrow(BlockedUrlError);
    expect(calls).toHaveLength(0);
  });

  it("does not follow a redirect to an address that is not public", async () => {
    const { fake, calls } = store({
      shop: () =>
        new Response(null, { status: 302, headers: { location: "https://inside.example/api" } }),
    });
    await expect(read(fake)).rejects.toThrow(BlockedUrlError);
    expect(calls).toHaveLength(1);
  });

  it.each([
    ["larkfield.example", "larkfield.example"],
    [" https://www.larkfield.example/products/fen-parka?x=1 ", "www.larkfield.example"],
    ["HTTP://Larkfield.Example", "larkfield.example"],
  ])("reads the host out of %s", (address, host) => {
    expect(storeHost(address)).toBe(host);
  });
});

describe("a catalogue snapshot on disk", () => {
  it("is read back as it was written", () => {
    const file = path.join(
      mkdtempSync(path.join(tmpdir(), "catalog-")),
      "nested",
      "larkfield.json",
    );
    writeCatalog(file, larkfield());
    expect(readCatalog(file)).toEqual(larkfield());
  });

  it("is refused when it is not a snapshot this version wrote", () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "catalog-")), "old.json");
    writeFileSync(file, JSON.stringify({ version: 0, products: [] }));
    expect(() => readCatalog(file)).toThrow(/not a catalogue snapshot/);
  });

  it("prints prices the way an email does", () => {
    expect(formatMoney(1240, "USD")).toBe("$1,240");
    expect(formatMoney(4.5, "GBP")).toBe("£4.50");
    expect(formatMoney(30, "SEK")).toBe("30 SEK");
  });
});
