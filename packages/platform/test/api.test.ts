import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  type Api,
  type Auth,
  createApi,
  createAuth,
  type Db,
  LocalDiskStore,
  schema,
} from "../src/index.ts";
import {
  openTestDatabase,
  signUpWithOrganization,
  type TestDatabase,
  type TestMember,
  TINY_PNG,
} from "../src/testing.ts";
import { tempDir } from "./temp.ts";

const BASE = "http://localhost:3000";

let database: TestDatabase;
let db: Db;
let auth: Auth;
let api: Api;
let ada: TestMember;
const logged: string[] = [];

function request(who: TestMember | null, init: RequestInit & { json?: unknown } = {}): Request {
  const headers = new Headers(init.headers);
  headers.set("origin", BASE);
  if (who) headers.set("cookie", who.cookie);
  const body = init.json === undefined ? init.body : JSON.stringify(init.json);
  return new Request(`${BASE}/api/x`, { ...init, headers, body });
}

const upload = (file: File, kind: string) => {
  const form = new FormData();
  form.set("file", file);
  form.set("kind", kind);
  return form;
};

beforeAll(async () => {
  database = await openTestDatabase();
  db = database.db;
  auth = createAuth({ db, secret: "test-only-secret-test-only-secret-0000", baseUrl: BASE });
  api = createApi({
    db,
    auth,
    store: new LocalDiskStore(tempDir()),
    allowedOrigins: [BASE],
    log: (message) => logged.push(message),
  });
  ada = await signUpWithOrganization(auth, BASE, "Ada");
});

afterAll(() => database.close());

describe("the API's refusals", () => {
  it("answers bad input with a 400 that says what is wrong", async () => {
    const cases: [unknown, string][] = [
      [{ websiteUrl: "https://x.example" }, "name"],
      [{ name: "   " }, "needs a name"],
      [{ name: "B", websiteUrl: "ftp://x.example" }, "http or https"],
      [{ name: 7 }, "name"],
    ];
    for (const [json, said] of cases) {
      const response = await api.createBrand(request(ada, { method: "POST", json }), {});
      expect(response.status, JSON.stringify(json)).toBe(400);
      expect(((await response.json()) as { error: string }).error).toContain(said);
    }
    const notJson = await api.createBrand(request(ada, { method: "POST", body: "{nope" }), {});
    expect(notJson.status).toBe(400);
  });

  it("answers a malformed or unknown id with a 404, not an error", async () => {
    for (const brandId of ["not-a-uuid", "'; drop table brands; --", crypto.randomUUID()]) {
      expect((await api.getBrand(request(ada), { brandId })).status, brandId).toBe(404);
    }
    expect(logged).toEqual([]);
  });

  it("accepts images only, by their bytes, and only of a known kind", async () => {
    const created = await api.createBrand(
      request(ada, { method: "POST", json: { name: "B" } }),
      {},
    );
    const { brand } = (await created.json()) as { brand: { id: string } };
    const params = { brandId: brand.id };
    const send = (form: FormData) =>
      api.uploadAsset(request(ada, { method: "POST", body: form }), params);

    const html = new File(["<html><script>alert(1)</script></html>"], "logo.png", {
      type: "image/png",
    });
    expect((await send(upload(html, "logo"))).status).toBe(400);
    const png = new File([new Uint8Array(TINY_PNG)], "logo.png");
    expect((await send(upload(png, "generated"))).status).toBe(400);
    expect((await send(new FormData())).status).toBe(400);

    const good = await send(upload(png, "logo"));
    expect(good.status).toBe(201);
    const { asset } = (await good.json()) as { asset: { id: string; url: string } };
    expect(asset.url).toBe(`/api/assets/${asset.id}`);

    const served = await api.getAssetContent(request(ada), { assetId: asset.id });
    expect(served.headers.get("content-type")).toBe("image/png");
    expect(served.headers.get("x-content-type-options")).toBe("nosniff");
    expect(served.headers.get("content-security-policy")).toContain("sandbox");
    expect(Buffer.from(await served.arrayBuffer()).equals(TINY_PNG)).toBe(true);
    const again = await api.getAssetContent(
      request(ada, { headers: { "if-none-match": served.headers.get("etag") ?? "" } }),
      { assetId: asset.id },
    );
    expect(again.status).toBe(304);

    expect(
      (await api.deleteAsset(request(ada, { method: "DELETE" }), { assetId: asset.id })).status,
    ).toBe(204);
    expect((await api.getAssetContent(request(ada), { assetId: asset.id })).status).toBe(404);
  });

  it("refuses an oversized upload before reading it", async () => {
    const created = await api.createBrand(
      request(ada, { method: "POST", json: { name: "B" } }),
      {},
    );
    const { brand } = (await created.json()) as { brand: { id: string } };
    const response = await api.uploadAsset(
      request(ada, {
        method: "POST",
        body: "x",
        headers: { "content-length": String(50 * 1024 * 1024) },
      }),
      { brandId: brand.id },
    );
    expect(response.status).toBe(413);
  });

  it("tells a signed-in person with no organisation to make one", async () => {
    await db.delete(schema.member);
    const response = await api.listBrands(request(ada), {});
    expect(response.status).toBe(403);
  });
});
