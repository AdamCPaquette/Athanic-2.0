import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createBrand,
  createDraftKit,
  type Db,
  enqueueJob,
  LocalDiskStore,
  recordAsset,
  recordSpend,
  rowsOf,
  schema,
  storeImage,
  type Tenant,
  withOrganization,
} from "../src/index.ts";
import { openTestDatabase, seedOrganization, type TestDatabase, TINY_PNG } from "../src/testing.ts";
import { tempDir } from "./temp.ts";

// These tests are about what the database itself allows. They go underneath the
// application's own functions and write the SQL a careless or hostile caller might.

let database: TestDatabase;
let db: Db;
let a: { organizationId: string; brandId: string; kitId: string; assetId: string; jobId: string };
let b: typeof a;

/** Gives an organisation one row in every tenant table. */
async function fill(organizationId: string, label: string) {
  const store = new LocalDiskStore(tempDir());
  return withOrganization(db, organizationId, async (tenant) => {
    const brand = await createBrand(tenant, { name: `${label} brand` });
    const job = await enqueueJob(tenant, { type: "brand.intake", brandId: brand.id });
    const file = await storeImage(store, {
      organizationId,
      brandId: brand.id,
      filename: "logo.png",
      body: TINY_PNG,
    });
    const asset = await recordAsset(tenant, file, { kind: "logo", origin: "upload" });
    const kit = await createDraftKit(tenant, {
      brandId: brand.id,
      content: `# ${label} kit`,
      origin: "intake",
      files: [{ name: "logo.png", assetId: asset.id }],
    });
    await recordSpend(tenant, job.id, [
      { at: new Date().toISOString(), kind: "model", model: "m", usd: 0, seatUsd: 1, label },
    ]);
    return { organizationId, brandId: brand.id, kitId: kit.id, assetId: asset.id, jobId: job.id };
  });
}

const count = async (tenant: Tenant, table: string) =>
  rowsOf<{ organization_id: string }>(
    await tenant.tx.execute(sql`select organization_id from ${sql.identifier(table)}`),
  );

/** Runs a statement that is expected to fail, and returns what the database said. */
async function refusal(work: () => Promise<unknown>): Promise<string> {
  try {
    await work();
  } catch (error) {
    const cause = (error as { cause?: Error }).cause;
    return `${(error as Error).message} ${cause?.message ?? ""}`;
  }
  return "(it was allowed)";
}

beforeAll(async () => {
  database = await openTestDatabase();
  db = database.db;
  a = await fill((await seedOrganization(db, "A")).organizationId, "A");
  b = await fill((await seedOrganization(db, "B")).organizationId, "B");
});

afterAll(() => database.close());

describe("row-level security between organisations", () => {
  it("covers every table the tenant role can touch, and no other", async () => {
    const granted = rowsOf<{ table_name: string }>(
      await db.execute(sql`
        select distinct table_name from information_schema.role_table_grants
        where grantee = ${schema.APP_ROLE} and table_schema = current_schema()`),
    ).map((r) => r.table_name);
    expect(granted.sort()).toEqual([...schema.TENANT_TABLES].sort());

    const guarded = rowsOf<{ table: string; secured: boolean; policies: number }>(
      await db.execute(sql`
        select c.relname as "table", c.relrowsecurity as secured,
          (select count(*)::int from pg_policy p where p.polrelid = c.oid) as policies
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = current_schema() and c.relkind = 'r'
          and exists (select 1 from pg_attribute at
            where at.attrelid = c.oid and at.attname = 'organization_id' and not at.attisdropped)
          and c.relname not in ('member', 'invitation')`),
    );
    expect(guarded.map((g) => g.table).sort()).toEqual([...schema.TENANT_TABLES].sort());
    for (const table of guarded) {
      expect(table, table.table).toMatchObject({ secured: true, policies: 1 });
    }
  });

  it("gives the tenant role no way around the policies", async () => {
    const [role] = rowsOf<Record<string, boolean>>(
      await db.execute(
        sql`select rolsuper, rolbypassrls, rolcanlogin, rolcreaterole from pg_roles where rolname = ${schema.APP_ROLE}`,
      ),
    );
    expect(role).toEqual({
      rolsuper: false,
      rolbypassrls: false,
      rolcanlogin: false,
      rolcreaterole: false,
    });
  });

  it.each(schema.TENANT_TABLES)("shows %s rows of the acting organisation only", async (table) => {
    const seenByA = await withOrganization(db, a.organizationId, (t) => count(t, table));
    const seenByB = await withOrganization(db, b.organizationId, (t) => count(t, table));
    expect(seenByA.length).toBeGreaterThan(0);
    expect(seenByB.length).toBeGreaterThan(0);
    expect(new Set(seenByA.map((r) => r.organization_id))).toEqual(new Set([a.organizationId]));
    expect(new Set(seenByB.map((r) => r.organization_id))).toEqual(new Set([b.organizationId]));
  });

  it("finds nothing when another organisation's row is asked for by id", async () => {
    await withOrganization(db, a.organizationId, async ({ tx }) => {
      expect(rowsOf(await tx.execute(sql`select 1 from brands where id = ${b.brandId}`))).toEqual(
        [],
      );
      expect(rowsOf(await tx.execute(sql`select 1 from brand_kits where id = ${b.kitId}`))).toEqual(
        [],
      );
      expect(rowsOf(await tx.execute(sql`select 1 from assets where id = ${b.assetId}`))).toEqual(
        [],
      );
      expect(rowsOf(await tx.execute(sql`select 1 from jobs where id = ${b.jobId}`))).toEqual([]);
    });
  });

  it("refuses to write a row into another organisation", async () => {
    const attempts: Record<string, (tenant: Tenant) => Promise<unknown>> = {
      brands: ({ tx }) =>
        tx.execute(
          sql`insert into brands (organization_id, name) values (${b.organizationId}, 'planted')`,
        ),
      jobs: ({ tx }) =>
        tx.execute(sql`insert into jobs (organization_id, type) values (${b.organizationId}, 'x')`),
      brand_kits: ({ tx }) =>
        tx.execute(sql`insert into brand_kits (organization_id, brand_id, version, content, origin)
          values (${b.organizationId}, ${b.brandId}, 99, 'planted', 'revision')`),
      assets: ({ tx }) =>
        tx.execute(sql`insert into assets
          (organization_id, brand_id, kind, origin, storage_key, filename, content_type, byte_size, sha256)
          values (${b.organizationId}, ${b.brandId}, 'logo', 'upload', 'planted', 'p', 'image/png', 1, 'x')`),
      brand_kit_assets: ({ tx }) =>
        tx.execute(sql`insert into brand_kit_assets (organization_id, kit_id, asset_id, name)
          values (${b.organizationId}, ${b.kitId}, ${b.assetId}, 'planted.png')`),
      spend_records: ({ tx }) =>
        tx.execute(sql`insert into spend_records
          (organization_id, kind, model, usd, occurred_at, entry_key)
          values (${b.organizationId}, 'model', 'm', 1, now(), 'planted')`),
    };
    expect(Object.keys(attempts).sort()).toEqual([...schema.TENANT_TABLES].sort());
    for (const [table, attempt] of Object.entries(attempts)) {
      const said = await refusal(() => withOrganization(db, a.organizationId, attempt));
      expect(said, table).toContain("row-level security");
    }
    const [planted] = rowsOf<{ n: number }>(
      await db.execute(sql`select count(*)::int as n from brands where name = 'planted'`),
    );
    expect(planted?.n).toBe(0);
  });

  it("cannot change or delete another organisation's rows", async () => {
    await withOrganization(db, a.organizationId, async ({ tx }) => {
      await tx.execute(sql`update brands set name = 'taken' where id = ${b.brandId}`);
      await tx.execute(sql`update brand_kits set content = 'taken' where id = ${b.kitId}`);
      await tx.execute(sql`update jobs set status = 'cancelled' where id = ${b.jobId}`);
      await tx.execute(sql`delete from brand_kit_assets where kit_id = ${b.kitId}`);
      await tx.execute(sql`delete from assets where id = ${b.assetId}`);
      await tx.execute(sql`delete from brands`);
    });
    // A deleted everything it could see, which was its own brand and nothing of B's.
    const left = rowsOf<{ name: string; content: string; status: string; files: number }>(
      await db.execute(sql`
        select b.name, k.content, j.status,
          (select count(*)::int from brand_kit_assets f where f.kit_id = k.id) as files
        from brands b join brand_kits k on k.brand_id = b.id join jobs j on j.brand_id = b.id
        where b.id = ${b.brandId}`),
    );
    expect(left).toEqual([{ name: "B brand", content: "# B kit", status: "queued", files: 1 }]);
    a = await fill(a.organizationId, "A");
  });

  it("refuses to move a row to another organisation", async () => {
    const said = await refusal(() =>
      withOrganization(db, a.organizationId, ({ tx }) =>
        tx.execute(
          sql`update brands set organization_id = ${b.organizationId} where id = ${a.brandId}`,
        ),
      ),
    );
    expect(said).toContain("row-level security");
  });

  it("shows and accepts nothing when no organisation is named", async () => {
    await db.transaction(async (tx) => {
      await tx.execute(sql`set local role athanic_app`);
      for (const table of schema.TENANT_TABLES) {
        const rows = rowsOf(await tx.execute(sql`select 1 from ${sql.identifier(table)}`));
        expect(rows, table).toEqual([]);
      }
    });
    const said = await refusal(() =>
      db.transaction(async (tx) => {
        await tx.execute(sql`set local role athanic_app`);
        await tx.execute(
          sql`insert into brands (organization_id, name) values (${a.organizationId}, 'x')`,
        );
      }),
    );
    expect(said).toContain("row-level security");
  });

  it("keeps the sign-in tables out of a tenant's reach entirely", async () => {
    for (const table of ["user", "session", "account", "verification", "member", "invitation"]) {
      const said = await refusal(() =>
        withOrganization(db, a.organizationId, ({ tx }) =>
          tx.execute(sql`select * from ${sql.identifier(table)} limit 1`),
        ),
      );
      expect(said, table).toContain("permission denied");
    }
  });

  it("does not let a tenant delete jobs or rewrite spend", async () => {
    const deleting = await refusal(() =>
      withOrganization(db, a.organizationId, ({ tx }) => tx.execute(sql`delete from jobs`)),
    );
    expect(deleting).toContain("permission denied");
    const rewriting = await refusal(() =>
      withOrganization(db, a.organizationId, ({ tx }) =>
        tx.execute(sql`update spend_records set usd = 0`),
      ),
    );
    expect(rewriting).toContain("permission denied");
  });

  it("leaves nothing of one tenant's scope behind on the connection", async () => {
    await withOrganization(db, a.organizationId, ({ tx }) => tx.execute(sql`select 1`));
    const [after] = rowsOf<{ role: string; owner: string; org: string | null }>(
      await db.execute(sql`
        select current_user::text as role, session_user::text as owner,
          current_setting('app.organization_id', true) as org`),
    );
    expect(after?.role).toBe(after?.owner);
    expect(after?.org ?? "").toBe("");
  });

  it("undoes everything when the work fails part-way", async () => {
    await expect(
      withOrganization(db, a.organizationId, async (tenant) => {
        await createBrand(tenant, { name: "half-made" });
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");
    const rows = rowsOf(await db.execute(sql`select 1 from brands where name = 'half-made'`));
    expect(rows).toEqual([]);
  });
});
