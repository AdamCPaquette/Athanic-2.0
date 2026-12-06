import { and, desc, eq, inArray, max } from "drizzle-orm";
import type { Tenant } from "./db/client.ts";
import { assets, brandKitAssets, brandKits } from "./db/schema.ts";
import { DomainError, notFound } from "./errors.ts";

export type BrandKit = typeof brandKits.$inferSelect;

/** One file a kit names: the name the kit uses for it, and the asset behind the name. */
export interface KitFile {
  name: string;
  assetId: string;
}

export interface KitWithFiles extends BrandKit {
  files: (KitFile & { contentType: string; width: number | null; height: number | null })[];
}

const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

/** Replaces the files a kit names. Every asset must belong to the kit's own brand. */
async function setFiles(tenant: Tenant, kit: BrandKit, files: KitFile[]): Promise<void> {
  const names = new Set(files.map((f) => f.name));
  if (names.size !== files.length || files.some((f) => !FILE_NAME.test(f.name))) {
    throw new DomainError("invalid", "Kit file names must be unique, plain file names.");
  }
  await tenant.tx.delete(brandKitAssets).where(eq(brandKitAssets.kitId, kit.id));
  if (!files.length) return;
  const known = await tenant.tx
    .select({ id: assets.id })
    .from(assets)
    .where(
      and(
        eq(assets.brandId, kit.brandId),
        inArray(
          assets.id,
          files.map((f) => f.assetId),
        ),
      ),
    );
  if (known.length !== new Set(files.map((f) => f.assetId)).size) {
    throw new DomainError("invalid", "A kit can only name assets of its own brand.");
  }
  await tenant.tx.insert(brandKitAssets).values(
    files.map((f) => ({
      organizationId: tenant.organizationId,
      kitId: kit.id,
      assetId: f.assetId,
      name: f.name,
    })),
  );
}

/** Writes a new draft version of a brand's kit. */
export async function createDraftKit(
  tenant: Tenant,
  input: {
    brandId: string;
    content: string;
    origin: BrandKit["origin"];
    files?: KitFile[];
    sourceJobId?: string;
    basedOnKitId?: string;
    createdByUserId?: string;
  },
): Promise<BrandKit> {
  const [latest] = await tenant.tx
    .select({ version: max(brandKits.version) })
    .from(brandKits)
    .where(eq(brandKits.brandId, input.brandId));
  const [kit] = await tenant.tx
    .insert(brandKits)
    .values({
      organizationId: tenant.organizationId,
      brandId: input.brandId,
      version: (latest?.version ?? 0) + 1,
      content: input.content,
      origin: input.origin,
      sourceJobId: input.sourceJobId,
      basedOnKitId: input.basedOnKitId,
      createdByUserId: input.createdByUserId,
    })
    .returning();
  if (!kit) throw new Error("insert returned no row");
  await setFiles(tenant, kit, input.files ?? []);
  return kit;
}

/** A brand's kit versions, newest first. */
export function listKits(tenant: Tenant, brandId: string): Promise<BrandKit[]> {
  return tenant.tx
    .select()
    .from(brandKits)
    .where(eq(brandKits.brandId, brandId))
    .orderBy(desc(brandKits.version));
}

async function withFiles(tenant: Tenant, kit: BrandKit): Promise<KitWithFiles> {
  const files = await tenant.tx
    .select({
      name: brandKitAssets.name,
      assetId: brandKitAssets.assetId,
      contentType: assets.contentType,
      width: assets.width,
      height: assets.height,
    })
    .from(brandKitAssets)
    .innerJoin(assets, eq(assets.id, brandKitAssets.assetId))
    .where(eq(brandKitAssets.kitId, kit.id))
    .orderBy(brandKitAssets.name);
  return { ...kit, files };
}

export async function getKit(tenant: Tenant, kitId: string): Promise<KitWithFiles> {
  const [kit] = await tenant.tx.select().from(brandKits).where(eq(brandKits.id, kitId));
  if (!kit) throw notFound("Brand kit");
  return withFiles(tenant, kit);
}

/** The version of a brand's kit that designs are made from, if one has been approved. */
export async function getApprovedKit(
  tenant: Tenant,
  brandId: string,
): Promise<KitWithFiles | undefined> {
  const [kit] = await tenant.tx
    .select()
    .from(brandKits)
    .where(and(eq(brandKits.brandId, brandId), eq(brandKits.status, "approved")));
  return kit && withFiles(tenant, kit);
}

/** The kit an intake job wrote, if it already wrote one. Lets a retried job stop early. */
export async function getKitFromJob(tenant: Tenant, jobId: string): Promise<BrandKit | undefined> {
  const [kit] = await tenant.tx.select().from(brandKits).where(eq(brandKits.sourceJobId, jobId));
  return kit;
}

/** Corrects a draft in place. Approved and superseded versions are never changed. */
export async function updateDraftKit(
  tenant: Tenant,
  kitId: string,
  changes: { content?: string; files?: KitFile[] },
): Promise<KitWithFiles> {
  const [kit] = await tenant.tx
    .update(brandKits)
    // Always a real change, so a files-only correction still moves `updatedAt`.
    .set({ content: changes.content, updatedAt: new Date() })
    .where(and(eq(brandKits.id, kitId), eq(brandKits.status, "draft")))
    .returning();
  if (!kit) {
    await getKit(tenant, kitId);
    throw new DomainError("conflict", "Only a draft kit can be edited. Revise it to make a draft.");
  }
  if (changes.files) await setFiles(tenant, kit, changes.files);
  return withFiles(tenant, kit);
}

/** Approves a draft. The version approved before it, if any, is retired in the same step. */
export async function approveKit(
  tenant: Tenant,
  kitId: string,
  userId?: string,
): Promise<BrandKit> {
  const current = await getKit(tenant, kitId);
  if (current.status !== "draft") {
    throw new DomainError("conflict", "Only a draft kit can be approved.");
  }
  await tenant.tx
    .update(brandKits)
    .set({ status: "superseded" })
    .where(and(eq(brandKits.brandId, current.brandId), eq(brandKits.status, "approved")));
  const [kit] = await tenant.tx
    .update(brandKits)
    .set({ status: "approved", approvedAt: new Date(), approvedByUserId: userId })
    .where(and(eq(brandKits.id, kitId), eq(brandKits.status, "draft")))
    .returning();
  if (!kit) throw new DomainError("conflict", "Only a draft kit can be approved.");
  return kit;
}

/** Starts a new draft from any earlier version, carrying over its text and files. */
export async function reviseKit(tenant: Tenant, kitId: string, userId?: string): Promise<BrandKit> {
  const from = await getKit(tenant, kitId);
  return createDraftKit(tenant, {
    brandId: from.brandId,
    content: from.content,
    origin: "revision",
    files: from.files.map(({ name, assetId }) => ({ name, assetId })),
    basedOnKitId: from.id,
    createdByUserId: userId,
  });
}
