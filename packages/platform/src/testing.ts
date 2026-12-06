import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Auth } from "./auth.ts";
import { type Database, type Db, openDatabase } from "./db/client.ts";
import { MIGRATIONS_DIR, migrateDatabase } from "./db/migrate.ts";
import * as schema from "./db/schema.ts";

export interface TestDatabase extends Database {
  /** True when this is a real Postgres server, which can run transactions side by side. */
  concurrent: boolean;
}

let unique = 0;

/**
 * A migrated, empty database for one test file.
 *
 * By default it is PGlite: real Postgres compiled to run inside the test process, so the
 * suite needs no service. It runs the real migrations and enforces roles and row-level
 * security as a server does, but it has a single connection, so two transactions never
 * overlap. Set `TEST_DATABASE_URL` to a server whose user may create databases and roles and
 * the same tests run there instead, each file in a database of its own, with real concurrency.
 */
export async function openTestDatabase(): Promise<TestDatabase> {
  const url = process.env.TEST_DATABASE_URL;
  if (url) {
    const name = `athanic_test_${process.pid}_${Date.now()}_${unique++}`;
    const admin = openDatabase(url, { poolSize: 1 });
    await admin.db.execute(`create database ${name}`);
    const own = new URL(url);
    own.pathname = `/${name}`;
    await migrateDatabase(own.toString());
    const opened = openDatabase(own.toString());
    return {
      db: opened.db,
      concurrent: true,
      close: async () => {
        await opened.close();
        await admin.db.execute(`drop database ${name} with (force)`);
        await admin.close();
      },
    };
  }
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return { db: db as unknown as Db, concurrent: false, close: () => client.close() };
}

/** Inserts an organisation with one owner directly, skipping sign-up. Returns their ids. */
export async function seedOrganization(
  db: Db,
  name: string,
): Promise<{ organizationId: string; userId: string }> {
  const organizationId = `org_${randomUUID()}`;
  const userId = `user_${randomUUID()}`;
  const now = new Date();
  await db.insert(schema.user).values({ id: userId, name, email: `${userId}@example.test` });
  await db
    .insert(schema.organization)
    .values({ id: organizationId, name, slug: organizationId, createdAt: now });
  await db
    .insert(schema.member)
    .values({ id: randomUUID(), organizationId, userId, role: "owner", createdAt: now });
  return { organizationId, userId };
}

/** The smallest valid PNG: one transparent pixel. For tests that need a real image. */
export const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",
  "base64",
);

/** A signed-in person in a test: their cookie, and the organisation they act for. */
export interface TestMember {
  cookie: string;
  userId: string;
  organizationId: string;
}

/**
 * Signs a new person up and creates their organisation, through the sign-in API exactly as
 * a browser would, and returns the session cookie to send with later requests.
 */
export async function signUpWithOrganization(
  auth: Auth,
  baseUrl: string,
  name: string,
): Promise<TestMember> {
  const post = (path: string, body: unknown, cookie = "") =>
    auth.handler(
      new Request(`${baseUrl}/api/auth${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: baseUrl, cookie },
        body: JSON.stringify(body),
      }),
    );
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${unique++}`;
  const signedUp = await post("/sign-up/email", {
    name,
    email: `${slug}@example.test`,
    password: "a-long-test-password",
  });
  if (!signedUp.ok) throw new Error(`sign-up failed: ${await signedUp.text()}`);
  const { user } = (await signedUp.json()) as { user: { id: string } };
  const cookie = signedUp.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  const created = await post("/organization/create", { name: `${name} Co`, slug }, cookie);
  if (!created.ok) throw new Error(`organisation was not created: ${await created.text()}`);
  const organization = (await created.json()) as { id: string };
  return { cookie, userId: user.id, organizationId: organization.id };
}
