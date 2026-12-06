import { desc, eq } from "drizzle-orm";
import type { Db, Tenant } from "./db/client.ts";
import { withOrganization } from "./db/client.ts";
import { assets, brands } from "./db/schema.ts";
import { DomainError, notFound } from "./errors.ts";
import type { ObjectStore } from "./storage/store.ts";

export type Brand = typeof brands.$inferSelect;

/**
 * Tidies a website address a person typed. Only the shape is checked here; whether the
 * address is safe to visit is decided when the page is fetched, where its host is resolved.
 */
export function normaliseWebsiteUrl(input: string): string {
  const typed = input.trim();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
  } catch {
    throw new DomainError("invalid", "That is not a web address.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new DomainError("invalid", "The website must be an http or https address.");
  }
  if (url.username || url.password) {
    throw new DomainError("invalid", "The website address must not contain a user name.");
  }
  if (!url.hostname.includes(".")) {
    throw new DomainError("invalid", "That is not a public web address.");
  }
  url.hash = "";
  return url.toString();
}

const cleanName = (name: string) => {
  const cleaned = name.trim();
  if (!cleaned || cleaned.length > 120) {
    throw new DomainError("invalid", "A brand needs a name of at most 120 characters.");
  }
  return cleaned;
};

export async function createBrand(
  tenant: Tenant,
  input: { name: string; websiteUrl?: string | null; createdByUserId?: string },
): Promise<Brand> {
  const [brand] = await tenant.tx
    .insert(brands)
    .values({
      organizationId: tenant.organizationId,
      name: cleanName(input.name),
      websiteUrl: input.websiteUrl ? normaliseWebsiteUrl(input.websiteUrl) : null,
      createdByUserId: input.createdByUserId,
    })
    .returning();
  if (!brand) throw new Error("insert returned no row");
  return brand;
}

export function listBrands(tenant: Tenant): Promise<Brand[]> {
  return tenant.tx.select().from(brands).orderBy(desc(brands.createdAt));
}

export async function getBrand(tenant: Tenant, brandId: string): Promise<Brand> {
  const [brand] = await tenant.tx.select().from(brands).where(eq(brands.id, brandId));
  if (!brand) throw notFound("Brand");
  return brand;
}

export async function updateBrand(
  tenant: Tenant,
  brandId: string,
  changes: { name?: string; websiteUrl?: string | null },
): Promise<Brand> {
  const [brand] = await tenant.tx
    .update(brands)
    .set({
      name: changes.name === undefined ? undefined : cleanName(changes.name),
      websiteUrl:
        changes.websiteUrl === undefined
          ? undefined
          : changes.websiteUrl && normaliseWebsiteUrl(changes.websiteUrl),
    })
    .where(eq(brands.id, brandId))
    .returning();
  if (!brand) throw notFound("Brand");
  return brand;
}

/** Deletes a brand with its kits, jobs and assets, then the stored files of those assets. */
export async function deleteBrand(
  db: Db,
  store: ObjectStore,
  organizationId: string,
  brandId: string,
): Promise<void> {
  const keys = await withOrganization(db, organizationId, async (tenant) => {
    await getBrand(tenant, brandId);
    const stored = await tenant.tx
      .select({ key: assets.storageKey })
      .from(assets)
      .where(eq(assets.brandId, brandId));
    await tenant.tx.delete(brands).where(eq(brands.id, brandId));
    return stored.map((s) => s.key);
  });
  // The rows are gone whatever happens here; a file left behind is waste, not exposure.
  await Promise.allSettled(keys.map((key) => store.delete(key)));
}
