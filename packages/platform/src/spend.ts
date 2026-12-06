import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Tenant } from "./db/client.ts";
import { spendRecords } from "./db/schema.ts";

/** One line of the engine's spend ledger. */
export interface LedgerEntry {
  at: string;
  kind: "image" | "model";
  model: string;
  /** Dollars billed to an API key. */
  usd: number;
  /** List-price value of work done on a subscription seat; tracked, not billed. */
  seatUsd?: number;
  label?: string;
  tokens?: Record<string, number>;
}

/**
 * Copies ledger lines into an organisation's spend records. Each line is keyed by its
 * content, so copying the same lines again (after a retry, say) adds nothing.
 */
export async function recordSpend(
  tenant: Tenant,
  jobId: string | undefined,
  entries: LedgerEntry[],
): Promise<number> {
  if (!entries.length) return 0;
  const added = await tenant.tx
    .insert(spendRecords)
    .values(
      entries.map((entry) => ({
        organizationId: tenant.organizationId,
        jobId,
        kind: entry.kind,
        model: entry.model,
        usd: entry.usd,
        seatUsd: entry.seatUsd,
        label: entry.label,
        tokens: entry.tokens,
        occurredAt: new Date(entry.at),
        entryKey: createHash("sha256")
          .update(`${tenant.organizationId}\n${JSON.stringify(entry)}`)
          .digest("hex"),
      })),
    )
    .onConflictDoNothing({ target: spendRecords.entryKey })
    .returning({ id: spendRecords.id });
  return added.length;
}

/** What an organisation has spent in total. */
export async function totalSpend(tenant: Tenant): Promise<{ usd: number; seatUsd: number }> {
  const [total] = await tenant.tx
    .select({
      usd: sql<string>`coalesce(sum(${spendRecords.usd}), 0)`,
      seatUsd: sql<string>`coalesce(sum(${spendRecords.seatUsd}), 0)`,
    })
    .from(spendRecords);
  return { usd: Number(total?.usd ?? 0), seatUsd: Number(total?.seatUsd ?? 0) };
}
