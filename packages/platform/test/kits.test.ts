import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  approveKit,
  createBrand,
  createDraftKit,
  type Db,
  deleteAsset,
  deleteBrand,
  getApprovedKit,
  getKit,
  LocalDiskStore,
  listAssets,
  listKits,
  recordAsset,
  reviseKit,
  storeImage,
  type Tenant,
  updateDraftKit,
  withOrganization,
} from "../src/index.ts";
import { openTestDatabase, seedOrganization, type TestDatabase, TINY_PNG } from "../src/testing.ts";
import { tempDir } from "./temp.ts";

let database: TestDatabase;
let db: Db;
let organizationId: string;
let store: LocalDiskStore;

const scoped = <T>(work: (tenant: Tenant) => Promise<T>) =>
  withOrganization(db, organizationId, work);

async function brandWithLogo(name: string) {
  const brand = await scoped((t) => createBrand(t, { name, websiteUrl: "example.com/shop#top" }));
  const file = await storeImage(store, {
    organizationId,
    brandId: brand.id,
    filename: "My Logo (final).png",
    body: TINY_PNG,
  });
  const logo = await scoped((t) => recordAsset(t, file, { kind: "logo", origin: "upload" }));
  return { brand, logo };
}

beforeAll(async () => {
  database = await openTestDatabase();
  db = database.db;
  organizationId = (await seedOrganization(db, "Kits")).organizationId;
  store = new LocalDiskStore(tempDir());
});

afterAll(() => database.close());

describe("brand kits", () => {
  it("moves from draft, through correction, to approved, and versions from there", async () => {
    const { brand, logo } = await brandWithLogo("Versions");
    expect(brand.websiteUrl).toBe("https://example.com/shop");
    expect(logo).toMatchObject({ filename: "My-Logo-final-.png", width: 1, height: 1 });

    const draft = await scoped((t) =>
      createDraftKit(t, {
        brandId: brand.id,
        content: "# Kit\nColour: #ff0000",
        origin: "intake",
        files: [{ name: "logo.png", assetId: logo.id }],
      }),
    );
    expect(draft).toMatchObject({ version: 1, status: "draft" });
    expect(await scoped((t) => getApprovedKit(t, brand.id))).toBeUndefined();

    // Correction: the person fixes the colour the intake got wrong.
    const corrected = await scoped((t) =>
      updateDraftKit(t, draft.id, { content: "# Kit\nColour: #cc0000" }),
    );
    expect(corrected.content).toContain("#cc0000");
    expect(corrected.files).toEqual([
      { name: "logo.png", assetId: logo.id, contentType: "image/png", width: 1, height: 1 },
    ]);

    const approved = await scoped((t) => approveKit(t, draft.id, undefined));
    expect(approved.status).toBe("approved");
    expect(approved.approvedAt).toBeInstanceOf(Date);
    await expect(scoped((t) => updateDraftKit(t, draft.id, { content: "x" }))).rejects.toThrow(
      "Only a draft kit can be edited",
    );
    await expect(scoped((t) => approveKit(t, draft.id))).rejects.toThrow("Only a draft");

    // A later change starts from the approved version and leaves it in force meanwhile.
    const second = await scoped((t) => reviseKit(t, draft.id));
    expect(second).toMatchObject({ version: 2, status: "draft", basedOnKitId: draft.id });
    expect((await scoped((t) => getKit(t, second.id))).files).toHaveLength(1);
    expect((await scoped((t) => getApprovedKit(t, brand.id)))?.id).toBe(draft.id);

    await scoped((t) => approveKit(t, second.id));
    expect((await scoped((t) => getApprovedKit(t, brand.id)))?.id).toBe(second.id);
    const history = await scoped((t) => listKits(t, brand.id));
    expect(history.map((k) => [k.version, k.status])).toEqual([
      [2, "approved"],
      [1, "superseded"],
    ]);
  });

  it("only names files that are assets of the same brand", async () => {
    const one = await brandWithLogo("One");
    const other = await brandWithLogo("Other");
    const make = (files: { name: string; assetId: string }[]) =>
      scoped((t) =>
        createDraftKit(t, { brandId: one.brand.id, content: "x", origin: "revision", files }),
      );
    await expect(make([{ name: "logo.png", assetId: other.logo.id }])).rejects.toThrow(
      "assets of its own brand",
    );
    await expect(make([{ name: "../logo.png", assetId: one.logo.id }])).rejects.toThrow(
      "plain file names",
    );
    await expect(
      make([
        { name: "logo.png", assetId: one.logo.id },
        { name: "logo.png", assetId: one.logo.id },
      ]),
    ).rejects.toThrow("unique");
    // Each refusal undid its own transaction, so no half-made kit is left.
    expect(await scoped((t) => listKits(t, one.brand.id))).toEqual([]);
  });

  it("keeps an asset while a kit names it, and removes its file when it goes", async () => {
    const { brand, logo } = await brandWithLogo("Assets");
    const kit = await scoped((t) =>
      createDraftKit(t, {
        brandId: brand.id,
        content: "x",
        origin: "revision",
        files: [{ name: "logo.png", assetId: logo.id }],
      }),
    );
    await expect(deleteAsset(db, store, organizationId, logo.id)).rejects.toThrow(
      "A brand kit uses this asset",
    );
    await scoped((t) => updateDraftKit(t, kit.id, { files: [] }));
    await deleteAsset(db, store, organizationId, logo.id);
    expect(await store.get(logo.storageKey)).toBeNull();
    expect(await scoped((t) => listAssets(t, brand.id))).toEqual([]);
  });

  it("deletes a brand with everything under it, files included", async () => {
    const { brand, logo } = await brandWithLogo("Doomed");
    await scoped((t) =>
      createDraftKit(t, {
        brandId: brand.id,
        content: "x",
        origin: "revision",
        files: [{ name: "logo.png", assetId: logo.id }],
      }),
    );
    await deleteBrand(db, store, organizationId, brand.id);
    expect(await store.get(logo.storageKey)).toBeNull();
    expect(await scoped((t) => listKits(t, brand.id))).toEqual([]);
    await expect(deleteBrand(db, store, organizationId, brand.id)).rejects.toThrow("not found");
  });

  it("refuses files that are not images, and addresses that are not websites", async () => {
    const { brand } = await brandWithLogo("Uploads");
    await expect(
      storeImage(store, {
        organizationId,
        brandId: brand.id,
        filename: "logo.png",
        body: Buffer.from("<svg onload='alert(1)' xmlns='http://www.w3.org/2000/svg'/>"),
      }),
    ).rejects.toThrow("Only PNG, JPEG, GIF and WebP");
    for (const url of [
      "file:///etc/passwd",
      "javascript:alert(1)",
      "https://u:p@x.com",
      "localhost",
    ]) {
      await expect(
        scoped((t) => createBrand(t, { name: "x", websiteUrl: url })),
        url,
      ).rejects.toThrow(/web address|website/);
    }
  });
});
