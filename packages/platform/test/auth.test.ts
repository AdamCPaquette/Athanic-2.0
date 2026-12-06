import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Auth, authenticate, createAuth, type Db, schema } from "../src/index.ts";
import { openTestDatabase, type TestDatabase } from "../src/testing.ts";

const BASE = "http://localhost:3000";

let database: TestDatabase;
let db: Db;
let auth: Auth;

/** Calls the sign-in API as a browser would, over HTTP, and returns the reply. */
async function call(path: string, body: unknown, cookie = ""): Promise<Response> {
  return auth.handler(
    new Request(`${BASE}/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: BASE, cookie },
      body: JSON.stringify(body),
    }),
  );
}

const cookieOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

async function signUp(name: string): Promise<{ cookie: string; userId: string }> {
  const email = `${name.toLowerCase()}@example.test`;
  const response = await call("/sign-up/email", { name, email, password: "a-long-test-password" });
  expect(response.status, await response.clone().text()).toBe(200);
  const { user } = (await response.json()) as { user: { id: string } };
  return { cookie: cookieOf(response), userId: user.id };
}

const whoIs = (cookie: string) => authenticate(auth, db, new Headers({ cookie }));

beforeAll(async () => {
  database = await openTestDatabase();
  db = database.db;
  auth = createAuth({ db, secret: "test-only-secret-test-only-secret-0000", baseUrl: BASE });
});

afterAll(() => database.close());

describe("sign-in and organisations", () => {
  it("takes a person from sign-up to acting for an organisation they created", async () => {
    const ada = await signUp("Ada");
    expect(await whoIs(ada.cookie)).toEqual({ ok: false, reason: "no_organization" });

    const created = await call(
      "/organization/create",
      { name: "Ada Co", slug: "ada-co" },
      ada.cookie,
    );
    expect(created.status, await created.clone().text()).toBe(200);
    const organization = (await created.json()) as { id: string };

    expect(await whoIs(ada.cookie)).toEqual({
      ok: true,
      member: { userId: ada.userId, organizationId: organization.id, role: "owner" },
    });
  });

  it("starts a later session in the person's organisation without being told", async () => {
    const response = await call("/sign-in/email", {
      email: "ada@example.test",
      password: "a-long-test-password",
    });
    expect(response.status).toBe(200);
    const who = await whoIs(cookieOf(response));
    expect(who.ok && who.member.role).toBe("owner");
  });

  it("treats a request with no session, or a made-up one, as signed out", async () => {
    expect(await whoIs("")).toEqual({ ok: false, reason: "signed_out" });
    expect(await whoIs("better-auth.session_token=made-up.signature")).toEqual({
      ok: false,
      reason: "signed_out",
    });
  });

  it("refuses the wrong password and short passwords", async () => {
    const wrong = await call("/sign-in/email", {
      email: "ada@example.test",
      password: "not-it-at-all",
    });
    expect(wrong.status).toBe(401);
    const short = await call("/sign-up/email", {
      name: "Sam",
      email: "sam@example.test",
      password: "short",
    });
    expect(short.status).toBe(400);
  });

  it("does not let someone act for an organisation they are not in", async () => {
    const eve = await signUp("Eve");
    const [adaCo] = await db
      .select()
      .from(schema.organization)
      .where(eq(schema.organization.slug, "ada-co"));
    const attempt = await call(
      "/organization/set-active",
      { organizationId: adaCo?.id },
      eve.cookie,
    );
    expect(attempt.status).toBe(403);
    expect(await whoIs(eve.cookie)).toEqual({ ok: false, reason: "no_organization" });
  });

  it("stops a removed member at their very next request", async () => {
    const response = await call("/sign-in/email", {
      email: "ada@example.test",
      password: "a-long-test-password",
    });
    const cookie = cookieOf(response);
    expect((await whoIs(cookie)).ok).toBe(true);
    // Removed behind the session's back, as another admin would do it.
    await db.delete(schema.member);
    expect(await whoIs(cookie)).toEqual({ ok: false, reason: "no_organization" });
  });
});
