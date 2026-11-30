# Decisions

One short entry per decision that would be expensive to rediscover. Newest first.

## 2026-11-30 — Benchmark material from real brands is fetched, never committed

The repository is public. Real emails, logos and product photos are downloaded on demand from the URLs in `bench/brands/*/sources.json` and are gitignored. Only our own analysis (brand kits, briefs) is committed.

## 2026-11-30 — The judge is the same model family as the designer

Both run on Opus 5.5 on the seat. A model may favour its own output. Two things keep this honest: every comparison against a real email is blind and run in both orderings, and the founder's blind picks at each version measure how well the judge agrees with a human. Judge numbers are not trusted below about 75% agreement.

## 2026-11-30 — The design agent is defined by a contract, not a harness

A design run is a system prompt, a working directory of files and four shell commands (`render`, `image`, `palette`, `crop`). Testing drives Claude through the headless CLI on the subscription seat. Production will call a model API with the same contract, and other models can be compared by writing one more runner.

## 2026-11-30 — Floor checks block; taste never does

Deterministic checks cover only objective defects: overflow, missing images, placeholder text, dead links, contrast, clipping size, layout CSS that mail clients drop. A failing check is reported to the designer to repair. No check may reject a design for being unusual, which is what pushed Cinder's output toward bland.

## 2026-11-30 — Judged screenshots are normalised

Real and generated emails are trimmed of side gutters, resized to 600px wide and re-encoded identically before judging, so the judge compares designs and not capture artefacts.

## 2026-11-30 — Known gap: screenshots come from Chromium

Chromium loads web fonts and supports CSS that Gmail drops. The checks ban the layout CSS that breaks, but a screenshot still flatters an email whose look depends on a web font. Real-client rendering tests are due before launch.
