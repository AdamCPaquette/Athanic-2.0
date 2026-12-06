import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

// Kept apart from the rest of the package so the web app, which never migrates, does not
// carry the migration files' location into its bundle.

export const MIGRATIONS_DIR = path.resolve(import.meta.dirname, "../../migrations");

/** Applies every migration not yet applied. Safe to run on each deploy. */
export async function migrateDatabase(url: string): Promise<void> {
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS_DIR });
  } finally {
    await pool.end();
  }
}
