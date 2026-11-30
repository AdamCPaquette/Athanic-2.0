import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

export interface SpendEntry {
  at: string;
  kind: "image" | "model";
  model: string;
  /** Dollars actually billed to an API key. */
  usd: number;
  /** List-price value of work done on the subscription seat. Tracked, not billed. */
  seatUsd?: number;
  label?: string;
  tokens?: Record<string, number>;
}

/** Root for caches and the spend ledger. One per checkout, shared by every run. */
export function cacheRoot(): string {
  const root = process.env.ATHANIC_CACHE ?? path.resolve(import.meta.dirname, "../../../.cache");
  mkdirSync(root, { recursive: true });
  return root;
}

const ledgerFile = () => path.join(cacheRoot(), "spend.jsonl");

export function readSpend(): SpendEntry[] {
  if (!existsSync(ledgerFile())) return [];
  return readFileSync(ledgerFile(), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as SpendEntry);
}

export function totalBilledUsd(): number {
  return readSpend().reduce((sum, e) => sum + e.usd, 0);
}

export function recordSpend(entry: Omit<SpendEntry, "at">): void {
  appendFileSync(ledgerFile(), `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
}

/** Hard ceiling on billed spend. Work stops here rather than drifting past it. */
export function billedCeilingUsd(): number {
  return Number(process.env.ATHANIC_SPEND_CEILING_USD ?? 100);
}

export function assertUnderCeiling(nextUsd = 0): void {
  const total = totalBilledUsd();
  if (total + nextUsd > billedCeilingUsd()) {
    throw new Error(
      `Spend ceiling reached: $${total.toFixed(2)} billed of $${billedCeilingUsd()} allowed.`,
    );
  }
}
