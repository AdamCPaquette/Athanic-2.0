# Athanic 2.0 — Presentation layer plan

**Status:** draft for founder review, 2026-12-06. Founder answers of 2026-12-06 are recorded in section 1.
**What this is:** what the app has to let people do, for whom, and in what order, so a design session can produce a prototype and design system from it. It says what each screen must achieve and what the engine and backend must supply. It does not say what anything looks like.
**Evidence:** `docs/research/presentation-layer-2026-12-06.md`. Claims here that rest on it are marked (research §n). Claims about what Shopify and Klaviyo allow were checked against their documentation on 2026-12-06 and are listed in section 9 with what stayed unconfirmed.

---

## 1. Decisions this plan is built on

| Question | Founder's answer, 2026-12-06 |
|---|---|
| First persona | **Agency retention pod.** Many brands under one login, unlimited seats, client approval by link |
| The 10–20 minute wait | **Staged reveal.** Show the designed email, layout and copy finished, with image zones. The user fills each zone with their own media or prompts their way to an image |
| Handoff to Klaviyo | **HTML with live text.** Editing happens in Athanic |
| Must-haves for the first usable version | Product images sourced from the brand's Shopify store. A product step: the user gives a high-level brief, the agent returns a recommended list, the user chooses what goes in. A guest approval link. Verified product facts |
| What the client sees on an approval link | **White-labelled.** The agency can present the review as its own |
| Not in the first version | Showing the design reasoning. Showing the email beside the brand's real sends |

Earlier decisions that still hold: editing is chat plus click-to-edit with no drag-and-drop builder; classic Outlook gets a clean simplification; hybrid is the default creativity mode; first market is DTC ecommerce on Klaviyo.

---

## 2. Who uses it

One agency account holds many client brands. Four kinds of people touch an email (research §1, persona D and E):

| Person | What they do in Athanic | Holds a seat |
|---|---|---|
| **Strategist or account lead** | Sets up a client brand, writes the brief, chooses products, sends for approval | Yes |
| **Designer** | Fills image zones, refines layout and copy, checks mobile and dark previews | Yes |
| **Klaviyo technician** | Connects the client's Klaviyo account, pushes the finished email, confirms it arrived intact | Yes |
| **Client approver** | Opens a link, comments, approves or asks for changes | No |

In a small agency one person is the first three. The app must not force a hand-off between seats; it must only make one possible.

What this persona is buying, from the research: an agency email is priced near $300 and a pod ships roughly 8–10 campaigns a week per large account, with approvals named as the bottleneck (research §1 findings 2–3, §5). The product therefore has to remove hours from the designer and technician, and days from the approval loop. A faster first draft that still needs a rebuild in Figma removes neither.

---

## 3. The journey

Six steps. Each has one job and one thing the person leaves with.

### 3.1 Add a client brand

- Input: the brand's site address, and past emails if the agency has them (uploaded, or pulled from Klaviyo once connected).
- Athanic builds the brand kit in the background (about five minutes measured on one real brand) and shows it for correction: logos, colours with their roles, fonts, voice, and the reference emails it will design from.
- The kit is corrected in a form, not in chat. Every competitor ships a review step here and documents the same failure cases: a bot-check page read as the brand, light and reversed logos confused, heading and body fonts swapped, colour roles guessed wrong (research §3). The screen should make those five things the easiest to fix.
- Connect the store and Klaviyo here or later; neither blocks a first email.
- Leaves with: an approved kit, version 1.

### 3.2 Brief and choose products

This is the founder's product step, and it replaces the "wait and see what comes back" moment with a decision the user actually wants to make.

1. The user writes a short brief: what the email is for, the offer, dates, and roughly which products ("the winter drop, lead with the parka").
2. Athanic returns a **recommended product list** from the store's catalogue within seconds: each with photo, name, price, availability and one line on why it fits the brief. It also proposes a hero.
3. The user adds, removes, reorders, picks which photo of each product to use, and confirms.
4. Athanic shows a short **run summary** before starting: what it will make, how long the first draft will take, and what it will cost in credits. Showing cost and time before a long run is the published guidance (research §3, Nielsen) and unpredictable cost is a named source of distrust (research §4).

Leaves with: a confirmed brief, a product list with facts fixed from the store, and a started job.

### 3.3 The staged reveal

The wait is split so the user always has something to do.

| Moment | What the user sees | What they can do |
|---|---|---|
| At 1–3 minutes | The plan: sections in order, the idea for each, where products sit | Stop and redirect before time is spent |
| At 3–6 minutes | The designed email: layout, copy, brand assets and chosen product photos in place, and **image zones** where new imagery is needed | Read it, open the previews, gather their own media |
| 4–9 minutes later | The settled draft: the art director has reviewed it and the designer has redrafted once, mostly changing zone sizes and briefs | Fill zones; edit text |
| Whenever they choose | "Finish for me": every unfilled zone is generated in the background | Leave; get a notification when it is done |

An image zone is a real, exactly sized part of the email with a label and a written brief of what belongs there. For each zone the user can:

- **use their own media**: upload, or pick from the brand's asset library and product photos, with a crop and focal point they control;
- **generate from the zone's brief** as written;
- **prompt**: amend the brief in words and generate, and repeat until it is right;
- **leave it** to "finish for me".

These timings were measured on six benchmark campaigns (2026-12-07). The range in the second row is the choice of model: about three minutes with the cheaper designer, about five and a half with the stronger one. The first reveal is therefore minutes, not seconds, and the plan at 1–3 minutes is the first thing the screen can honestly show. Between the first and the settled draft, zones may still move or change size, so the design must show the draft as "being reviewed" and hold zone filling until it settles, or accept that an early upload may need re-cropping.

Two more things the drafts showed. A zoned draft reads as a designed email when real product photos are in it and close to a wireframe when there are none, so the product step in 3.2 is what makes the reveal worth looking at. And the logo and headlines are always live text over a zone, never part of the picture, so a zone can be refilled without losing them.

### 3.4 Refine

- **Click to edit** text, links, buttons and images directly in the preview.
- **Chat scoped to a selection**: select a section, ask for a change, and only that section changes. This is the converged pattern; chat as the only editing surface is the documented failure (research §3 findings 3–4).
- Direct edits and chat edits change the same document. A tool where they diverged is the cautionary case (research §3, v0).
- **Every change makes a version.** Any version can be previewed and restored without losing later ones.
- **Previews:** desktop, mobile, dark.
- **Save a section to the brand's library** from here.

### 3.5 Check and approve

**The checks panel.** One list, each line passed, warned or failed, each failure linked to the place in the email:

- Product facts: every product name, price, discount, code, date and link in the email matched against the store and the brief. Anything in the email that matches neither is flagged as unverified. The wording on screen must be "could not be confirmed, please check", never "all facts verified": measured on planted errors the check catches about 96%, not all. Klaviyo warns its own users that its AI invents products and offers (research §4 finding 1); this panel is the answer to that.
- Mail clients: what will not work in Gmail, Apple Mail and Outlook, and what was repaired automatically.
- Weight against Gmail's clipping limit, contrast, links that resolve, alt text, leftover placeholder text.
- Unfilled image zones. An email with an unfilled zone cannot be pushed.

**The guest approval link.** The strategist sends a link; the client needs no account.

- The client sees the email at desktop and mobile widths, can pin a comment to a place in it, and can press Approve or Request changes. They give a name so comments are attributable.
- The link shows one version. A later edit makes the approval stale and the agency sees that plainly; the client is asked again only when the agency re-sends.
- Comments appear in the editor pinned to the same place, and can be resolved.
- The agency can revoke a link. A link expires.
- **The review is white-labelled.** The agency sets its own name, logo and accent colour once for the account, and can override them per client. With that set, nothing on the page, in the link preview or in the notification emails names Athanic. Until it is set the page carries the agency's name in plain type; Athanic's name is never the default.
- Guest review without an account is established practice in email builders and absent from most of the AI designers (research §3, §4).

### 3.6 Hand off to Klaviyo

- Push the approved version to the client's Klaviyo account as an HTML template with live text, with its images uploaded to Klaviyo so the sent email does not depend on Athanic.
- Also offered: download the HTML and images.
- Say plainly on this screen that the email is edited in Athanic and re-pushed, and that edits made in Klaviyo do not come back. "Later edits do not sync" is a known pain in this category (research §3); stating it beats hiding it.
- Nothing is ever sent or scheduled from Athanic.

---

## 4. Screens

Named by job. The design session decides how they are laid out and whether any are combined.

| Screen | Job | Notes |
|---|---|---|
| Sign in, accept invitation | Get into the agency's account | Email and password today; the sign-in method is an open backend decision |
| **Clients** | See every brand, what is in progress for each, and what is waiting on someone | The agency's home. Switching brand must take one action from anywhere |
| Add a client | Start brand intake | Site address first, everything else optional |
| **Brand kit** | Review and correct what Athanic learned | Form-based; versions; shows the reference emails |
| Brand assets | Logos, product photos, lifestyle photos, past emails | Source of "use my own media" |
| Connections | Store and Klaviyo for this brand | Per brand, not per agency |
| Section library | Saved sections for this brand | Reuse, rename, retire |
| **Campaigns** | The brand's emails by state: draft, in review, approved, pushed | Doubles as the production calendar view agencies already keep elsewhere |
| **New email: brief and products** | 3.2 | Two steps on one surface |
| **Studio** | 3.3 and 3.4 | The centre of the product: preview, zones, chat, versions, previews by device |
| Checks | 3.5 | Likely a panel of the studio |
| Send for approval | Create and manage the guest link | |
| **Guest review** | 3.5, for the client | No account, works well on a phone, white-labelled with the agency's name, logo and accent colour |
| Hand off | 3.6 | |
| Team and account | Members, roles, usage, billing, and the agency's own branding for client-facing pages | Unlimited seats |
| Notifications | "Draft ready", "client commented", "approved" | In-app and email |

States every screen needs designed, not just the happy path: empty, working (with what is happening and how long is left), partly done, failed with what to do next, and out of credits.

---

## 5. What the first usable version contains

| In | Later | Not planned |
|---|---|---|
| Agency account, unlimited seats, many brands | Roles beyond owner and member | Sending or scheduling email |
| Brand intake from a site address, kit review and correction | Kit learning from Klaviyo send history | Audiences, segments, flows |
| Store connection for product data and photos | Stores not on Shopify | Analytics |
| Brief, recommended products, user selection | Calendar planning across a month | A drag-and-drop builder |
| Staged reveal with image zones; fill by upload, library, generation or prompt | Variants side by side | |
| Click-to-edit and chat scoped to a selection; versions | Design reasoning shown; email beside the brand's real sends (both declined for now) | |
| Checks panel with verified product facts | Real mail-client screenshots | |
| Guest approval link with pinned comments, white-labelled with the agency's name, logo and colour | Named approvers, approval chains; the agency's own web address and sending address for review links | |
| Push to Klaviyo as HTML with live text; HTML download | A second ESP; Klaviyo-editable regions | |
| Section library: save and reuse | Library-only and bespoke as a per-brand setting | |
| Credits shown before each run | Billing | |

---

## 6. What the engine and backend must supply

The screens above need these. Status is as of 2026-12-06.

| Capability | Needed for | Status |
|---|---|---|
| Brand intake and kit builder behind the API | 3.1 | Built; run once end to end on a real brand |
| Kit correction (edit, version, re-approve) | 3.1 | Not built |
| **Catalogue intake** from a Shopify store: products, variants, prices, availability, photos | 3.2, verified facts | Built in the engine; worked on nine of twelve benchmark brands with no access. Not yet behind the API |
| **Product recommendation**: brief plus catalogue to a ranked list with reasons | 3.2 | Built in the engine; about six seconds. It finds every product a short brief names and about a third of those it does not, so the user's selection matters |
| Design from a confirmed product list, facts fixed as data, not retyped by the model | 3.3, verified facts | Partly: the engine takes a brief and assets; products are not yet structured input |
| **Zoned first draft** and **zone filling** (upload, generate, prompt), with stage progress reported | 3.3 | Built in the engine and timed. Generating into a zone is untested against the live image service. Not yet behind the API |
| Email as an editable document: addressable sections, text, links, images; an edit applied without redesigning | 3.4 | Not built. The engine writes HTML; the slot map for editing does not exist yet. **Largest piece of new engine work** |
| Scoped chat edit: redesign one section, leave the rest | 3.4 | Not built |
| Versions | 3.4 | Not built; needs campaign and email tables |
| **Fact check**: extract every product claim from the final email and match it to catalogue and brief | 3.5 | Built in the engine; flagged 201 of 210 planted false facts. Does not read text baked into images or perks stated in prose |
| Mail-client checks and repairs | 3.5 | Built; calibrated on 66 emails; not yet tested in real mail clients |
| Guest links: signed, expiring, revocable, one version; pinned comments; approval state | 3.5 | Not built |
| Agency branding stored per account with a per-client override, applied to guest pages, link previews and notification emails | 3.5 | Not built |
| Klaviyo adapter: connect per brand, upload images, create template | 3.6 | Not built |
| Section library | 3.4 | Built in the engine; not exposed through the API |
| Accounts, organisations, row-level security, job queue, storage, worker | Everything | Built; never deployed |
| Usage metering per account | Run summary, credits | Spend is logged per run; not per account |

Three of these decide whether the product feels like the plan: the zoned draft being fast enough to be worth staging, edits applying without a redesign, and the fact check being trustworthy. They should be proven on the benchmark before screens are built on them.

---

## 7. For the design session

**Hand over:** this document, the research document, the brand kit and email examples from the benchmark, and the zoned drafts once they exist.

**Ask it for:**

1. A clickable prototype of the journey in section 3 for one agency with three client brands, including the guest review on a phone.
2. A design system: type, colour, spacing, components and their states, including working, failed and empty.
3. The studio at three sizes of problem: an email with no zones left, one with five zones open, and one mid-generation.

**Constraints to give it:**

- The email is the subject of every screen it appears on. Athanic's own interface stays quiet around it and never styles itself like a client's brand.
- The product name in the interface is Athanic.
- Nothing may imply an email was sent or scheduled.
- Waiting is always shown with what is happening and an honest range for how long is left.
- The guest review must be usable by someone who has never heard of Athanic, on a phone, in under a minute. It is white-labelled: the design system needs a neutral frame that takes an agency's logo and one accent colour and still looks deliberate with neither.
- Accessible to WCAG 2.1 AA.

**Questions it should not settle alone,** because they are product decisions: whether the studio is one screen or a sequence; whether the approval link shows comment threads from earlier versions; what a client sees when an email has unfilled zones (this plan says the agency cannot send it for approval in that state).

---

## 8. Open questions

For the founder:

1. **Which model writes the first draft?** The cheaper designer shows a draft at about three minutes with thinner ideas; the stronger one at about five and a half. A middle path is the cheaper model for the draft and the stronger for the redraft. This needs your eye on the drafts.
2. **May the user fill zones before the draft settles?** The art director changed zone sizes or briefs on every draft reviewed. Waiting is safer; filling early is faster and sometimes wasted.
3. **Should a zone be able to say "the brand must supply this"?** For a named model or a credited photographer, generating is the wrong answer. The art director asked for this twice.
4. **Who owns the store connection?** An agency usually has Klaviyo access for a client and often has no Shopify admin access. Section 9 proposes starting from the store's public catalogue, which needs no access at all.
5. **Pricing unit.** The research found credits with unlimited seats to be the pattern for agencies, and edits metered separately from generations. Not needed for the prototype; needed before billing.
6. **How far does white-labelling go in the first version?** This plan puts the agency's name, logo and colour on the guest page, link preview and notification emails. Serving review links from the agency's own web address, and sending notifications from its own email address, are listed as later because each needs domain set-up by the agency.

For real users (the research could not answer these): what approvers want from a review; whether agencies will route their volume through a tool that takes minutes where competitors take seconds; whether they keep editing in Athanic after the first push.

---

## 9. What Shopify and Klaviyo allow (checked 2026-12-06)

| Question | Finding | Confidence |
|---|---|---|
| Can a store's products be read without the merchant installing anything? | Yes, on the brand's own public domain. Price, compare-at price, availability, variants, images, collections and tags come back. Stock counts, metafields, unpublished products and other markets' prices do not | **Confirmed live on 2026-12-06:** nine of twelve benchmark brands. One is not on Shopify, one blocks automated requests, one is headless and publishes almost nothing this way |
| Is there a route built for agents? | Yes. Each store serves a catalogue endpoint for agents (`/api/ucp/mcp`) with search, lookup and product detail: title, description, URL, price range, media with URLs, variants with price and availability. It asks every caller to identify itself with an agent profile | Tried live: it refuses calls without a published agent profile, and it only searches, so it cannot give a whole catalogue. Not used |
| Is the old `/products.json` address usable? | It still answers on many stores but Shopify does not document it, and some stores block it | Third-party reports only. Not a foundation |
| Can Klaviyo supply the catalogue, since the agency connects it anyway? | Probably not. The Catalogs API documents only custom catalogues created through the API; it does not say it can read products synced by Klaviyo's own Shopify integration | Read in Klaviyo's documentation; the exclusion is implied, not stated |
| Can Athanic push HTML with live text? | Yes. The Templates API creates custom HTML templates. It also has a hybrid type, HTML that the drag-and-drop editor can open, and a native drag-and-drop type built from a structured definition. An account may hold at most 1,000 templates through the API | Read in Klaviyo's documentation. What markup the hybrid type requires was not on the page read, so "Klaviyo-editable regions" is listed as later |
| How does an agency connect many clients? | One connection per Klaviyo account. Each client account authorises Athanic separately | Read in Klaviyo's documentation. Whether an image-upload permission exists as a separate scope was not confirmed |

**Route for products (built):** the tokenless Storefront API on the brand's public domain, because it needs only the store's address and works on day one for an agency with no Shopify access. An installed Shopify app is needed later for stores that block or do not publish to this route, and for stock counts, unpublished products and prices in other currencies. The screens need a clear state for "we could not read this store" with a manual way to add products.

Sources: [Shopify Storefront catalogue for agents](https://shopify.dev/docs/agents/catalog/storefront-catalog) · [Shopify Storefront API](https://shopify.dev/docs/api/storefront/latest) · [Klaviyo Catalogs API overview](https://developers.klaviyo.com/en/reference/catalogs_api_overview) · [Klaviyo Templates API overview](https://developers.klaviyo.com/en/reference/templates_api_overview) · [Klaviyo create template](https://developers.klaviyo.com/en/reference/create_template) · [Klaviyo user-scoped apps](https://developers.klaviyo.com/en/docs/user_scoped_apps)
