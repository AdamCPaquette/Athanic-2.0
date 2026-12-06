import { readSpend } from "@athanic/engine";
import { type Db, type Job, recordSpend, withOrganization } from "@athanic/platform";

/** Every agent run and image made for a job is logged by the engine under this label. */
export const jobLabel = (job: Pick<Job, "id">) => `job-${job.id}`;

/**
 * Copies what a job has cost so far from the engine's ledger into its organisation's spend
 * records. Called after every attempt, failed ones included, because a failed attempt was
 * still paid for. Copying is keyed by ledger line, so calling it again adds nothing.
 */
export async function recordJobSpend(db: Db, job: Job): Promise<number> {
  const label = jobLabel(job);
  const mine = readSpend().filter((entry) => entry.label?.includes(label));
  if (!mine.length) return 0;
  return withOrganization(db, job.organizationId, (tenant) => recordSpend(tenant, job.id, mine));
}
