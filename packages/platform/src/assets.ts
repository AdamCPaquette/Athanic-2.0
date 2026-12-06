import { createHash, randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import type { Db, Tenant } from "./db/client.ts";
import { withOrganization } from "./db/client.ts";
import { type AssetKind, assets, brandKitAssets } from "./db/schema.ts";
import { DomainError, notFound } from "./errors.ts";
import { readImageInfo } from "./image-info.ts";
import type { ObjectStore, StoredObject } from "./storage/store.ts";

export type Asset = typeof assets.$inferSelect;

export const MAX_ASSET_BYTES = 20 * 1024 * 1024;

/** A file that is in storage but not yet recorded in the database. */
export interface StoredFile {
  id: string;
  organizationId: string;
  brandId: string;
  storageKey: string;
  filename: string;
  contentType: string;
  byteSize: number;
  width: number;
  height: number;
  sha256: string;
}

const tidyFilename = (name: string) =>
  name
    .replace(/[^\w.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-120) || "file";

/**
 * Puts an image into storage under its organisation and brand. The file must be a PNG,
 * JPEG, GIF or WebP by its own bytes. Call `recordAsset` afterwards; the two are separate
 * so that no database transaction is held open during the upload.
 */
export async function storeImage(
  store: ObjectStore,
  file: { organizationId: string; brandId: string; filename: string; body: Buffer },
): Promise<StoredFile> {
  if (file.body.length > MAX_ASSET_BYTES) {
    throw new DomainError("invalid", "That file is larger than 20 MB.");
  }
  const info = readImageInfo(file.body);
  if (!info) throw new DomainError("invalid", "Only PNG, JPEG, GIF and WebP images are accepted.");
  const id = randomUUID();
  const storageKey = `org/${file.organizationId}/brand/${file.brandId}/${id}.${info.extension}`;
  await store.put(storageKey, file.body, info.contentType);
  return {
    id,
    organizationId: file.organizationId,
    brandId: file.brandId,
    storageKey,
    filename: tidyFilename(file.filename),
    contentType: info.contentType,
    byteSize: file.body.length,
    width: info.width,
    height: info.height,
    sha256: createHash("sha256").update(file.body).digest("hex"),
  };
}

export async function recordAsset(
  tenant: Tenant,
  file: StoredFile,
  about: {
    kind: AssetKind;
    origin: Asset["origin"];
    description?: string;
    sourceJobId?: string;
    createdByUserId?: string;
  },
): Promise<Asset> {
  if (file.organizationId !== tenant.organizationId) {
    throw new Error("A stored file can only be recorded by the organisation it was stored for");
  }
  const [asset] = await tenant.tx
    .insert(assets)
    .values({ ...file, ...about })
    .returning();
  if (!asset) throw new Error("insert returned no row");
  return asset;
}

export function listAssets(
  tenant: Tenant,
  brandId: string,
  filter: { kind?: AssetKind } = {},
): Promise<Asset[]> {
  return tenant.tx
    .select()
    .from(assets)
    .where(and(eq(assets.brandId, brandId), filter.kind ? eq(assets.kind, filter.kind) : undefined))
    .orderBy(desc(assets.createdAt));
}

export async function getAsset(tenant: Tenant, assetId: string): Promise<Asset> {
  const [asset] = await tenant.tx.select().from(assets).where(eq(assets.id, assetId));
  if (!asset) throw notFound("Asset");
  return asset;
}

/** An asset's record and bytes, for the organisation that owns it and nobody else. */
export async function readAsset(
  db: Db,
  store: ObjectStore,
  organizationId: string,
  assetId: string,
): Promise<{ asset: Asset; object: StoredObject }> {
  const asset = await withOrganization(db, organizationId, (tenant) => getAsset(tenant, assetId));
  const object = await store.get(asset.storageKey);
  if (!object) throw notFound("Asset file");
  return { asset, object };
}

/** Deletes an asset and its file. An asset that a brand kit names cannot be deleted. */
export async function deleteAsset(
  db: Db,
  store: ObjectStore,
  organizationId: string,
  assetId: string,
): Promise<void> {
  const key = await withOrganization(db, organizationId, async (tenant) => {
    const asset = await getAsset(tenant, assetId);
    const [used] = await tenant.tx
      .select({ kitId: brandKitAssets.kitId })
      .from(brandKitAssets)
      .where(eq(brandKitAssets.assetId, assetId))
      .limit(1);
    if (used) throw new DomainError("conflict", "A brand kit uses this asset.");
    await tenant.tx.delete(assets).where(eq(assets.id, assetId));
    return asset.storageKey;
  });
  await store.delete(key);
}
