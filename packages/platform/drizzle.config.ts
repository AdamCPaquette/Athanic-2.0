import { defineConfig } from "drizzle-kit";

// Used only to generate migrations (`pnpm --filter @athanic/platform db:generate`), which
// needs no database. Migrations are applied by src/db/migrate.ts.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./migrations",
});
