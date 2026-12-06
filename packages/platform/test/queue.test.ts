import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  cancelJob,
  claimJob,
  completeJob,
  createWorker,
  type Db,
  type EnqueueInput,
  enqueueJob,
  extendLease,
  failJob,
  type Job,
  PermanentJobError,
  releaseJob,
  schema,
  withOrganization,
} from "../src/index.ts";
import { openTestDatabase, seedOrganization, type TestDatabase } from "../src/testing.ts";

let database: TestDatabase;
let db: Db;
let organizationId: string;

const enqueue = (input: Partial<EnqueueInput> = {}) =>
  withOrganization(db, organizationId, (tenant) => enqueueJob(tenant, { type: "test", ...input }));

const reload = async (jobId: string): Promise<Job> => {
  const [job] = await db.select().from(schema.jobs).where(eq(schema.jobs.id, jobId));
  if (!job) throw new Error("job vanished");
  return job;
};

const claim = (workerId: string, leaseMs = 60_000, types?: string[]) =>
  claimJob(db, { workerId, leaseMs, types });

/** Makes a running job look as if its worker died a minute ago. */
const expireLease = (jobId: string) =>
  db.execute(sql`update jobs set locked_until = now() - interval '1 minute' where id = ${jobId}`);

const makeDue = (jobId: string) =>
  db.execute(sql`update jobs set run_at = now() where id = ${jobId}`);

beforeAll(async () => {
  database = await openTestDatabase();
  db = database.db;
  organizationId = (await seedOrganization(db, "Queue")).organizationId;
});

beforeEach(() => db.delete(schema.jobs));

afterAll(() => database.close());

describe("claiming", () => {
  it("hands out the oldest due job, once", async () => {
    const first = await enqueue({ payload: { n: 1 } });
    await enqueue({ payload: { n: 2 } });
    const claimed = await claim("w1");
    expect(claimed).toMatchObject({
      id: first.id,
      status: "running",
      attempts: 1,
      lockedBy: "w1",
      payload: { n: 1 },
    });
    expect(claimed?.startedAt).toBeInstanceOf(Date);
    expect((await claim("w2"))?.payload).toEqual({ n: 2 });
    expect(await claim("w3")).toBeNull();
  });

  it("gives every job to exactly one of many workers asking at once", async () => {
    const queued = await Promise.all(Array.from({ length: 12 }, () => enqueue()));
    const claims = await Promise.all(Array.from({ length: 30 }, (_, i) => claim(`w${i}`)));
    const taken = claims.filter((job): job is Job => job !== null).map((job) => job.id);
    expect(new Set(taken).size).toBe(taken.length);
    // A server may skip a job another worker has just locked, so a busy round can come up
    // short; it must never hand a job out twice. Whatever was missed is there next round.
    while (taken.length < queued.length) {
      const next = await claim("late");
      expect(next).not.toBeNull();
      taken.push((next as Job).id);
    }
    expect(new Set(taken)).toEqual(new Set(queued.map((job) => job.id)));
    expect(await claim("late")).toBeNull();
  });

  it("leaves a job alone until its time comes", async () => {
    const job = await enqueue({ runAt: new Date(Date.now() + 60 * 60_000) });
    expect(await claim("w1")).toBeNull();
    await makeDue(job.id);
    expect((await claim("w1"))?.id).toBe(job.id);
  });

  it("only takes the job types it was asked for", async () => {
    await enqueue({ type: "other" });
    const mine = await enqueue({ type: "mine" });
    expect((await claim("w1", 60_000, ["mine"]))?.id).toBe(mine.id);
    expect(await claim("w1", 60_000, ["mine"])).toBeNull();
  });

  it("does not hand out cancelled jobs", async () => {
    const job = await enqueue();
    const cancelled = await withOrganization(db, organizationId, (t) => cancelJob(t, job.id));
    expect(cancelled?.status).toBe("cancelled");
    expect(await claim("w1")).toBeNull();
  });
});

describe("finishing and retrying", () => {
  it("stores the result of a job that succeeds", async () => {
    const job = await enqueue();
    await claim("w1");
    expect(await completeJob(db, job.id, "w1", { kitId: "k" })).toBe(true);
    expect(await reload(job.id)).toMatchObject({
      status: "succeeded",
      result: { kitId: "k" },
      lockedBy: null,
      lockedUntil: null,
    });
  });

  it("puts a failed job back with a delay, then gives up at the last attempt", async () => {
    const job = await enqueue({ maxAttempts: 2 });
    await claim("w1");
    const failure = { message: "boom", retry: true, retryInMs: 30_000 };
    expect(await failJob(db, job.id, "w1", failure)).toBe("retrying");
    const waiting = await reload(job.id);
    expect(waiting).toMatchObject({ status: "queued", attempts: 1, lastError: "boom" });
    expect(waiting.runAt.getTime()).toBeGreaterThan(Date.now() + 20_000);
    expect(await claim("w1")).toBeNull();

    await makeDue(job.id);
    expect((await claim("w2"))?.attempts).toBe(2);
    expect(await failJob(db, job.id, "w2", { ...failure, message: "boom again" })).toBe("failed");
    const failed = await reload(job.id);
    expect(failed).toMatchObject({ status: "failed", attempts: 2, lastError: "boom again" });
    expect(failed.finishedAt).toBeInstanceOf(Date);
    expect(await claim("w3")).toBeNull();
  });

  it("fails at once when retrying cannot help", async () => {
    const job = await enqueue({ maxAttempts: 5 });
    await claim("w1");
    expect(await failJob(db, job.id, "w1", { message: "bad", retry: false, retryInMs: 0 })).toBe(
      "failed",
    );
    expect((await reload(job.id)).status).toBe("failed");
  });
});

describe("workers that die or lose their claim", () => {
  it("keeps a job with its worker while the lease is renewed", async () => {
    const job = await enqueue();
    await claim("w1", 60_000);
    expect(await extendLease(db, job.id, "w1", 60_000)).toBe(true);
    expect(await claim("w2")).toBeNull();
  });

  it("gives an abandoned job to another worker, which continues it", async () => {
    const job = await enqueue();
    const first = await claim("w1");
    await expireLease(job.id);
    const second = await claim("w2");
    expect(second).toMatchObject({ id: job.id, attempts: 2, lockedBy: "w2" });
    expect(second?.startedAt).toEqual(first?.startedAt);
    // The first worker comes back to life: nothing it does now may touch the job.
    expect(await extendLease(db, job.id, "w1", 60_000)).toBe(false);
    expect(await completeJob(db, job.id, "w1", { late: true })).toBe(false);
    expect(await failJob(db, job.id, "w1", { message: "x", retry: true, retryInMs: 0 })).toBe(
      "lost",
    );
    expect(await reload(job.id)).toMatchObject({ status: "running", lockedBy: "w2", result: null });
  });

  it("fails a job abandoned on its last attempt instead of running it for ever", async () => {
    const job = await enqueue({ maxAttempts: 1 });
    await claim("w1");
    await expireLease(job.id);
    expect(await claim("w2")).toBeNull();
    const failed = await reload(job.id);
    expect(failed.status).toBe("failed");
    expect(failed.lastError).toContain("stopped responding");
  });

  it("hands a job back at shutdown without spending an attempt", async () => {
    const job = await enqueue();
    await claim("w1");
    await releaseJob(db, job.id, "w1");
    expect(await reload(job.id)).toMatchObject({ status: "queued", attempts: 0, lockedBy: null });
    expect((await claim("w2"))?.attempts).toBe(1);
  });
});

describe("the worker", () => {
  const quiet = { pollMs: 5, retryDelayMs: () => 0 };

  it("runs a job through its handler and stores what it returns", async () => {
    const job = await enqueue({ payload: { name: "x" } });
    const worker = createWorker({
      db,
      ...quiet,
      handlers: {
        test: async (claimed, context) => {
          await context.progress("half-way");
          return { echoed: claimed.payload.name };
        },
      },
    });
    expect(await worker.runOne()).toBe(true);
    expect(await reload(job.id)).toMatchObject({
      status: "succeeded",
      result: { echoed: "x" },
      progress: "half-way",
    });
    expect(await worker.runOne()).toBe(false);
  });

  it("retries a handler that throws, and the retry sees the attempt number", async () => {
    const job = await enqueue();
    const seen: number[] = [];
    const worker = createWorker({
      db,
      ...quiet,
      handlers: {
        test: async (claimed) => {
          seen.push(claimed.attempts);
          if (claimed.attempts < 3) throw new Error(`attempt ${claimed.attempts} failed`);
          return { ok: true };
        },
      },
    });
    while (await worker.runOne()) {
      // Run until the queue is empty.
    }
    expect(seen).toEqual([1, 2, 3]);
    expect(await reload(job.id)).toMatchObject({
      status: "succeeded",
      attempts: 3,
      lastError: null,
    });
  });

  it("does not retry a permanent failure, or a job type it has no handler for", async () => {
    const bad = await enqueue();
    const worker = createWorker({
      db,
      ...quiet,
      handlers: {
        test: async () => {
          throw new PermanentJobError("that address is not a website");
        },
      },
    });
    await worker.runOne();
    expect(await reload(bad.id)).toMatchObject({
      status: "failed",
      attempts: 1,
      lastError: "that address is not a website",
    });
    const unknown = await enqueue({ type: "nobody-handles-this" });
    expect(await worker.runOne()).toBe(false);
    expect((await reload(unknown.id)).status).toBe("queued");
  });

  it("works through a queue several jobs at a time and stops cleanly", async () => {
    const queued = await Promise.all(Array.from({ length: 6 }, () => enqueue()));
    let running = 0;
    let most = 0;
    const worker = createWorker({
      db,
      ...quiet,
      concurrency: 3,
      handlers: {
        test: async () => {
          running += 1;
          most = Math.max(most, running);
          await new Promise((resolve) => setTimeout(resolve, 20));
          running -= 1;
          return {};
        },
      },
    });
    worker.start();
    await expect
      .poll(async () => (await Promise.all(queued.map((j) => reload(j.id)))).map((j) => j.status), {
        timeout: 5000,
      })
      .toEqual(Array(6).fill("succeeded"));
    await worker.stop();
    expect(most).toBeGreaterThan(1);
    expect(most).toBeLessThanOrEqual(3);
  });

  it("hands back the job in flight when told to stop", async () => {
    const job = await enqueue();
    let started!: () => void;
    const running = new Promise<void>((resolve) => {
      started = resolve;
    });
    let aborted = false;
    const worker = createWorker({
      db,
      ...quiet,
      handlers: {
        test: (_, context) =>
          new Promise((_resolve, reject) => {
            started();
            context.signal.addEventListener("abort", () => {
              aborted = true;
              reject(new Error("interrupted"));
            });
          }),
      },
    });
    worker.start();
    await running;
    await worker.stop();
    expect(aborted).toBe(true);
    expect(await reload(job.id)).toMatchObject({ status: "queued", attempts: 0, lastError: null });
  });
});
