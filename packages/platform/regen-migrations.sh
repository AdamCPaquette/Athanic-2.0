#!/bin/sh
# Rebuilds the migration set from scratch. Only for use before the first deploy: once a
# database has run these, new changes are added with `pnpm db:generate` instead.
set -e
cd "$(dirname "$0")"
KEEP="$(mktemp -d)"
cp migrations/0000_app_role.sql migrations/0002_grants.sql "$KEEP"/
rm -rf migrations
npx drizzle-kit generate --custom --name=app_role >/dev/null
npx drizzle-kit generate --name=schema >/dev/null
npx drizzle-kit generate --custom --name=grants >/dev/null
cp "$KEEP"/0000_app_role.sql "$KEEP"/0002_grants.sql migrations/
ls migrations
