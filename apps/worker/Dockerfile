# The worker service: takes jobs from the queue and runs them. It needs Chromium (to capture
# brand sites and render emails) and, for now, the Claude command-line tool, which is what
# the engine's agent runner drives.
#
# UNVERIFIED: this file has never been built. It was written where no Docker daemon was
# available. The worker was run by hand outside a container against a real Postgres; the
# image, and Chromium inside it, are untested.
#
# Build from the repository root:  docker build -f apps/worker/Dockerfile .

# This image carries the Chromium build that playwright-core 1.63.0 expects. Keep the tag in
# step with the playwright-core version in packages/engine/package.json.
FROM mcr.microsoft.com/playwright:v1.63.0-noble
WORKDIR /repo
# The agent runner starts `claude`. With ANTHROPIC_API_KEY set, its usage is billed to that
# key. Whether production keeps this tool or moves to a direct API runner is an open decision.
RUN npm install -g pnpm@10.28.0 @anthropic-ai/claude-code
COPY . .
# The whole workspace, development tools included: the engine's `athanic` command, which
# agents call, runs TypeScript through the copy of tsx installed at the repository root.
RUN pnpm install --frozen-lockfile
ENV NODE_ENV=production
# Job working directories and the spend ledger live on a volume mounted at /data, so a job
# interrupted by a deploy is picked up where it stopped.
ENV ATHANIC_WORK_DIR=/data/work ATHANIC_CACHE=/data/cache
CMD ["pnpm", "--filter", "@athanic/worker", "start"]
