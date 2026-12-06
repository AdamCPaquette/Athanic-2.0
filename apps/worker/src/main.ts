import { mkdirSync } from "node:fs";
import path from "node:path";
import { createWorker, openDatabase, requireEnv, storeFromEnv } from "@athanic/platform";
import { createHandlers } from "./handlers.ts";

// The worker: a long-running process that takes jobs from the queue and runs them.

const databaseUrl = requireEnv("DATABASE_URL");
const store = storeFromEnv();
const workRoot = path.resolve(process.env.ATHANIC_WORK_DIR ?? ".data/work");
mkdirSync(workRoot, { recursive: true });

// Agents run as child processes and inherit this process's environment. They read pages
// from the open web, so the settings they have no use for are removed before any starts.
for (const name of [
  "DATABASE_URL",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "BETTER_AUTH_SECRET",
]) {
  delete process.env[name];
}

const database = openDatabase(databaseUrl, { poolSize: 5 });
const worker = createWorker({
  db: database.db,
  handlers: createHandlers({
    db: database.db,
    store,
    workRoot,
    model: process.env.ATHANIC_MODEL,
  }),
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 2),
  log: (message) => console.log(`${new Date().toISOString()} ${message}`),
});

let stopping = false;
async function shutdown(signal: string): Promise<void> {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received: handing back jobs in flight`);
  await worker.stop();
  await database.close();
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

worker.start();
console.log(`worker started; working directory ${workRoot}`);
