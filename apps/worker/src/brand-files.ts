import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { sliceIntoTiles, writeOverview } from "@athanic/engine";
import {
  type Asset,
  type Db,
  getApprovedKit,
  getBrand,
  listAssets,
  type ObjectStore,
  PermanentJobError,
  withOrganization,
} from "@athanic/platform";

/** The benchmark's real emails are read at this width; uploaded ones are made to match. */
const REFERENCE_WIDTH = 1200;

/**
 * Lays out a brand's real emails the way the engine's agents read them: one directory per
 * email, holding a small overview and the email cut into tiles at reading size.
 */
export async function writeReferenceEmails(
  store: ObjectStore,
  emails: Asset[],
  refsDir: string,
): Promise<number> {
  let written = 0;
  for (const email of emails) {
    const object = await store.get(email.storageKey);
    if (!object) continue;
    written += 1;
    const dir = path.join(refsDir, `email-${String(written).padStart(2, "0")}`);
    await writeOverview(object.body, path.join(dir, "overview.jpg"));
    await sliceIntoTiles(object.body, dir, "tile", {
      width: REFERENCE_WIDTH,
      tileHeight: 1500,
      overlap: 90,
      format: "jpeg",
    });
  }
  return written;
}

/**
 * Writes a brand out as the directory the design engine works from: `kit.md`, the files the
 * kit names under `assets/`, and the brand's real emails under `refs/`. The kit is the
 * approved one; a brand without an approved kit cannot be designed for.
 */
export async function writeBrandDirectory(
  db: Db,
  store: ObjectStore,
  organizationId: string,
  brandId: string,
  dir: string,
): Promise<{ kitId: string; kitVersion: number }> {
  const { kit, emails } = await withOrganization(db, organizationId, async (tenant) => {
    await getBrand(tenant, brandId);
    return {
      kit: await getApprovedKit(tenant, brandId),
      emails: await listAssets(tenant, brandId, { kind: "reference_email" }),
    };
  });
  if (!kit) throw new PermanentJobError("This brand has no approved kit to design from yet.");
  await mkdir(path.join(dir, "assets"), { recursive: true });
  await writeFile(path.join(dir, "kit.md"), kit.content);
  const assets = await withOrganization(db, organizationId, (tenant) =>
    listAssets(tenant, brandId),
  );
  for (const file of kit.files) {
    const asset = assets.find((a) => a.id === file.assetId);
    const object = asset && (await store.get(asset.storageKey));
    if (!object) throw new Error(`The kit names ${file.name}, but its file is missing.`);
    await writeFile(path.join(dir, "assets", file.name), object.body);
  }
  await writeReferenceEmails(store, emails, path.join(dir, "refs"));
  return { kitId: kit.id, kitVersion: kit.version };
}
