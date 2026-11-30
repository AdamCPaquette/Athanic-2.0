# Athanic 2.0

An ESP-neutral web app for agentic, on-brand email campaign creation: brief an agent, get a designed email with generated imagery and reusable sections, deliver it to your ESP.

This is a ground-up rebuild of Cinder on Railway. The plan, roadmap and recorded decisions are in [docs/PLAN.md](docs/PLAN.md); the reasons behind non-obvious choices are in [docs/DECISIONS.md](docs/DECISIONS.md).

**Current stage:** V0 — proving the design engine and its benchmark before any app is built.

## Layout

| Path | What it is |
|---|---|
| `packages/engine` | The design engine: the designer's prompts, the email compiler, rendering and floor checks, image generation, the section library, and the agent runner |
| `bench` | The benchmark: six real brands, twelve briefs, the run and judge commands, and the founder's blind review page |
| `docs` | The plan and the decisions log |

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

## Requirements

- Node 22 and pnpm 10.
- The `claude` CLI signed in to a subscription seat. All model work in testing runs there on Opus 5.5; a Claude API key is used only in production.
- `OPENAI_API_KEY` for image generation (in cloud sessions the key is injected by the session proxy).
- Chromium for rendering. Set `ATHANIC_CHROMIUM` to its path if Playwright cannot find one.

Billed spend is capped by `ATHANIC_SPEND_CEILING_USD` (default 100) and logged to `.cache/spend.jsonl` along with the list-price value of seat usage.
