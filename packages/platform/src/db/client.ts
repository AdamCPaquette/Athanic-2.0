import path from "node:path";
import { type ExtractTablesWithRelations, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { PgDatabase, PgQueryResultHKT, PgTransaction } from "drizzle-orm/pg-core";
import pg from "pg";
import * as schema from "./schema.ts";
import { APP_ROLE, ORGANIZATION_SETTING } from "./schema.ts";

export type Schema = typeof schema;

/**
 * A database handle, whichever driver is behind it. Queries made directly on a handle run as
 * the connecting role, which owns the tables and is not held back by row-level security:
 * this is for sign-in, the job queue and migrations. Tenant data is reached only through
 * `withOrganization`.
 */
export type Db = PgDatabase<PgQueryResultHKT, Schema>;

type Transaction = PgTransaction<PgQueryResultHKT, Schema, ExtractTablesWithRelations<Schema>>;

/**
 * One organisation's view of the database: a transaction the database has confined to that
 * organisation's rows. Everything that reads or writes tenant data takes one of these, and
 * the only way to get one is `withOrganization`.
 */
export interface Tenant {
  readonly organizationId: string;
  readonly tx: Transaction;
}

export const MIGRATIONS_DIR = path.resolve(import.meta.dirname, "../../migrations");

export interface Database {
  db: Db;
  close(): Promise<void>;
}

/** Opens a pooled connection to Postgres. */
export function openDatabase(url: string, options: { poolSize?: number } = {}): Database {
  const pool = new pg.Pool({ connectionString: url, max: options.poolSize ?? 10 });
  // An idle connection dropped by the server must not take the process down.
  pool.on("error", (error) => console.error("postgres pool:", error.message));
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

/** Applies every migration not yet applied. Safe to run on each deploy. */
export async function migrateDatabase(url: string): Promise<void> {
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS_DIR });
  } finally {
    await pool.end();
  }
}

/**
 * Runs `work` in a transaction that can see and change one organisation's rows and no
 * others. The transaction drops to the tenant role and names the organisation; the
 * `tenant_isolation` policy on every tenant table does the rest. Both settings end with the
 * transaction, so a pooled connection never carries them to the next caller.
 *
 * Keep the work short: do not hold one of these open across a model call or an upload.
 */
export function withOrganization<T>(
  db: Db,
  organizationId: string,
  work: (tenant: Tenant) => Promise<T>,
): Promise<T> {
  if (!organizationId) throw new Error("withOrganization needs an organisation id");
  return db.transaction(async (tx) => {
    await tx.execute(sql`set local role ${sql.identifier(APP_ROLE)}`);
    await tx.execute(sql`select set_config(${ORGANIZATION_SETTING}, ${organizationId}, true)`);
    return work({ organizationId, tx });
  });
}

/** The rows of a raw `execute`, which each driver wraps a little differently. */
export function rowsOf<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result as T[];
  return ((result as { rows?: T[] }).rows ?? []) as T[];
}
