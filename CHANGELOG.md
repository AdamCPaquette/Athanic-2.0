# Changelog

One note per version.

## V1 begun — platform, client checks, round-two tooling, presentation plan (2026-12-06)

Work done while the founder reviews the designer bake-off. Nothing here is deployed.

- **Presentation layer planned** for the agency retention pod: `docs/PRESENTATION.md`, built on `docs/research/presentation-layer-2026-12-06.md` and the founder's decisions of this date (staged reveal with image zones, HTML with live text to Klaviyo, products from the Shopify store with a recommend-and-choose step, guest approval link, verified product facts).
- **Platform backend:** schema with row-level security by organisation, sign-in and organisations, job queue, storage, worker, API routes; brand intake runs end to end through it. Dockerfiles and Railway configuration are written and untested.
- **Mail-client checks** from caniemail data replace the blanket layout rule, and the compiler now repairs the commonest findings; 66 existing emails render unchanged.
- **Round-two tooling:** a model per seat, replay of saved drafts through other reviewers, structured replies for outside models, and an imagery setting that uses only the brand's own images.
- **Reviewer finding:** Sonnet 5.5 is too erratic to replace Opus as retoucher; as art director it needs a full run to judge.
- **Review page** now takes a rank order on five axes (overall, on brand, layout, imagery, copy) as well as the parity call.
- **A prep step fails loudly** when its agent says the source material is wrong.
- **Products:** catalogue intake from a Shopify store with no access needed (nine of twelve benchmark brands), a product recommendation in about six seconds, and a product-fact check that flagged 201 of 210 planted false facts. Not yet wired into the designer.
- **Imagery finding:** with only the brand's own images, emails pass as the brand's own more often (79% against 54%) and cost nothing in images, but lose the picture made for the campaign.
- **Zoned first drafts:** the designer leaves image zones where it would have generated; a zone is filled by upload or by generating from its brief; the job reports its stages as it goes. First reveal at about 5.5 minutes with Opus and about 3 with Sonnet, against 11–18 for a finished email. Generating into a zone is untested against the live image service.
- **`main` exists** and CI runs on GitHub.

## V0 continued — mode settled, model bake-off round one run (2026-12-02)

- **Hybrid confirmed as the default creativity mode** on a second cohort of six brands; no mode separated on quality, cost or time.
- **Any model can take the designer's seat.** A second agent runner drives models through OpenRouter with the same contract (prompt, working directory, file tools, four commands), with its own spending ceiling.
- **Bake-off round one:** seven designer models on six campaigns, reviewers held on Opus 5.5. Sonnet 5.5, GLM 5.4 and Gemini 4 Neon match Opus on the judge's read; DeepSeek V4.1 Flash edges it at a twentieth of the designer cost but is slow and leaves more image flaws; Haiku 5.5 and GPT-6.2 Sol fall short. The judge does not separate the top group, so the founder's blind review decides. Table in `docs/DECISIONS.md`.
- **Failure handling:** a run stops when the image account is refused; the fetcher takes a page's own screenshot or fails; a dropped connection to an outside model is retried.
- **Review pages** compare any set of runs, with positions balanced across cases.

## V0 — engine proven on the benchmark, awaiting founder review (2026-11-30)

The design engine and its benchmark exist and run from the command line. No app yet.

**What was built**

- The engine: a design agent that studies a brand's real emails, plans, makes imagery, writes the email, renders it and revises; an art-director review round; an HTML compiler; objective floor checks; image generation; a section library with slot filling; three creativity modes.
- The benchmark: six DTC brands, twelve briefs written from real held-out emails, a blind pairwise judge run in both orderings, a consistency rating, a spend ledger, and a blind review page for the founder.

**Results on the full twelve cases (hybrid mode with review, Opus 5.5)**

| Measure | Result |
|---|---|
| Floor checks | 12 of 12 pass |
| Blind judge, against the email the brand really sent | 10 preferred, 1 level, 1 not preferred (score 0.88) |
| Judge: could pass as the brand's own email | 12 of 12 |
| Consistency between a brand's two emails | 4.67 of 5 (the brands' own real pairs: 3.88) |
| Cost per email | about $5.00 of seat usage at list price, plus about $0.45 of images |
| Time per email | 10 to 20 minutes |

The judge's numbers are not yet trusted. They become meaningful once the founder's blind picks show how often the judge agrees with a human eye.

**Decisions the evidence settled** (see `docs/DECISIONS.md`): HTML as the authoring medium; an art-director review on every draft; hybrid as the provisional default mode.

**Known gaps**

- Cost and time are above the product target. The review round doubles both.
- Screenshots come from Chromium. Nothing has been tested in real mail clients.
- Generated product imagery can alter real packaging. A product needs a rule for when only a supplied photo may be used.
- The weakest results are for the illustration-led brand, where the real emails rely on heavy custom lettering and artwork.
- Twelve cases resolve large differences only.

**Spend:** $12.05 billed for images of the $100 ceiling. Seat usage across all of V0, including kits, libraries and experiments, was about $170 at list price.
