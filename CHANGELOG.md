# Changelog

One note per version.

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
