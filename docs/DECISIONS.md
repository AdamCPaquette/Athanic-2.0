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


## 2026-12-06 — First persona and the shape of the app (founder)

The first persona is the agency retention pod: many client brands under one account, unlimited seats, client approval by link. Five further decisions, all the founder's:

- **The long wait is handled by a staged reveal.** The user first sees the designed email, layout and copy finished, with image zones where new imagery is needed. They fill each zone with their own media or by prompting, or leave Athanic to finish.
- **Klaviyo receives HTML with live text.** Editing happens in Athanic and the email is re-pushed.
- **Products come from the brand's Shopify store,** and a product step sits before design: the user gives a rough brief, the agent recommends a list, the user chooses.
- **Client-facing pages are white-labelled.** The approval link carries the agency's name, logo and colour, and Athanic's name is never the default there.
- **Guest approval link and verified product facts** are in the first usable version. Showing design reasoning and showing the email beside the brand's real sends are not.

The plan built on these is `docs/PRESENTATION.md`; the evidence is `docs/research/presentation-layer-2026-12-06.md`. Planning the presentation layer moved into this workstream on the founder's instruction; the prototype and design system still come from a separate design session.

The billed-spend ceiling stays at $100 (spent: $99.95). Until it is raised, no image is generated and no outside model is called; all work runs on the seat.

## 2026-12-06 — Mail-client support is checked against data, and the compiler repairs what it can

The old rule failed any email using flex, grid or float. It is replaced by a rule set built from a vendored snapshot of caniemail (MIT) plus structural rules: Gmail's style-block size limit, style placement, media-query syntax, background fallbacks, dark-mode opt-in, font fallbacks, hidden text, container and image widths, button padding, and a weight warning. A rule fails the email when Gmail, Apple Mail or new Outlook is affected and warns when only classic Outlook is, which matches the founder's graceful-degradation decision.

Run over the 66 emails already made, the commonest findings were things the compiler should have been doing, so it now does them: button padding for Word, a fixed-width wrapper for Word, pixel widths on images, dark-mode declaration only when dark styles exist, web-font links hidden from Word, styles moved to the head. Warnings fell from 47 and 42 on the two commonest rules to 1 and 0, and all 66 emails render pixel-identical in Chromium before and after.

One real defect surfaced: white text on a gradient that Outlook does not draw. The contrast check works on the rendered page, so it cannot see a background a client will drop; that class of defect is caught by the new background-fallback rule instead.

**Not verified:** nothing here has been seen in a real mail client. The Word-engine repairs, dark-mode behaviour and Gmail with non-Google accounts need paid testing before launch.

## 2026-12-06 — Reviewer seats: Sonnet does not replace Opus as retoucher; the art director needs a real run

Saved drafts were replayed through cheaper reviewers at no billed cost. Of 13 image flaws Opus flagged across 12 emails and 101 images, Sonnet 5.5 caught 5, 8, 11 and 7 on four passes; Opus caught 11 and 10 on reruns. Sonnet is too erratic for the retoucher's seat.

For the art director the replay cannot decide: Sonnet returned the same verdict as Opus on 12 of 12, but so did an Opus rerun, because every verdict was "revise". Sonnet raised about two-thirds of Opus's notes at about a third of the cost ($0.31 against $1.01 of seat value per review) and was weaker at spotting images that are untrue to the product. The real test is a full run with Sonnet as art director and Opus kept as retoucher, which needs image spend for the revisions and so waits on the ceiling.

Built for round two: a model per seat (`--designer-model`, `--reviewer-model`, `--inspector-model`), `bench replay`, structured replies for outside models through a final answer tool validated locally, and an `assets-only` imagery setting. **Not verified:** structured replies have only been tested against a faked service.

## 2026-12-06 — The platform is built as a library with thin services, and is not yet deployed

`packages/platform` holds the schema, row-level security by organisation, sign-in with organisations (Better Auth), a Postgres job queue, storage, and the API as plain request handlers. `apps/web` exposes them as routes; `apps/worker` runs jobs. Brand intake moved into the engine (`buildBrandKit`) with a guard that refuses non-public addresses. One real intake ran end to end through the API, queue, worker, Chromium and the seat: 5 minutes 35 seconds, a draft kit with 20 assets.

Known gaps, to close before any real user: the database connects as the owner without forced row-level security; foreign keys do not carry the organisation; the address guard does not pin the resolved address; agents run with shell tools and inherit API keys inside the worker, so they need a sandbox. **Not verified:** the Dockerfiles have never been built, the Railway configuration has never been applied, and storage has not been run against a real bucket.

## 2026-12-07 — With only the brand's own images, emails pass as real more often and lose their campaign idea

The twelve cohort 2 campaigns were designed again in hybrid mode with image generation switched off (`--imagery assets-only`), so every picture is one the brand already had.

| Run | Judge: win / level / behind | At parity | Passes as the brand's own | Images billed per email | Minutes per email | Image flaws left |
|---|---|---|---|---|---|---|
| Generated imagery (`c2-hybrid`) | 2 / 5 / 5 | 58% | 54% | $0.53 | 14.3 | 6 |
| Brand's own images only (`c2-assets`) | 0 / 8 / 4 | 67% | 79% | $0.00 | 11.9 | 0 |

Seat value per email is the same ($5.35 and $5.12): the designer and reviewers do as much work either way.

Reading the pairs: the own-images emails look like the brand, because the photography is the brand's, and nothing in them is untrue to the product. What they lose is the picture made for the campaign. Mejuri's sale email with generated imagery had a hero built around the idea of stacking; with own images it has a product shot and a headline. That is why both wins disappear while a loss (Liquid Death, where generated photography was too polished for the brand) becomes level.

This supports the staged reveal the founder chose: a draft built from the brand's real photographs is already close to parity, and generated imagery is worth its cost where it carries the campaign's idea, not where a product photo would do. Image zones should therefore be few and reserved for concept imagery. The judge's numbers are provisional as always; the founder has not reviewed this run.

## 2026-12-07 — Products come from the store's public catalogue; facts are checked by code, and the check warns, it does not vouch

**Route.** Shopify's Storefront API answers without a token on the brand's own public domain. Tried live on the twelve benchmark brands: nine work directly (44 to 7,930 products), one is not on Shopify (Patagonia), one refuses automated requests (Aesop), and one is headless and publishes almost nothing to that channel (Huel). Price, compare-at price, availability, variants, image addresses with dimensions, collections and tags all come back. Stock counts, metafields, unpublished products and other markets' prices do not, and would need the merchant to install an app. `/products.json` is not used. Shopify's agent endpoint needs a published agent profile and only searches, so it cannot give a full catalogue; it is not depended on. A snapshot is one dated file, capped at 10,000 products, best-sellers first.

**Recommendation.** Plain code narrows the catalogue to 60 candidates by matching the brief's words, then one call to the smallest model picks and gives a reason for each. Median 6.4 seconds, all under 10, on a busy seat. From a one-line brief it recommends every product the brief names (18 of 18) and 9 of 24 it does not, so the user's choice is a real step and not a formality. Larger models did no better.

**Fact check.** Code extracts every product name, price, discount, code, date, shipping threshold and link and matches each to the catalogue or the brief. A model only reads product names the catalogue does not know and never sees the catalogue, so it cannot vouch for anything. A claim the catalogue contradicts fails the email; a claim nothing confirms is a warning for a person.

- On 108 emails already designed: 13 claims per email, 6 unverified in all. Read by hand: 4 were a real defect (a dead link in one brand's saved footer section) and 2 were the checker's mistake.
- Those emails barely test it, because benchmark briefs spell out every fact. So false facts were planted: 6 in each of 35 emails, on a sample the check was never tuned on. It flagged 201 of 210. Of the 9 it passed, 7 turned out to be true in the catalogue and 2 were an invented variant of a real product.
- An independent read of 35 emails found 99 facts; the check had extracted 87. Most of the rest were perks stated in prose ("a sticker in every order").

**What it can be called.** "These things could not be confirmed, look at them", not "every fact is verified". Known holes: a false offer that equals a real price passes; an invented variant of a real product can pass; perks in prose and text baked into images are not read; other currencies are not checked. With a short brief most facts would verify only through the confirmed product list, and that path is not yet wired into the designer.

**Next.** The designer should place product facts by reference to the confirmed list (name, price, link, photo resolved at compile) and never type them, with this check as the backstop for whatever is typed anyway.

## 2026-12-07 — Zoned first drafts: the reveal comes at about five minutes, not one, and review happens after it

**What was built.** A third imagery setting, `zones`. The designer places the brand's own photos and logo as normal images and declares an image zone wherever it would have generated: exact size, a label, a brief to generate from later, where live text sits over it, and which brand assets to use as references. Zones live in `zones.json` and are marked in the HTML with `data-zone`, each with a labelled placeholder in a brand tone, so the email renders and passes the floor checks. A zone is filled from an uploaded file (cropped to the zone around a focal point, refused when too small) or by generating from its brief with an optional amendment; every fill rebuilds and re-checks the email. Filling every zone by generation finishes the job unattended. `designEmail` reports stages through a callback.

**Timing, measured on six cases on a busy seat** (minutes from start):

| Designer of the draft | Plan | Zoned draft | Seat value per draft |
|---|---|---|---|
| Opus 5.5 | 2.0–3.1 | 4.7–6.8 (median about 5.5) | $2.26 |
| Sonnet 5.5 | 1.1–2.0 | 2.2–3.8 (median about 2.9) | $0.64 |

Today's first draft with generated images arrives at 6–9 minutes and the finished email at 11–18. So zones bring the first reveal forward by about three minutes on Opus, and to about three minutes in all on Sonnet. Nearly half the time to a draft is studying the brand and planning, which is the same work for every email of a brand and could be done once.

**Where review sits.** After the reveal, twice. The draft is shown the moment it exists. The art director then reviews the zoned draft and the designer redrafts once; the usual review, retoucher and revision still run on the filled email. The reason for the first review: the art director asked for changes on 6 of 6 zoned drafts, mostly to zone briefs and sizes, which cost nothing to change before a picture exists and mean remade images afterwards. The redraft settles 4–9 minutes after the reveal.

**A rule that came out of it.** Logo and headlines stay live text over a zone. In one redraft the designer moved them into the zone's picture, so the draft lost its logo and no uploaded photo could have brought it back. Both prompts now forbid it.

**How the drafts read.** With real product photos in place a zoned draft reads as a designed email: finished type, copy, buttons, product grid, a hero zone under a live headline. With no brand photos to place (Patagonia in the benchmark) it reads close to a wireframe. So the staged reveal depends on the product photos from the store. Where the campaign idea lives in the hero picture, the draft cannot show it yet. Sonnet's drafts are the same kind of thing with thinner ideas.

**Not verified.** Generating into a zone has only run against a stand-in generator, including the size limits assumed for the image service. The review and revision of a filled email have not run with real agents. Nothing yet stops a zone being filled while the redraft is still changing it. Open: a zone flag for "the brand must supply this, never generate" (a named model, a credited photographer), which the art director asked for twice.
