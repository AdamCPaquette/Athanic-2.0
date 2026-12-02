# Decisions

One short entry per decision that would be expensive to rediscover. Newest first.

## 2026-11-30 — Images are inspected once, as a set, at the review stage

The founder found defects in shipped images: a product label the wrong way up, a headless figure. The first fix inspected every image as it was generated. On four cases that tripled the images made (28 to 41 per email), raised cost from about $5 to about $8 and time to as much as 38 minutes, did not improve the judged result, and still let a figure cropped at the neck through. It was removed.

Now a retoucher agent inspects the email's final image set once, alongside the art director, and its findings go into the same review notes for the one revision. It costs $0.15 to $0.35 per email and, run on earlier results, finds the defects the founder named. A second inspection after the revision is recorded with the result as the number of defects left, which is tracked rather than looped on.

## 2026-11-30 — The goal is parity with the real email, and the judge was rebuilt around the founder's eye

The founder's blind picks on the twelve V0 cases: level with the real email on 8, behind on 4, ahead on none. The founder's target is parity, not beating the original, so "too close to call" is success and the headline number is the parity rate: 8 of 12.

Judge v2 had called 10 of those 12 wins and agreed with the founder on 1. It rewarded tidiness, completeness and closeness to the brand's standard layout. Judge v3 takes the brand manager's standard from the founder's notes: imagery that is real and right, a concept made for the campaign, typographic variety, product emphasis, voice at the brand's own pitch. It also needs a clear verdict to call a win or a loss; a slight lean is a tie. On the same twelve cases v3 matches the founder's three-way pick on 9 and the parity-or-not call on 11, with no direct contradictions. It was tuned on these picks, so its real test is the next cohort. The picks are kept in `bench/calibration/`.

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

## 2026-12-01 — A job stops when it cannot do its work, and source material is checked before it is built on

Two silent failures spoiled part of the cohort 2 mode test. Both are now loud.

- **Image account out of credit.** Partway through, the image account ran dry. Designers were told so by the tool and designed around it, so twelve "bespoke" emails came back with no generated images and passed every check. Now an account refusal leaves a marker in the job, the job fails without a result, and the run stops taking new cases. Running the same command again resumes once the account works.
- **Wrong brand's emails.** Older source pages name their screenshot file differently, so the fetcher took the first screenshot in the page markup, which belonged to an unrelated brand. Olipop and Liquid Death got kits, briefs and libraries built from other brands' emails. The kit and brief writers each said so in their first paragraph, and nothing read it. The fetcher now takes the page's own screenshot or fails. A brand can carry a `hold` reason in `sources.json`, which keeps it out of cohort runs; both brands are held until rebuilt.

The rule taken from this: an agent's objection to its inputs is a failure of the step, not a note in its output. Prep steps that say their inputs are wrong should fail; that check is still to be built.

## 2026-12-02 — Hybrid is the default creativity mode

Settled by the cohort 2 mode test: six new brands, twelve briefs, all three modes, each with review. The founder marked candidates blind against the real email.

| Mode | At parity | Below | Best of three | Not marked |
|---|---|---|---|---|
| Library-only | 9 | 1 | 2 | 2 |
| Hybrid | 6 | 1 | 1 | 5 |
| Fully bespoke | 6 | 2 | 3 | 4 |

No mode separates on quality, cost or time. 21 of the 25 marked candidates are at parity; three of the four below are one campaign (a Liquid Death launch with no product photos), marked below in every mode because generated photography was too polished for that brand. With quality level, the choice is made on product fit: hybrid gives reusable sections and still allows a new layout when a campaign needs one. Library-only and fully bespoke stay available as settings.

Two things learned about the review itself. Every "best of three" pick was the first candidate after the real email, whatever mode it held, so position matters and future pages should keep shuffling. Judge v3 agreed with the founder on 19 of 25 parity calls (76%), at the bar for use; five of its six misses were it being stricter than the founder.

Open quality gap from this round: generated photography should match the brand's own photographic register (resolution, lighting, polish), not default to hyperreal. Picks are in `bench/calibration/c2-modes.json`.


## 2026-12-02 — Model bake-off, round one: designer only (founder review pending)

Seven models took the designer's seat on the six cohort 2 campaigns the founder had marked at parity for Opus (`--cases bakeoff`). Hybrid mode, one review round. The art director, retoucher and judge stayed on Opus 5.5 so only the designer varied. Outside models ran through OpenRouter under a $50 ceiling for paid model calls; $47.05 was spent.

| Designer | Emails | Pass floor checks | Judge: at parity | Designer cost per email | Images per email | Minutes per email | Image flaws left |
|---|---|---|---|---|---|---|---|
| Opus 5.5 (reference) | 6 | 6 | 4 of 6 | $4.03 seat value | $0.53 | 13 | 1 |
| Sonnet 5.5 | 6 | 6 | 4 of 6 | $1.43 seat value | $0.34 | 11 | 0 |
| DeepSeek V4.1 Flash | 6 | 6 | 5 of 6 | $0.19 | $0.55 | 31 | 8 |
| GLM 5.4 | 6 | 6 | 4 of 6 | $2.21 | $0.49 | 18 | 5 |
| Gemini 4 Neon | 6 | 6 | 4 of 6 | $2.56 | $0.47 | 17 | 3 |
| Kimi K3.1 Pro | 6 | 6 | 3 of 6 | $1.74 | $0.26 | 11 | 5 |
| GPT-6.2 Sol | 5 | 5 | 2 of 5 | $1.33 | $0.15 | 17 | 3 |
| Haiku 5.5 | 5 | 3 | 1 of 5 | $0.22 seat value | $0.06 | 9 | 0 |

The Opus reviewers add about $1.65 of seat value to every email whichever model designs. Minutes are understated for the three cases that were resumed.

What the numbers do and do not say:

- **The judge does not separate the top group.** Every model loses Glossier 2 and all but DeepSeek lose Patagonia 1, the two campaigns where the judge was stricter than the founder on Opus. Opus, Sonnet, GLM and Neon get the same outcome on all six. The founder's blind review decides; it is at `bench/runs/bake-models` with six models (Opus as the anchor, then Sonnet, DeepSeek, GLM, Neon, Kimi).
- **Out on this evidence:** Haiku 5.5 (two emails fail floor checks, one case produced no email) and GPT-6.2 Sol (2 of 5 at parity, 30% pass as real, one case not rerun for lack of budget).
- **DeepSeek is cheapest by a wide margin and the slowest**, uses the most images and leaves the most image flaws, mostly misspelled product labels. Its saving is in the designer's seat only; images and reviewers cost the same as for any model.

Two changes to the method came out of this round. A connection dropped mid-reply killed four jobs; the runner now retries it like any transient failure. And the comparison page no longer shuffles positions by chance: the order rotates so every model sits in every position equally often, because the founder's picks in the mode review followed position.

Billed spend stands at $99.95 of the $100 ceiling (images $52.90, outside models $47.05). No further paid work runs until the founder raises it.
