# Athanic 2.0

An ESP-neutral web app for agentic, on-brand email campaign creation: brief an agent, get a designed email with generated imagery and reusable sections, deliver it to your ESP.

This is a ground-up rebuild of Cinder on Railway. The plan, roadmap and recorded decisions are in [docs/PLAN.md](docs/PLAN.md); the reasons behind non-obvious choices are in [docs/DECISIONS.md](docs/DECISIONS.md).

**Current stage:** V0 — proving the design engine and its benchmark. The app's backend foundation (no screens) is in place alongside it.

## Layout

| Path | What it is |
|---|---|
| `packages/engine` | The design engine: the designer's prompts, the email compiler, rendering and floor checks, image generation, the section library, the agent runner, and brand intake (capturing a brand's site and writing its kit) |
| `packages/platform` | The app's backend: the database schema and migrations, sign-in and organisations, the job queue, file storage, and the API's endpoints |
| `apps/web` | The Next.js app. For now it is the API routes and a placeholder page; there are no screens |
| `apps/worker` | The worker service: takes jobs from the queue and runs them (brand intake, and a first wiring of email design) |
| `bench` | The benchmark: six real brands, twelve briefs, the run and judge commands, and the founder's blind review page |
| `docs` | The plan and the decisions log |
| `.railway` | The Railway project definition for the web service, the worker, Postgres and the file bucket (never yet applied) |

## Commands

```bash
pnpm install
pnpm check                      # lint, typecheck, unit tests

pnpm bench fetch                # download the real emails and brand assets (never committed)
pnpm bench run --name <run> --cases smoke          # design the four-case smoke set
pnpm bench run --name <run> --mode library         # bespoke | hybrid | library
pnpm bench judge <run>                             # blind pairwise against the real emails
pnpm bench judge <run> --against <other-run>       # or against another run
pnpm bench sheet <run> [other-run]                 # side-by-side images for review by eye
pnpm bench review <run>                            # the founder's blind review page
```

A designer working directory can be rendered by hand with `packages/engine/bin/athanic render`.

## The app's backend

The backend exists without any screens: a database, sign-in with organisations, a job queue with a worker, file storage and an HTTP API. The screens are separate work.

```bash
pnpm db:migrate                 # bring the database in DATABASE_URL up to date
pnpm web                        # the API, in development mode, on http://localhost:3000
pnpm worker                     # the worker: takes jobs from the queue and runs them
pnpm db:generate                # after changing the schema: write the next migration
```

Locally these need a Postgres 16 or later and three settings: `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`. Without bucket settings, files go to `.data/storage`.

**Accounts and tenancy.** Sign-in is Better Auth, stored in the same Postgres. A customer account is a Better Auth *organisation*, and every row a customer owns carries its `organization_id`. The database enforces the separation, not the application: all work on a customer's behalf runs inside `withOrganization`, a transaction that switches to a database role (`athanic_app`) that can only see rows belonging to the organisation named for that transaction. Sign-in, the queue's bookkeeping and migrations use the connection's own role and are the only code that can see across organisations.

**Jobs.** Long work is a row in the `jobs` table. The worker claims one at a time with `FOR UPDATE SKIP LOCKED`, holds it on a lease it keeps renewing, retries failures with a growing delay, and hands its jobs back when it is told to stop. Each job works in its own directory under `ATHANIC_WORK_DIR`, named after the job, so an interrupted job continues from the files it already made.

**The API.** Every endpoint is a function in `packages/platform/src/http/api.ts`; the files under `apps/web/src/app/api` only mount them. Sign-up, sign-in and organisations are Better Auth's own routes under `/api/auth`.

| Route | What it does |
|---|---|
| `GET /api/health` | Whether the service and its database are up |
| `GET, POST /api/brands` | List the organisation's brands; add one |
| `GET, PATCH, DELETE /api/brands/:brandId` | One brand |
| `POST /api/brands/:brandId/intake` | Queue a brand intake: capture the brand's site and draft its kit |
| `GET /api/brands/:brandId/kits` | The brand's kits, every version |
| `GET, POST /api/brands/:brandId/assets` | The brand's files; upload an image |
| `GET /api/brands/:brandId/jobs` | The brand's jobs |
| `GET, PATCH /api/kits/:kitId` | One kit; edit it while it is a draft |
| `POST /api/kits/:kitId/approve` | Approve a draft, replacing the approved kit before it |
| `POST /api/kits/:kitId/revise` | Start a new draft from an existing kit |
| `GET, DELETE /api/assets/:assetId` | A file's bytes, for signed-in members of its organisation only; remove it |
| `GET /api/jobs/:jobId` | One job's status, progress and result |
| `GET /api/spend` | What the organisation's jobs have cost |

### Settings

All configuration is environment variables. None has a value in this repository.

| Variable | Used by | What it is |
|---|---|---|
| `DATABASE_URL` | web, worker, migrations | The Postgres connection. Its role must own the tables (on Railway, the default one does) |
| `BETTER_AUTH_SECRET` | web | Signs sessions. 32 or more random characters |
| `BETTER_AUTH_URL` | web | The address the app is served at, for example `https://app.example.com` |
| `ATHANIC_TRUSTED_ORIGINS` | web | Optional. Other addresses allowed to call the API from a browser, separated by commas |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | web, worker | The S3-compatible bucket files are kept in. Setting `S3_BUCKET` makes the other three required |
| `S3_REGION` | web, worker | Optional. Defaults to `auto` |
| `S3_FORCE_PATH_STYLE` | web, worker | Optional. `true` for stores that need the bucket in the path rather than the host name |
| `ATHANIC_STORAGE_DIR` | web, worker | A directory to keep files in instead of a bucket. In production one of this or `S3_BUCKET` must be set |
| `ATHANIC_WORK_DIR` | worker | Where jobs keep their working files. Defaults to `.data/work`. It must outlive a restart for interrupted jobs to resume |
| `ATHANIC_CACHE` | worker | Where the engine keeps its spend ledger and run traces. Defaults to `.cache` |
| `WORKER_CONCURRENCY` | worker | Optional. How many jobs one worker runs at once. Defaults to 2 |
| `ATHANIC_MODEL` | worker | Optional. The model agents run on, in place of the engine's default |
| `ANTHROPIC_API_KEY` | worker | In production, what the `claude` command-line tool bills model work to. Not needed where that tool is signed in to a seat |
| `OPENAI_API_KEY` | worker | Image generation, used by design jobs |
| `PORT`, `HOSTNAME` | web | Where the built server listens. The platform sets `PORT` |
| `TEST_DATABASE_URL` | tests | Optional. Runs the database tests on a real Postgres server instead of the in-process one |

### Tests

`pnpm check` needs no outside services: the database tests run on PGlite (Postgres compiled to run inside the test process), the bucket is a small stand-in server, and the model, the browser and the designer are replaced by fakes. PGlite has a single connection, so the test that two workers never take the same job only proves something on a real server:

```bash
TEST_DATABASE_URL=postgres://postgres@127.0.0.1:5432/postgres pnpm test
```

Each test file creates a database of its own on that server and drops it afterwards.

### Deployment

`.railway/railway.ts` describes the Railway project and `apps/web/Dockerfile` and `apps/worker/Dockerfile` build the two services. **None of the three has been run**: the images have never been built and the project definition has never been planned or applied. Treat them as a first draft to be proven on the first deploy.

## Requirements

- Node 22 and pnpm 10.
- The `claude` CLI signed in to a subscription seat. All model work in testing runs there on Opus 5.5; a Claude API key is used only in production.
- `OPENAI_API_KEY` for image generation (in cloud sessions the key is injected by the session proxy).
- Chromium for rendering. Set `ATHANIC_CHROMIUM` to its path if Playwright cannot find one.

Billed spend is capped by `ATHANIC_SPEND_CEILING_USD` (default 100) and logged to `.cache/spend.jsonl` along with the list-price value of seat usage.
