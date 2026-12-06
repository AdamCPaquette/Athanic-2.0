import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization } from "better-auth/plugins";
import { and, eq } from "drizzle-orm";
import type { Db } from "./db/client.ts";
import * as schema from "./db/schema.ts";

export interface AuthOptions {
  db: Db;
  /** Signs session cookies. At least 32 random characters; never committed. */
  secret: string;
  /** The public address of the web app, such as https://app.example.com. */
  baseUrl: string;
  /** Other origins allowed to call the sign-in endpoints, such as preview deployments. */
  trustedOrigins?: string[];
  /**
   * Delivers an invitation. No email provider is chosen yet, so the default only logs that
   * an invitation exists; the invitation itself is stored and can be accepted by id.
   */
  sendInvitation?: (invitation: {
    id: string;
    email: string;
    organizationName: string;
    inviterName: string;
  }) => Promise<void>;
}

/**
 * Sign-in, sessions and organisations, kept in the same Postgres as everything else.
 * An organisation is the tenant: every brand, kit, asset and job belongs to one.
 */
export function createAuth(options: AuthOptions) {
  const { db } = options;
  return betterAuth({
    secret: options.secret,
    baseURL: options.baseUrl,
    trustedOrigins: options.trustedOrigins,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    telemetry: { enabled: false },
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    plugins: [
      organization({
        sendInvitationEmail: async (data) => {
          const invitation = {
            id: data.id,
            email: data.email,
            organizationName: data.organization.name,
            inviterName: data.inviter.user.name,
          };
          if (options.sendInvitation) await options.sendInvitation(invitation);
          else console.log(`invitation ${data.id} created; no email provider is configured`);
        },
      }),
    ],
    databaseHooks: {
      session: {
        create: {
          // A new session starts in the organisation the person joined first, so someone
          // with one organisation never has to pick it.
          before: async (session) => {
            const [membership] = await db
              .select({ organizationId: schema.member.organizationId })
              .from(schema.member)
              .where(eq(schema.member.userId, session.userId))
              .orderBy(schema.member.createdAt)
              .limit(1);
            return {
              data: { ...session, activeOrganizationId: membership?.organizationId ?? null },
            };
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

export interface Member {
  userId: string;
  organizationId: string;
  role: string;
}

export type Authentication =
  | { ok: true; member: Member }
  | { ok: false; reason: "signed_out" | "no_organization" };

/**
 * Works out who is asking and which organisation they are acting for, from the request's
 * session cookie. Membership is read from the database on every request, so removing
 * someone from an organisation takes effect at once, whatever their session still says.
 */
export async function authenticate(auth: Auth, db: Db, headers: Headers): Promise<Authentication> {
  const found = await auth.api.getSession({ headers });
  if (!found) return { ok: false, reason: "signed_out" };
  const organizationId = found.session.activeOrganizationId;
  if (!organizationId) return { ok: false, reason: "no_organization" };
  const [membership] = await db
    .select({ role: schema.member.role })
    .from(schema.member)
    .where(
      and(
        eq(schema.member.userId, found.user.id),
        eq(schema.member.organizationId, organizationId),
      ),
    );
  if (!membership) return { ok: false, reason: "no_organization" };
  return { ok: true, member: { userId: found.user.id, organizationId, role: membership.role } };
}
