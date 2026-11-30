# Decisions

One short entry per decision that would be expensive to rediscover. Newest first.

## 2026-11-30 — Hybrid is the default creativity mode, provisionally

On the four-case smoke set, scored against the brands' real emails (1 = always preferred, 0.5 = level): fully bespoke 0.63, library-only 0.50, hybrid 0.88. Head to head against bespoke, library-only scored 0.88 and hybrid 0.69. Four cases cannot separate these, so the honest reading is that no mode is clearly worse and hybrid is at least as good as the others. Hybrid is the default because it also gives a brand consistency from send to send. Library-only stays available as a per-brand setting; it is the cheapest per send.

## 2026-11-30 — Every draft gets an art-director review and one revision

A second agent reviews the rendered draft against the brand's real emails and the designer revises once. On the smoke set the reviewed emails beat the unreviewed ones in all four cases in both orderings, and the score against real emails rose from 0.63 to 0.75 with no losses. It roughly doubles cost and time per email (about $4 of seat value and 12 to 16 minutes), which is the next thing to bring down.

## 2026-11-30 — The authoring medium is HTML

HTML and MJML were run on the same four cases. Both scored 0.63 against real emails and the head-to-head was level within noise; the designs were nearly identical. HTML wins on engineering grounds: more layout freedom, smaller output, and library slots are plain attributes on it. MJML's advantage is classic Outlook, which the founder set at graceful degradation.

## 2026-11-30 — The judge's view of a brand comes from emails the designer never saw

At first the judge was shown the same reference emails as the designer and the full brief. It then rewarded similarity to those references and marked the real email down for departing from a brief that had been written from it; the smoke set scored 0.88. With its own separate set of real emails and only the campaign's purpose, the same emails scored 0.63 and the result matched a human read (the illustration-led brand lost). Ledger rows carry a judge version; rows from different versions are not comparable.

## 2026-11-30 — How much the benchmark can resolve

Two arms of equal quality (HTML and MJML) came out 2 wins, 1 tie, 1 loss against each other on four cases. Treat anything short of a near-sweep on the smoke set as noise, and use the full twelve cases before believing a small difference.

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
