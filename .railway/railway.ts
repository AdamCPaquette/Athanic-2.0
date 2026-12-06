import {
  bucket,
  defineRailway,
  github,
  postgres,
  preserve,
  project,
  ref,
  service,
  volume,
} from "railway/iac";

// The Railway project: Postgres, a private bucket, the web service and the worker.
//
// UNVERIFIED: this file type-checks against the `railway` package and follows Railway's
// Infrastructure as Code documentation as of December 2026, but it has never been planned or
// applied: no Railway project or credentials existed when it was written. Run
// `railway config plan` and read the plan before the first `railway config apply`.
// Railway's older railway.json / railway.toml files are deprecated, which is why this is
// not one of those.
//
// Three values are secrets and are never written here. `preserve()` means "keep whatever
// is set on the service": set them once in the Railway dashboard.
//   web:    BETTER_AUTH_SECRET  (32 or more random characters)
//   worker: ANTHROPIC_API_KEY, OPENAI_API_KEY

const SOURCE = github("AdamCPaquette/Athanic-2.0", { branch: "main" });

export default defineRailway(() => {
  const db = postgres("postgres");
  const files = bucket("files");

  // Both services read and write the same database and the same bucket.
  const shared = {
    DATABASE_URL: db.env.DATABASE_URL,
    S3_BUCKET: ref(files, "BUCKET"),
    S3_ENDPOINT: ref(files, "ENDPOINT"),
    S3_REGION: ref(files, "REGION"),
    S3_ACCESS_KEY_ID: ref(files, "ACCESS_KEY_ID"),
    S3_SECRET_ACCESS_KEY: ref(files, "SECRET_ACCESS_KEY"),
  };

  const web = service("web", {
    source: SOURCE,
    build: { builder: "DOCKERFILE", dockerfilePath: "apps/web/Dockerfile" },
    healthcheck: "/api/health",
    healthcheckTimeout: 120,
    deploy: { restartPolicyType: "ON_FAILURE" },
    env: {
      ...shared,
      BETTER_AUTH_SECRET: preserve(),
      // The service's own public address. A custom domain replaces this value.
      // biome-ignore lint/suspicious/noTemplateCurlyInString: Railway fills this in, not JavaScript
      BETTER_AUTH_URL: "https://${{RAILWAY_PUBLIC_DOMAIN}}",
    },
  });

  const worker = service("worker", {
    source: SOURCE,
    build: { builder: "DOCKERFILE", dockerfilePath: "apps/worker/Dockerfile" },
    // Migrations run here, from the image that carries them, before the new worker starts.
    // The web service deploys alongside and does not wait for this, so a migration must be
    // one the previous version of the web code can run against.
    preDeploy: "pnpm --filter @athanic/platform db:migrate",
    deploy: {
      restartPolicyType: "ALWAYS",
      // Time for the worker to hand its jobs back to the queue when a deploy replaces it.
      drainingSeconds: 30,
    },
    volumeMounts: { "/data": volume("worker-data", { sizeMB: 20_000 }) },
    env: {
      ...shared,
      ANTHROPIC_API_KEY: preserve(),
      OPENAI_API_KEY: preserve(),
      WORKER_CONCURRENCY: "2",
    },
  });

  return project("athanic", { resources: [db, files, web, worker] });
});
