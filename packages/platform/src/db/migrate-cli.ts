import { migrateDatabase } from "./migrate.ts";

// Run before each deploy goes live: `pnpm --filter @athanic/platform db:migrate`.
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
await migrateDatabase(url);
console.log("Migrations applied.");
