import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgPolicy,
  pgRole,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { organization, user } from "./auth-schema.ts";

export * from "./auth-schema.ts";

/**
 * The role every tenant query runs as. It owns nothing, cannot bypass row-level security and
 * is granted only the tenant tables; migration 0000 creates it and 0002 grants it access.
 */
export const APP_ROLE = "athanic_app";
const appRole = pgRole(APP_ROLE).existing();

/** The transaction setting that names the organisation a tenant query is acting for. */
export const ORGANIZATION_SETTING = "app.organization_id";

/**
 * A row is visible and writable only when its organisation is the one named by the current
 * transaction. With nothing set the comparison is null, so nothing matches.
 */
const tenantIsolation = () => {
  const mine = sql`organization_id = current_setting('app.organization_id', true)`;
  return pgPolicy("tenant_isolation", {
    as: "permissive",
    for: "all",
    to: appRole,
    using: mine,
    withCheck: mine,
  });
};

const id = () => uuid("id").primaryKey().defaultRandom();
const organizationId = () =>
  text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" });
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull();
const byUser = (column: string) => text(column).references(() => user.id, { onDelete: "set null" });

export const brands = pgTable(
  "brands",
  {
    id: id(),
    organizationId: organizationId(),
    name: text("name").notNull(),
    websiteUrl: text("website_url"),
    createdByUserId: byUser("created_by_user_id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("brands_organization_idx").on(t.organizationId), tenantIsolation()],
);

export const JOB_STATUSES = ["queued", "running", "succeeded", "failed", "cancelled"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

/** The queue. A job belongs to an organisation; workers claim across all of them. */
export const jobs = pgTable(
  "jobs",
  {
    id: id(),
    organizationId: organizationId(),
    brandId: uuid("brand_id").references(() => brands.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    status: text("status").$type<JobStatus>().notNull().default("queued"),
    /** How many times a worker has started this job. */
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    /** Not claimable before this time; retries push it forward. */
    runAt: timestamp("run_at", { withTimezone: true }).defaultNow().notNull(),
    lockedBy: text("locked_by"),
    /** The claiming worker's lease. A running job past its lease is taken to be abandoned. */
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    progress: text("progress"),
    result: jsonb("result").$type<Record<string, unknown>>(),
    lastError: text("last_error"),
    createdByUserId: byUser("created_by_user_id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [
    index("jobs_claim_idx").on(t.status, t.runAt),
    index("jobs_organization_idx").on(t.organizationId, t.createdAt),
    index("jobs_brand_idx").on(t.brandId),
    check(
      "jobs_status_check",
      sql`${t.status} in ('queued', 'running', 'succeeded', 'failed', 'cancelled')`,
    ),
    tenantIsolation(),
  ],
);

export const KIT_STATUSES = ["draft", "approved", "superseded"] as const;
export type KitStatus = (typeof KIT_STATUSES)[number];

/**
 * A brand kit is the markdown document a designer works from, plus the files it names.
 * Each row is one version. A draft can be corrected in place; approving it freezes it and
 * retires the version approved before it.
 */
export const brandKits = pgTable(
  "brand_kits",
  {
    id: id(),
    organizationId: organizationId(),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    status: text("status").$type<KitStatus>().notNull().default("draft"),
    content: text("content").notNull(),
    /** Where this version came from: an intake job, or a person revising an earlier one. */
    origin: text("origin").$type<"intake" | "revision">().notNull(),
    /** Set for kits an intake job wrote; unique so a retried job cannot write a second one. */
    sourceJobId: uuid("source_job_id").references(() => jobs.id, { onDelete: "set null" }),
    basedOnKitId: uuid("based_on_kit_id"),
    createdByUserId: byUser("created_by_user_id"),
    approvedByUserId: byUser("approved_by_user_id"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("brand_kits_version_idx").on(t.brandId, t.version),
    uniqueIndex("brand_kits_one_approved_idx").on(t.brandId).where(sql`${t.status} = 'approved'`),
    uniqueIndex("brand_kits_source_job_idx").on(t.sourceJobId),
    check("brand_kits_status_check", sql`${t.status} in ('draft', 'approved', 'superseded')`),
    tenantIsolation(),
  ],
);

export const ASSET_KINDS = ["logo", "image", "reference_email", "generated"] as const;
export type AssetKind = (typeof ASSET_KINDS)[number];

/** One stored file. The bytes live in object storage under `storageKey`; this is its record. */
export const assets = pgTable(
  "assets",
  {
    id: id(),
    organizationId: organizationId(),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id, { onDelete: "cascade" }),
    kind: text("kind").$type<AssetKind>().notNull(),
    origin: text("origin").$type<"upload" | "intake" | "generation">().notNull(),
    storageKey: text("storage_key").notNull().unique(),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    byteSize: integer("byte_size").notNull(),
    width: integer("width"),
    height: integer("height"),
    sha256: text("sha256").notNull(),
    description: text("description"),
    sourceJobId: uuid("source_job_id").references(() => jobs.id, { onDelete: "set null" }),
    createdByUserId: byUser("created_by_user_id"),
    createdAt: createdAt(),
  },
  (t) => [
    index("assets_brand_idx").on(t.brandId, t.kind),
    check("assets_kind_check", sql`${t.kind} in ('logo', 'image', 'reference_email', 'generated')`),
    tenantIsolation(),
  ],
);

/** The files a kit version names, under the name the kit uses for them (`logo.png`). */
export const brandKitAssets = pgTable(
  "brand_kit_assets",
  {
    organizationId: organizationId(),
    kitId: uuid("kit_id")
      .notNull()
      .references(() => brandKits.id, { onDelete: "cascade" }),
    // deleteAsset refuses while a kit names the asset; the cascade is for deleting a whole brand.
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.kitId, t.name] }),
    index("brand_kit_assets_asset_idx").on(t.assetId),
    tenantIsolation(),
  ],
);

/**
 * What an organisation's work cost. `usd` is money billed to an API key; `seatUsd` is the
 * list-price value of work done on a subscription seat, tracked but not billed.
 */
export const spendRecords = pgTable(
  "spend_records",
  {
    id: id(),
    organizationId: organizationId(),
    jobId: uuid("job_id").references(() => jobs.id, { onDelete: "set null" }),
    kind: text("kind").$type<"model" | "image">().notNull(),
    model: text("model").notNull(),
    usd: numeric("usd", { precision: 12, scale: 6, mode: "number" }).notNull(),
    seatUsd: numeric("seat_usd", { precision: 12, scale: 6, mode: "number" }),
    label: text("label"),
    tokens: jsonb("tokens").$type<Record<string, number>>(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    /** Identifies the ledger line this row was copied from, so copying twice adds nothing. */
    entryKey: text("entry_key").notNull().unique(),
    createdAt: createdAt(),
  },
  (t) => [
    index("spend_records_organization_idx").on(t.organizationId, t.occurredAt),
    index("spend_records_job_idx").on(t.jobId),
    tenantIsolation(),
  ],
);

/** Every table that holds tenant data. Each must carry `organization_id` and the policy. */
export const TENANT_TABLES = [
  "brands",
  "jobs",
  "brand_kits",
  "assets",
  "brand_kit_assets",
  "spend_records",
] as const;
