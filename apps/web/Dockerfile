# The web service: the Next.js app, which for now is the API and a placeholder page.
#
# UNVERIFIED: this file has never been built. It was written where no Docker daemon was
# available. The commands in it (install, build, start the standalone server) were each run
# by hand outside a container and worked; the image itself is untested.
#
# Build from the repository root:  docker build -f apps/web/Dockerfile .

FROM node:22-bookworm-slim AS build
WORKDIR /repo
RUN npm install -g pnpm@10.28.0
COPY . .
# Only what the web app needs: itself and the workspace packages it depends on.
RUN pnpm install --frozen-lockfile --filter "@athanic/web..."
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @athanic/web build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# The standalone server listens on $PORT, which the platform sets; it must accept
# connections from outside the container, not only from itself.
ENV HOSTNAME=0.0.0.0
COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static ./apps/web/.next/static
USER node
CMD ["node", "apps/web/server.js"]
