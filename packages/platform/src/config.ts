import path from "node:path";
import { LocalDiskStore } from "./storage/local.ts";
import { S3Store } from "./storage/s3.ts";
import type { ObjectStore } from "./storage/store.ts";

type Env = Record<string, string | undefined>;

/** Reads a required setting, failing with its name (never its value) when it is missing. */
export function requireEnv(name: string, env: Env = process.env): string {
  const value = env[name];
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

/**
 * Chooses where files are kept. With `S3_BUCKET` set it is that S3-compatible bucket and the
 * other four `S3_*` settings are required. Otherwise it is a local directory, which is
 * refused in production unless `ATHANIC_STORAGE_DIR` names it on purpose, because a
 * container's own disk is lost on every deploy.
 */
export function storeFromEnv(env: Env = process.env): ObjectStore {
  if (env.S3_BUCKET) {
    return new S3Store({
      bucket: env.S3_BUCKET,
      endpoint: requireEnv("S3_ENDPOINT", env),
      region: env.S3_REGION ?? "auto",
      accessKeyId: requireEnv("S3_ACCESS_KEY_ID", env),
      secretAccessKey: requireEnv("S3_SECRET_ACCESS_KEY", env),
      forcePathStyle: env.S3_FORCE_PATH_STYLE === "true",
    });
  }
  if (env.ATHANIC_STORAGE_DIR) return new LocalDiskStore(env.ATHANIC_STORAGE_DIR);
  if (env.NODE_ENV === "production") {
    throw new Error("No file storage is configured: set S3_BUCKET or ATHANIC_STORAGE_DIR.");
  }
  return new LocalDiskStore(path.resolve(".data/storage"));
}
