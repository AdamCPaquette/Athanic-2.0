# Athanic 2.0 — Project Plan

**Status:** approved direction · founder decisions recorded 2026-11-30 (section 11)
**What this is:** the single plan for rebuilding Cinder as Athanic 2.0 on Railway. It is a recreation, not a migration: no code, data or infrastructure is carried over by default.

---

## 1. Summary

Athanic is an ESP-neutral web app in which a marketer briefs an agent and gets back an on-brand, send-ready email campaign, with AI-generated imagery in its content zones and a library of reusable sections.

Cinder 1.0 never produced an email its own judges would ship. This plan changes three things:

1. **The designer gets to design.** A top-tier model designs each email for the brief, working from the brand's real emails as visual references, in an open markup medium. Cinder had the model pick and fill frozen structures from closed vocabularies.
2. **The loop sees pixels.** Every draft is rendered, looked at and revised before a user sees it. Cinder's generation loop never saw its own output.
3. **Quality is one cheap number, tracked from day one.** A small fixed benchmark, a blind pairwise judge, and the founder's eye as calibration. No engine change lands without a measured difference.

The engine is proven first, with no app around it (V0). The SaaS shell on Railway is built only after V0's output clears the bar.

---

## 2. What Cinder 1.0 taught us

Findings come from a read of the old repo's code, eval records and its own July 2026 architecture review.

### Why output quality stayed poor

| Finding | Evidence |
|---|---|
| Structure was decided once per brand and frozen; campaign-time generation was forbidden from designing | "the LLM never generates structure at campaign time" (Idea Board, IDEA-09); the compose call "never set[s] layout, structure, colors, or fonts" |
| Every brand drew from the same small design space | 8 hardcoded email skeletons and one affinity matrix shared by all brands; about 70 treatment slugs, 11 style knobs, about 19 leaf kinds, geometry clamped to token tables |
| The designer worked blind | No real emails or exemplars reached any generation prompt; nothing in the loop rendered and inspected the result |
| The authoring model was thin | One-shot mid-tier call, thinking disabled, 1,500–3,000 token caps |
| Gates pushed toward bland | Authored structures were rejected if they linted worse than a neutral twin |
| The one good part did the opposite | The image pipeline had rich prose input, real references, an open canvas and a read-back check, and its output is credible |
| The old project's last spike pointed the same way | Its design-first plan records free, reference-anchored designs as "100% better than all previous examples" (the spike data is not in the repo, so this is a claim, not a verified result) |

The result, on the old project's own fidelity judge: ship-rate 0 in every program (0/5, 0/6, 0/10), composite scores moving from about 2.2 to about 3.1 out of 5. My own read of the saved outputs agrees: imagery is good; layout, spacing, type and chrome look like a template (stacked centred cards, placeholder logo boxes, empty product-image cells, stray alignment).

### Why the process cost so much for so little

- About 166 slices shipped in about 60 days, each through six gates and 4–10 agent contexts. Process markdown outweighed non-test code about two to one (1,118 markdown files, 1.93M words).
- None of the 14 Definition-of-Done items concerned output quality. Reviews checked the diff against the plan.
- A rendered-pixel quality metric arrived about 80 slices in. Its noise (±0.2–0.3 per brand) was larger than most fixes, so cycles ended "null within noise; reverted."
- Sub-agent tokens were treated as free and never tracked. The only cost signal was the founder hitting session limits.
- The founder's eye was called ground truth but agent proxies stood in for it at most gates.

### What carries over as reference

Nothing is copied without a reason. Candidates, each to be justified when used:

- **Benchmark corpus:** 200 real emails across 123 brands with metadata and source URLs (screenshots must be re-downloaded), 92 top-craft anchors, 10 reference-recreation briefs, about 26 real-brand profiles.
- **Email-client knowledge:** `section-render/src/html/primitives.ts` (Outlook button and background fallbacks), `email-html-reference.md`, and the 41 email-safety lint rules.
- **Intake hardening:** the safe-fetch and SSRF guards used when crawling a brand's site.
- **Image pipeline ideas:** art-direction prompt shape, reference compositing, read-back check for baked text.
- **Tenancy pattern:** `account_id` on every table with row-level security as backstop.

What does not carry over: the section taxonomy, blueprint grammar, skeletons, affinity matrix, per-type renderers, the six-gate protocol and its document system.

---

## 3. Product

**Who it is for:** first, agency retention pods running email for several DTC brands (founder decision, 2026-12-06); then in-house marketers and founders who send branded campaigns without a designer on every send. The journey as that first persona meets it, screen by screen, is in `PRESENTATION.md`.

**The journey:**

1. **Onboard a brand.** Give a site URL, past emails and assets. Athanic builds a brand kit the user can review and correct.
2. **Brief a campaign.** A sentence or a paragraph, plus optional products, offer and links.
3. **Get a designed email.** Layout, copy and imagery, on-brand, in a few minutes.
4. **Refine.** Chat for structural changes; click to edit text, images and links directly.
5. **Reuse.** Save any section to the brand's library; the agent draws on the library in later campaigns.
6. **Deliver.** Export HTML or push to the ESP.

**Not in scope until proven needed:** sending email, audience and segmentation, flows and automations, analytics, a full drag-and-drop builder.

---

## 4. The design engine

This is the product. Everything else is plumbing around it.

### 4.1 Design per brief, from references

- One design agent owns the whole email: narrative, structure, layout, copy and image direction. It is proven first on Claude Opus 5.5. Fable-class models are too expensive for production, so they are not used in this role.
- Once Opus succeeds, cheaper frontier models and open-source models are compared against its results on the same benchmark. The agent's contract is kept small for that reason: a system prompt, a working directory of files, and a few commands, with nothing tied to one vendor's harness.
- Its inputs are the brief, a compact brand kit, and **images of the brand's real emails**. Exemplars arrive as pixels because adjectives and enums did not transfer a brand's character in Cinder.
- A small set of cross-brand craft exemplars is retrieved by campaign type, so the agent has seen how strong product-drop, editorial and promotional emails are built.

### 4.2 An open medium with a safe compiler

- The agent writes markup with arbitrary nesting and free values. Brand tokens are defaults, not clamps.
- A deterministic compiler turns that markup into client-safe HTML: inlined CSS, table scaffolding where needed, fallbacks for buttons and backgrounds, dark-mode handling.
- Problems found by the compiler or lint are **repaired**, never used to reject a design in favour of a blander one.
- **The exact medium is chosen by experiment in V0**, not by assumption. Candidates: constrained HTML and CSS with a compile pass; MJML with escape hatches; a small custom component tree. The benchmark picks the winner.

### 4.3 Render, look, revise

- Each draft is rendered in headless Chromium at desktop and mobile widths. The agent sees the screenshots beside the brand exemplars, lists concrete defects and revises.
- The loop is bounded (two revision rounds to start) and runs in production, not only in evaluation.
- Deterministic checks run on every render: contrast, overflow, missing images, placeholder text, link validity, size under Gmail's clipping limit.

### 4.4 Sections library in the same medium

- A library section is a saved piece of design with named slots. Anything the agent can design can become a library section, and no taxonomy has to be extended first.
- In a campaign the agent can place a library section as-is, adapt it, or design something new.
- New designs that work can be promoted to the library in one click.
- **How much freedom a campaign gets is tested, not assumed.** V0 runs three modes on the same cases:

| Mode | What the agent may do at campaign time |
|---|---|
| Library-first | Only select and fill sections from a library the agent stocked for the brand beforehand |
| Hybrid | Reuse library sections where they fit, design new ones where they do not |
| Fully bespoke | Design everything for the brief; no library |

The modes are compared on quality against real emails, consistency across sends for one brand, and cost and time per send. The winner becomes the default; the others can remain as a per-brand setting if they are close.

### 4.5 Imagery designed with the layout

- The design agent writes each image brief knowing the slot: aspect ratio, where text overlays, what sits next to it.
- Real brand and product imagery is used where it exists. Generation fills the gaps, steered by the brand's own images as references.
- Images come from OpenAI's current image model (GPT Image 2.6), with no bake-off. The call sits behind one module so another provider can be added later.
- Text baked into images is opt-in and verified by reading it back.

### 4.6 ESP neutrality

- The canonical output is compiled HTML plus a neutral map of editable slots and assets. Nothing in the core knows about any ESP.
- Each ESP is an adapter. Klaviyo is first: templates through the Templates API, images through its image library, library sections as universal content where the API allows.
- Images are re-hosted with the ESP at push time, so sent emails do not depend on Athanic's storage.

---

## 5. Measuring quality: the Bench

One command, one ledger, bounded cost.

### What it is

- **A fixed benchmark set.** 6 DTC ecommerce brands with 2 briefs each (12 cases), spanning minimal, loud, editorial, illustration-led and food aesthetics, plus a 4-case smoke subset. Each brand carries reference emails for the agent and **held-out real emails** the agent never sees. The set is sized to the V0 budget and grows when the budget does.
- **`pnpm bench`** runs the engine over the set, renders desktop and mobile screenshots, runs the checks and the judge, and writes one summary row to a ledger committed in the repo.
- **A gallery page** for each run: every email, side by side with the previous version and the brand's real email.

### What it measures

| Measure | How | Why |
|---|---|---|
| Floor checks | Deterministic, free | Must be 100%. Broken emails are never a judgement call |
| Win rate against the previous version | Blind pairwise judge on screenshots, both orderings, ties allowed | Pairwise choices are far less noisy than absolute scores. A change is kept only if it wins beyond noise |
| Win-or-tie rate against the real email | Same judge, generated email against a held-out real one | Anchors the scale to the actual bar. This is the headline number |
| Sameness guard | Layout-signature distance across brands and across briefs | Catches the "identical bones" failure directly |
| Cost and time per email | Logged from API usage | Tokens are never treated as free |

### How it stays honest and cheap

- **The founder calibrates the judge.** At each version you make about 12 blind pairwise picks on the gallery page (a few minutes). Judge-founder agreement is tracked; if it drops below about 75%, the judge is fixed before its numbers are trusted.
- **No agents as process.** The judge is a script making one model call per comparison. A full run is 12 generations and about 50 short judge calls.
- **Hard budget cap** per run, enforced in code. Generations are cached by engine version, brand and brief, so unchanged cases cost nothing.
- **Smoke first.** The 4-case subset runs during iteration; the full set runs before a release.
- **All model work in testing runs on the Claude subscription seat**, through headless runs of Opus 5.5. A Claude API key is swapped in only for production. Seat usage is still logged at list price, so cost per email is known before production.
- **V0 ceiling: $100 of billed spend**, which is now image generation only. Spend is logged per run and work stops at the ceiling.
- **Rule:** an engine change needs a Bench result in its PR. Nothing else gates a merge except CI.

A design-critic persona (a peer agent reading the gallery as a creative director) is used once per version for qualitative notes, not per change.

---

## 6. Platform on Railway

| Layer | Choice | Reason |
|---|---|---|
| Language and repo | TypeScript, pnpm workspace, few packages | Split only when a boundary is real (engine, compiler, adapters, web) |
| Web | Next.js App Router | Mature, fits the team's existing knowledge |
| Worker | Separate long-running Railway service | Generation takes minutes and needs Chromium; Railway runs persistent services well |
| Queue | Postgres-backed jobs | One fewer service; add Redis only if needed |
| Database | Railway Postgres, Drizzle, row-level security by account | Same tenancy guarantee as before with less machinery |
| Object storage | Railway Buckets (S3-compatible) | Buckets are private, so assets are served through an app route; ESP re-hosting covers sent mail |
| Auth | Better Auth, storing users and organisations in Railway Postgres | No extra vendor; organisations, roles and invitations built in |
| Models | Claude Opus 5.5 for design and judging, on the seat in testing and by API key in production; OpenAI GPT Image for imagery | Cheaper and open-source design models are compared once Opus clears the bar |
| Presentation layer | Planned here, designed elsewhere | Research and the plan (`PRESENTATION.md`) are part of this workstream as of 2026-12-06. A Claude design session produces the prototype and design system from that plan; this workstream implements the UI against its hand-off |
| Environments | Production plus per-PR preview environments; add staging when real users exist | PR environments get isolated buckets and databases |
| Deploys | Railway deploys from `main`; I merge my own PRs once CI is green | Destructive or irreversible actions still wait for you |
| CI | Typecheck, lint, unit tests, one end-to-end smoke | Kept small on purpose |

---

## 7. Roadmap

Each version ends with a deployed or runnable result, a Bench run, a gallery, and a short release note. That is the feedback window.

| Version | Scope | Exit criteria |
|---|---|---|
| **V0 — Prove the engine** | Command-line engine and the Bench. No app. Benchmark set built; render-look-revise loop; medium bake-off; three-mode creativity test | You judge a clear majority of the 12 emails sendable with light edits; win-or-tie against real emails is measured and becomes the baseline; a default creativity mode is chosen on evidence; cost and time per email are known |
| **V1 — Foundation and brand onboarding** | Railway project, auth, accounts, brands; intake from URL and uploads; brand kit review and correction; asset library | A new brand goes from URL to an approved kit in the deployed app; Bench results from extracted kits match hand-built kits |
| **Design hand-off** | UI research and plan from this workstream (`PRESENTATION.md`), then a separate Claude design session producing a prototype and design system | Arrives before V1's screens are built; V1 backend work does not wait on it |
| **V2 — Campaign studio** | Brief to designed email with live progress; desktop, mobile and dark previews; chat for structural changes; click-to-edit for text, images, links and buttons; version history; HTML export | A campaign is briefed, refined and exported end to end without leaving the app |
| **V3 — Sections library** | Save sections with slots; manage the library; the creativity mode V0 chose as default, with the others as a per-brand setting if warranted; agent reuse | Campaigns built from library sections stay consistent across sends and still pass the Bench |
| **V4 — ESP delivery** | Klaviyo adapter, then a second ESP to prove neutrality | A campaign lands in both ESPs as an editable template with hosted images |
| **V5 — Launch hardening** | Roles, billing and usage metering, observability, security review, onboarding polish | Ready for a non-founder customer |

**If V0 misses:** the engine is reworked at its root (different medium, different loop, different grounding) before any app work starts. Two consecutive attempts at one lever with no movement beyond noise means the lever is abandoned.

---

## 8. How I will work

- **Autonomous between versions.** I make engineering decisions and record the ones that matter. I stop only for things that are yours to decide: money, credentials, irreversible actions, product direction.
- **Three documents, no more:** this plan, `DECISIONS.md` (one short entry per decision), `CHANGELOG.md` (one note per version). Document volume is treated as a cost. One addition the founder asked for: `PRESENTATION.md`, the plan handed to the design session, with its evidence in `research/`.
- **Tests where they pay:** unit tests on the compiler, adapters and tenancy; one end-to-end smoke; the Bench for quality.
- **Costs are visible.** Every Bench run and every generated campaign records its model spend.
- **Roll back to the root.** When something is not working I return to the decision that caused it and say so in the changelog.

---

## 9. What I need from you

| Need | When |
|---|---|
| OpenAI API key for image generation | Provided 2026-11-30 |
| Claude API key | Production only; testing runs on the seat |
| UI prototype and design system from the design workstream | Before V1's screens are built |
| Railway access (project token or GitHub-connected project) | V1 |
| A Klaviyo test account | V4 |
| About 12 blind picks on the gallery at each version | Every version |

---

## 10. Risks

| Risk | Response |
|---|---|
| Open-medium output breaks in some email clients | Compiler owns safety; Apple Mail, Gmail and new Outlook get the full design and classic Outlook gets a clean simplification; real-client screenshot testing before launch |
| A 12-case benchmark is too small to separate real gains from noise | Both judge orderings on every pair; repeat runs on close calls; grow the set when the budget allows |
| The judge does not match your taste | Calibration picks each version; judge numbers are not trusted below the agreement threshold |
| Cost per campaign is too high with a top-tier model and revision rounds | Measured in V0; tier down mechanical steps; cache; cap rounds |
| Per-campaign design varies too much between sends | The three-mode test measures consistency directly; library sections give consistency where the brand wants it |
| Benchmark screenshots cannot be re-downloaded | Fall back to fewer brands with emails captured by hand |
| Railway Buckets have no public URLs | Asset route in the app; ESP re-hosting for sent mail |

---

## 11. Decisions

Founder decisions, 2026-11-30.

| Question | Decision |
|---|---|
| Where layout creativity lives | Not decided up front. Library-first, hybrid and fully bespoke are tested side by side in V0 and the evidence picks the default |
| How a draft is refined in V2 | Chat for structural changes plus click-to-edit in the preview. No drag-and-drop builder |
| Classic Outlook | Graceful degradation: readable and on-brand, not identical |
| First market | DTC ecommerce on Klaviyo, for both the benchmark brands and the first ESP adapter |
| Auth | Better Auth in Railway Postgres |
| Image provider | OpenAI's latest image model, no bake-off |
| Where model work runs | This Claude seat for all testing; a Claude API key only for production |
| Design agent model | Opus 5.5 first. Fable-class is too expensive for production. Cheaper frontier and open-source models are compared against Opus once it succeeds |
| Presentation layer | Research and planning in this workstream (changed 2026-12-06); a Claude design session for the prototype and design system |
| First persona (2026-12-06) | Agency retention pod. Staged reveal with image zones; HTML with live text to Klaviyo; products from the Shopify store; guest approval link; verified product facts. Detail in `PRESENTATION.md` |
| Merging and deploys | I merge my own PRs when CI is green; Railway deploys from `main` |
| V0 billed spend | $100 ceiling, now image generation only |

Settled by V0 evidence (details in `DECISIONS.md`): the authoring medium is HTML; hybrid is the default creativity mode (confirmed on a second cohort, 2026-12-02), with library-only and fully bespoke kept as settings; every draft gets an art-director review and one revision.

Still open: which cheaper model can replace Opus in each step (round one of the designer bake-off is run and awaits the founder's blind review; Sonnet is ruled out as retoucher and untested as art director), how to bring the cost and time of the review round down, and the three engine capabilities the presentation plan depends on: a fast zoned first draft, edits applied without a redesign, and a trustworthy product fact check.

---

## Sources

- [Railway storage buckets](https://docs.railway.com/storage-buckets) · [uploading and serving](https://docs.railway.com/storage-buckets/uploading-serving) · [bucket billing](https://docs.railway.com/storage-buckets/billing)
- [Railway cron, workers and queues](https://docs.railway.com/guides/cron-workers-queues) · [SaaS backend guide](https://docs.railway.com/guides/saas-backend) · [highly available Postgres](https://railway.com/changelog/2026-03-13-highly-available-postgres.md)
- [Klaviyo universal content API](https://developers.klaviyo.com/en/reference/universal_content_api_overview) · [Klaviyo Composer](https://www.klaviyo.com/composer/ai-email-campaign-generator)
- [Classic Outlook supported until at least 2029](https://www.directionsonmicrosoft.com/members/update/secured/2024/12/m365-customers-can-keep-classic-outlook-until-least-2029) · [new Outlook opt-out moved to 2027](https://www.theregister.com/2026/03/06/microsoft_outlook_migration_postponed/)
- [React Email vs MJML](https://nuntly.com/email-frameworks/react-email-vs-mjml) · [LLMs for HTML email, Knak](https://knak.com/blog/testing-llms-html-email-creation/)
- [Vision-guided iterative refinement for frontend code generation, ICLR 2026](https://iclr.cc/virtual/2026/10018663)
- [Image generation APIs compared](https://www.atlascloud.ai/blog/tips/best-ai-image-generation-apis-in-2026-complete-developer-guide) · [image APIs for ecommerce](https://nightjar.so/blog/best-ai-image-generation-apis-ecommerce)
- [WorkOS vs Better Auth vs Clerk](https://workos.com/blog/workos-vs-betterauth-vs-clerk)
