import { randomUUID } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import type { Db, Tenant } from "./db/client.ts";
import { jobs } from "./db/schema.ts";

export type Job = typeof jobs.$inferSelect;

/** The kinds of job the app queues. The worker has a handler for each. */
export const JOB_TYPES = {
  /** From a brand's website address to a draft brand kit. */
  brandIntake: "brand.intake",
  /** From a brief to a designed email. */
  emailDesign: "email.design",
} as const;

export interface EnqueueInput {
  type: string;
  payload?: Record<string, unknown>;
  brandId?: string;
  /** How many times a worker may start the job before it is given up on. */
  maxAttempts?: number;
  runAt?: Date;
  createdByUserId?: string;
}

/** Adds a job to the queue for this organisation. */
export async function enqueueJob(tenant: Tenant, input: EnqueueInput): Promise<Job> {
  const [job] = await tenant.tx
    .insert(jobs)
    .values({
      organizationId: tenant.organizationId,
      type: input.type,
      payload: input.payload ?? {},
      brandId: input.brandId,
      maxAttempts: input.maxAttempts,
      runAt: input.runAt,
      createdByUserId: input.createdByUserId,
    })
    .returning();
  if (!job) throw new Error("enqueue returned no row");
  return job;
}

export async function getJob(tenant: Tenant, jobId: string): Promise<Job | undefined> {
  const [job] = await tenant.tx.select().from(jobs).where(eq(jobs.id, jobId));
  return job;
}

export function listJobs(tenant: Tenant, filter: { brandId?: string } = {}): Promise<Job[]> {
  return tenant.tx
    .select()
    .from(jobs)
    .where(filter.brandId ? eq(jobs.brandId, filter.brandId) : undefined)
    .orderBy(desc(jobs.createdAt))
    .limit(100);
}

/** Cancels a job that has not started. A running job is left to finish. */
export async function cancelJob(tenant: Tenant, jobId: string): Promise<Job | undefined> {
  const [job] = await tenant.tx
    .update(jobs)
    .set({ status: "cancelled", finishedAt: sql`now()` })
    .where(and(eq(jobs.id, jobId), eq(jobs.status, "queued")))
    .returning();
  return job;
}

// Everything below is the worker's side of the queue. It runs on an unconfined handle,
// because a worker serves every organisation.

const ABANDONED = "The worker running this job stopped responding.";

/**
 * Takes the next job that is due, or returns null. Safe to call from any number of workers
 * at once: the row is locked as it is chosen and other callers skip a locked row instead of
 * waiting for it, so no two workers are handed the same job.
 *
 * A job is due when it is queued and its time has come, or when it is marked running but its
 * worker's lease has run out, which means the worker died. Such a job is taken again while
 * it has attempts left and failed when it has none.
 */
export async function claimJob(
  db: Db,
  options: { workerId: string; leaseMs: number; types?: string[] },
): Promise<Job | null> {
  await db
    .update(jobs)
    .set({
      status: "failed",
      finishedAt: sql`now()`,
      lockedBy: null,
      lockedUntil: null,
      lastError: sql`coalesce(${jobs.lastError}, ${ABANDONED})`,
    })
    .where(
      sql`${jobs.status} = 'running' and ${jobs.lockedUntil} < now() and ${jobs.attempts} >= ${jobs.maxAttempts}`,
    );
  const ofType = options.types?.length
    ? sql`type in (${sql.join(
        options.types.map((type) => sql`${type}`),
        sql`, `,
      )}) and`
    : sql``;
  // The inner select is a scalar subquery, so it runs once and locks exactly one row.
  const [job] = await db
    .update(jobs)
    .set({
      status: "running",
      attempts: sql`${jobs.attempts} + 1`,
      lockedBy: options.workerId,
      lockedUntil: leaseEnd(options.leaseMs),
      startedAt: sql`coalesce(${jobs.startedAt}, now())`,
      finishedAt: null,
    })
    .where(
      sql`${jobs.id} = (
        select id from jobs
        where ${ofType} (
          (status = 'queued' and run_at <= now())
          or (status = 'running' and locked_until < now() and attempts < max_attempts)
        )
        order by run_at, created_at
        for update skip locked
        limit 1
      )`,
    )
    .returning();
  return job ?? null;
}

const leaseEnd = (leaseMs: number) => sql`now() + ${leaseMs / 1000} * interval '1 second'`;

/** A worker may only change a job it still holds. */
const heldBy = (jobId: string, workerId: string) =>
  and(eq(jobs.id, jobId), eq(jobs.status, "running"), eq(jobs.lockedBy, workerId));

/** Extends the lease on a running job. False means the job is no longer this worker's. */
export async function extendLease(
  db: Db,
  jobId: string,
  workerId: string,
  leaseMs: number,
): Promise<boolean> {
  const held = await db
    .update(jobs)
    .set({ lockedUntil: leaseEnd(leaseMs) })
    .where(heldBy(jobId, workerId))
    .returning({ id: jobs.id });
  return held.length > 0;
}

export async function reportProgress(
  db: Db,
  jobId: string,
  workerId: string,
  progress: string,
): Promise<void> {
  await db
    .update(jobs)
    .set({ progress: progress.slice(0, 500) })
    .where(heldBy(jobId, workerId));
}

export async function completeJob(
  db: Db,
  jobId: string,
  workerId: string,
  result: Record<string, unknown>,
): Promise<boolean> {
  const done = await db
    .update(jobs)
    .set({
      status: "succeeded",
      result,
      lastError: null,
      lockedBy: null,
      lockedUntil: null,
      finishedAt: sql`now()`,
    })
    .where(heldBy(jobId, workerId))
    .returning({ id: jobs.id });
  return done.length > 0;
}

/**
 * Records a failed attempt. The job goes back on the queue after `retryInMs` if it has
 * attempts left and the failure is worth retrying; otherwise it is failed for good.
 */
export async function failJob(
  db: Db,
  jobId: string,
  workerId: string,
  failure: { message: string; retry: boolean; retryInMs: number },
): Promise<"retrying" | "failed" | "lost"> {
  const retrying = failure.retry ? sql`${jobs.attempts} < ${jobs.maxAttempts}` : sql`false`;
  const [row] = await db
    .update(jobs)
    .set({
      status: sql`case when ${retrying} then 'queued' else 'failed' end`,
      runAt: sql`case when ${retrying} then now() + ${failure.retryInMs / 1000} * interval '1 second' else ${jobs.runAt} end`,
      finishedAt: sql`case when ${retrying} then null else now() end`,
      lastError: failure.message.slice(0, 2000),
      lockedBy: null,
      lockedUntil: null,
    })
    .where(heldBy(jobId, workerId))
    .returning({ status: jobs.status });
  if (!row) return "lost";
  return row.status === "queued" ? "retrying" : "failed";
}

/**
 * Hands a running job back untouched, without counting the attempt. Used when a worker is
 * told to shut down mid-job, so the next worker picks the job up straight away.
 */
export async function releaseJob(db: Db, jobId: string, workerId: string): Promise<void> {
  await db
    .update(jobs)
    .set({
      status: "queued",
      attempts: sql`greatest(${jobs.attempts} - 1, 0)`,
      runAt: sql`now()`,
      lockedBy: null,
      lockedUntil: null,
    })
    .where(heldBy(jobId, workerId));
}

/** A failure that trying again cannot fix, such as input the job can never accept. */
export class PermanentJobError extends Error {}

export interface JobContext {
  /** Aborted when the worker is shutting down or has lost its hold on the job. */
  signal: AbortSignal;
  /** Sets the one-line progress note shown with the job's status. */
  progress(note: string): Promise<void>;
}

/** Does the work of one job type. What it returns is stored as the job's result. */
export type JobHandler = (job: Job, context: JobContext) => Promise<Record<string, unknown>>;

export interface WorkerOptions {
  db: Db;
  handlers: Record<string, JobHandler>;
  workerId?: string;
  /** Jobs run side by side. */
  concurrency?: number;
  /** How long to wait before looking again when the queue is empty. */
  pollMs?: number;
  /** How long a claim holds without being renewed. Renewed at a third of this. */
  leaseMs?: number;
  /** Delay before retry number `attempt`. Defaults to 30s doubling, capped at 15 minutes. */
  retryDelayMs?: (attempt: number) => number;
  log?: (message: string) => void;
}

export interface Worker {
  /** Claims and runs one job to its end. Resolves false when nothing was due. */
  runOne(): Promise<boolean>;
  /** Polls and runs jobs until `stop`. */
  start(): void;
  /** Stops taking jobs and hands back the ones in flight. */
  stop(): Promise<void>;
}

const defaultRetryDelay = (attempt: number) => Math.min(30_000 * 2 ** (attempt - 1), 15 * 60_000);

export function createWorker(options: WorkerOptions): Worker {
  const { db, handlers } = options;
  const workerId = options.workerId ?? `worker-${randomUUID()}`;
  const leaseMs = options.leaseMs ?? 5 * 60_000;
  const pollMs = options.pollMs ?? 2000;
  const concurrency = options.concurrency ?? 1;
  const retryDelayMs = options.retryDelayMs ?? defaultRetryDelay;
  const log = options.log ?? (() => {});
  const inFlight = new Map<string, { abort: AbortController; done: Promise<void> }>();
  let stopping = false;
  let loop: Promise<void> | undefined;
  let wake: (() => void) | undefined;

  async function run(job: Job, abort: AbortController): Promise<void> {
    const handler = handlers[job.type];
    const renew = setInterval(() => {
      extendLease(db, job.id, workerId, leaseMs).then(
        (held) => {
          if (!held) abort.abort(new Error("lease lost"));
        },
        (error) => log(`job ${job.id}: could not renew lease: ${String(error)}`),
      );
    }, leaseMs / 3);
    try {
      if (!handler) throw new PermanentJobError(`No handler for job type "${job.type}"`);
      log(`job ${job.id} (${job.type}) started, attempt ${job.attempts} of ${job.maxAttempts}`);
      const result = await handler(job, {
        signal: abort.signal,
        progress: (note) => reportProgress(db, job.id, workerId, note),
      });
      const kept = await completeJob(db, job.id, workerId, result);
      log(`job ${job.id} ${kept ? "succeeded" : "finished, but its claim had been lost"}`);
    } catch (error) {
      // A job handed back at shutdown is not a failure of the job.
      if (stopping) return;
      const message = error instanceof Error ? error.message : String(error);
      const outcome = await failJob(db, job.id, workerId, {
        message,
        retry: !(error instanceof PermanentJobError),
        retryInMs: retryDelayMs(job.attempts),
      });
      log(`job ${job.id} failed (${outcome}): ${message}`);
    } finally {
      clearInterval(renew);
    }
  }

  async function take(): Promise<boolean> {
    const job = await claimJob(db, { workerId, leaseMs, types: Object.keys(handlers) });
    if (!job) return false;
    const abort = new AbortController();
    const done = run(job, abort).finally(() => {
      inFlight.delete(job.id);
      wake?.();
    });
    inFlight.set(job.id, { abort, done });
    return true;
  }

  const pause = (ms: number) =>
    new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, ms);
      wake = () => {
        clearTimeout(timer);
        resolve();
      };
    });

  return {
    async runOne() {
      const before = new Set(inFlight.keys());
      if (!(await take())) return false;
      const started = [...inFlight.entries()].find(([id]) => !before.has(id));
      await started?.[1].done;
      return true;
    },
    start() {
      if (loop) return;
      loop = (async () => {
        while (!stopping) {
          try {
            if (inFlight.size < concurrency && (await take())) continue;
          } catch (error) {
            log(`could not claim a job: ${String(error)}`);
          }
          await pause(pollMs);
        }
      })();
    },
    async stop() {
      stopping = true;
      wake?.();
      await loop;
      for (const [jobId, { abort }] of inFlight) {
        abort.abort(new Error("worker stopping"));
        await releaseJob(db, jobId, workerId);
      }
    },
  };
}
