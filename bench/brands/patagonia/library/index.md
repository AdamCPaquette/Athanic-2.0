# Patagonia section library

Sixteen sections for building Patagonia emails: launches, sales, stories, round-ups and activism. Every
section is one root `<table>` that fills the 600px container. They share the classes in `shell.html`.
`specimen-desktop.jpg` shows all sixteen in one email.

---

## 1. Read this first

### One ground, one ink per campaign: the palette block
Patagonia picks **one muted ground and one ink** for each campaign. Sections never hard-code a campaign colour.
They only use the palette classes in the `CAMPAIGN PALETTE` block of `shell.html`. To re-colour the whole
library, edit those hex values once per campaign. Don't change the sections.

| Class | Role | Stone / Blue (default, ref-3) | Navy / Sage (ref-1) | Cream / Black (ref-2, Books & activism) | Teal (site, seasonal) |
|---|---|---|---|---|---|
| `.gr` | Ground | `#E5E2D9` | `#2B3C4E` | `#F6F0E0` | `#0096AF` |
| `.ink` | All type on ground | `#0B589C` | `#FFFFFF` | `#000000` | `#FFFFFF` |
| `.bt` / `.bt-a` | Solid button fill / label | `#0B589C` / `#FFFFFF` | `#FFFFFF` / `#2B3C4E` | `#000000` / `#FFFFFF` | `#FFFFFF` / `#0096AF` |
| `.bo` / `.bo-a` | Outline button border / label | `#0B589C` | `#FFFFFF` | `#000000` | `#FFFFFF` |
| `.ul` | Underlined text links | `#0B589C` | `#FFFFFF` | `#000000` | `#FFFFFF` |
| `.fr` | 1px hairline frames | `#0B589C` | `#FFFFFF` | `#000000` | `#FFFFFF` |
| `.pn` / `.pn-ink` / `.pn-bo` / `.pn-a` | Inset panel under photos and product cards, plus its type and outline button | `#0B589C` / `#FFFFFF` | `#A7C0BC` / `#283A48` | `#000000` / `#F6F0E0` | `#F3F4EF` / `#0096AF` |
| `.of` … | Promo pair (offer-skyline) | cobalt `#1A2C78` + cream `#F4EBCE`. Fixed, because the skyline art is drawn in these colours. |||

These never change: the black promo strip, the white footer, and footer type in grey `#767676`. The refs use
`#999999`, but it fails 4.5:1 contrast on white, so the library darkens it.
The coral `#ED7A55` sale ground takes black ink. Use it only with the Cream/Black ink values.
**Don't** put two pastels together (for example a sage panel on a stone ground), and don't use more than two non-photo colours in one view.

### How sections meet (the spacing contract)
- Every ground section has **48px of ground above and below** its content (36px on phones) and 36px side
  margins (a 528px column; 24px on phones). Any two sections therefore sit **96px apart** (72px on phones), in any order.
- **Full-bleed** rows (the `header` hero and `image-full`) have no padding. They meet their neighbours with a hard edge.
- `button-row` is the one exception. It **attaches to the section above it**: 8px top padding, so it sits 56px below the previous content.
- There are no rules or dividers. Colour changes are the only separators. `footer` is white and always comes last.
- Avoid stacking two full-bleed images. Put a ground section between them.

### Type
Ridgeway → Hanken Grotesk, Copernicus → Newsreader, Founders heavy → Archivo 800. Every role has a full fallback
stack. Gmail shows Helvetica/Arial and Georgia, which the brand accepts. **Sans means product, serif means editorial, heavy grotesk means activism.**
Don't mix serif and poster headlines in the same section. Don't colour individual words.

### Slot conventions
- Text slots accept simple inline HTML: `<br>`, `<em>` (titles only, e.g. *Protest*), `&rsquo;`, `&reg;`.
- Every image slot `x` takes `x_alt`. Leave alt empty only for purely decorative art (the skyline). When an image carries baked lettering, **the alt must repeat that lettering**.
- Links: `*_url`. Use real patagonia.com destinations. Asterisks in offer copy (`*`, `**`) must have matching text in the footer `legal` slot.
- Voice: plain, warm, a little dry. Headlines are sentence case and end with a full stop when they're statements. No exclamation marks, urgency, superlatives or emoji. Buttons are a verb or a destination in Title Case, with no arrows.

---

## 2. Sections

### `header` — promo strip, plus either a photo hero or a masthead
**Use:** At the top of every email. It covers both of the brand's headers:
- **Commercial:** `promo` + `hero`. A black 35px strip, then a full-bleed photo that has the **white wordmark baked in**.
- **Books / activism / editorial:** `masthead` (+ `sublabel`), usually without `promo`. A wordmark centred on the ground.

Supply either `hero` or `masthead`, never both.

| Slot | Guidance |
|---|---|
| `promo` *(optional)* | One line, ≤ 40 characters, factual: "Free Shipping on Orders over $99*". |
| `hero`, `hero_alt`, `hero_url` *(optional)* | **600px wide, 4:5 to 5:6 portrait (1200×1440 source).** Real people in real terrain, daylight, no posing, with open sky or a quiet area in the top 25%. **The white patagonia wordmark is baked in**, about 38% of the width (~230px), centred, ~45px from the top. Alt starts with "Patagonia." and then describes the scene. |
| `masthead`, `masthead_alt` *(optional)* | Path to the wordmark file: `brand/assets/logo.png` (black) on light grounds, or a white copy on dark grounds. Shown 210px wide. Alt: "Patagonia". |
| `sublabel` *(optional, needs masthead)* | Sub-brand in caps, ≤ 16 characters: "BOOKS®", "WORN WEAR®", "ACTION WORKS". |

### `image-full` — full-bleed image or designed graphic
**Use:** For a breakout product graphic, a lettered sale graphic, or a big photo section break. It's the only edge-to-edge section in the body.
**Designed graphics with lettering go here.** Examples: the texture band with a product hanging into the ground
(ref-3's "TORRENTSHELL 3L"), or the coral down-hoody sale hero with the offer lettered into its empty left half.

| Slot | Guidance |
|---|---|
| `image`, `image_alt`, `image_url` | **600px wide, any height from 3:2 to 4:5 (source 1200px wide).** *Breakout:* a fabric close-up texture band over the top ~55%, with an eyebrow in caps and a 2–3 line sentence-case line in white Ridgeway-style type. Below it, the flat campaign ground (**the exact `.gr` hex**), with the garment hanging across the edge and a soft natural shadow. *Lettered sale graphic:* flat ground or paper texture, headline in black or white on the empty side, nothing busy. Alt repeats all the lettering. |
| `cta`, `cta_url` *(optional)* | Outline pill under the image, 1–2 words ("Explore", "Men's"). |
| `cta2`, `cta2_url` *(optional, needs cta)* | Second pill for a Men's/Women's pair. |

### `opener-statement` — big sans headline on the ground
**Use:** The product-voice opener, right after the header ("Shorts for the pursuit.", "Stay Out, Stay Dry"). It also works as a chapter opener mid-email. It's type only, so put an image section next to it.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Caps product line or season, ≤ 24 characters. |
| `headline` | 2–6 words, 1–2 lines at 66px (46px on phones). Sentence case, full stop. |
| `body` *(optional)* | 25–50 words, 3–5 lines. What the gear does in real weather, with a light touch of humour. |
| `cta` / `cta2` (+ `_url`) *(optional)* | Outline pills. Use one, or a Men's/Women's pair. |

### `story-lede` — editorial opener with a serif headline
**Use:** The top of a story or essay email, or to introduce a story mid-email. Serif headline, byline and standfirst, then an inset photo, then an underlined "Read the Story" link (a link, not a button, which keeps it quieter than commerce).

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | "PATAGONIA STORIES", "PATAGONIA BOOKS". |
| `headline` | 2–5 words in title case, no full stop ("Running Led Me Home"). Up to two lines at 52px. |
| `byline` *(optional)* | "By Firstname Lastname". |
| `body` | Standfirst, 25–45 words. Sets up the tension without giving the ending away. |
| `image`, `image_alt` | **528px wide, 16:9 to 3:2.** Documentary: the subject in their place, often moving, face turned away or blurred. No posing. |
| `link`, `link_url` | "Read the Story", "Read the Essay". The image also links here. |

### `manifesto` — activism poster headline
**Use:** Books, Action Works, petitions, anything that asks the reader to act ("An invitation to act.", "What is your role in this moment?"). It's the heaviest type in the library. It looks best on the Cream/Black palette and follows naturally after `framed-image`.

| Slot | Guidance |
|---|---|
| `headline` | 3–7 words, ≤ 2 lines at 54px heavy grotesk (36px on phones). Statement or question, with punctuation. |
| `body` | 30–60 words. Direct and specific: names, numbers, dates. |
| `feature`, `feature_url` *(optional)* | A large underlined destination, e.g. "Patagonia Action Works". |
| `cta`, `cta_url` | Solid square button: "Take Action", "Purchase Book", "Sign the Petition". |

### `story-card` — photo over a solid panel
**Use:** One story or mission piece inside a commercial email ("Running Led Me Home", "A Strong Finish"). The panel colour comes from `.pn`. Put one per email, usually near the end.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **528px wide, 3:2 to 16:9.** Lifestyle or behind-the-scenes (repair bench, R&D lab, field crew). Top corners are rounded 12px. |
| `eyebrow` *(optional)* | Caps label, rarely needed. |
| `headline` | Serif, 2–5 words in title case, ≤ 2 lines. |
| `byline` *(optional)* | "By …". |
| `body` | 25–55 words. Mission copy can be technical (PFAS, Fair Trade); keep it plain. |
| `cta`, `cta_url` | Outline pill in panel ink: "Read the Story". |

### `framed-image` — hairline-framed poster or archival image
**Use:** Activism posters, pull-quote portraits and archival photos, framed like a printed page (ref-2). **The image carries the lettering**: quote, name caption, "FIRST EARTH DAY" tags.

| Slot | Guidance |
|---|---|
| `image`, `image_alt`, `image_url` | **494px inside the frame (source ~1000px wide), 4:5 to 1:1.** Cream paper `#F6F0E0`, heavy tight black grotesk (leading ~1.0), hanging curly quotes, B&W or duotone halftone cut-out portraits or archival photos with grain, and names in caps. Keep ≥ 24px of inner margin in the art. Alt repeats the quote and names who is pictured. |
| `label` *(optional)* | A live heavy-grotesk caption under the art, ≤ 30 characters ("The Clean Water Act"). |

### `quote` — live pull-quote
**Use:** A voice from a story, an athlete, an activist, or a customer repair. It can't be baked or translated as an image, and it's the quieter partner to `framed-image`. It's set left-aligned like a poster, with a hanging opening quote mark.

| Slot | Guidance |
|---|---|
| `quote` | 12–30 words, no quote marks (the section adds them). Something a real person would say. |
| `attribution` | Name, shown in caps. |
| `role` *(optional)* | Who they are and where, ≤ 60 characters. |

### `product-feature` — one product, centred
**Use:** The hero product of an email, or stack 2–3 of them as a round-up (ref-3's TORRENTSHELL / BOULDER FORK / OUTDOOR EVERYDAY rhythm).

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Product line in caps: "NANO PUFF®", "TORRENTSHELL 3L". |
| `headline` | One sentence, 10–18 words, 36px medium, ending with a full stop. What it does and where: "Streamlined and low-profile protection for backcountry hikes or stalking trout." |
| `image`, `image_alt` | **528px wide, 1:1 to 4:5.** A catalogue cutout, front or slight three-quarter view, P-6 patch visible, soft natural shadow, **on the exact `.gr` ground hex** (or a transparent PNG with a baked shadow). |
| `cta` / `cta2` (+ `_url`) | Outline pill(s): "Explore", or "Men's" / "Women's". |

### `product-pair` — two-up product cards
**Use:** Several products of one kind (shorts, packs, gifts). Each **row** holds two cards, and the cards stack on phones. **Use 1–2 rows (2–4 products).** For more, put `photo-inset` between pairs, as ref-1 does, rather than adding a third row.

| Slot (per row item) | Guidance |
|---|---|
| `l_image` / `r_image` (+ `_alt`) | **258px wide (source ≥ 520px), 1:1.** A product photo or cutout on a pale or flat ground. The panel colour carries on below it. |
| `l_url` / `r_url` | Product or category page. It links both the image and the name. |
| `l_size` / `r_size` *(optional)* | A short spec label: `8″`, `800-fill`, `30L`. |
| `l_name` / `r_name` | Product name, ≤ 24 characters if you want it on one line. |
| `l_point1` / `r_point1` | Feature, 2–4 words. |
| `l_point2` / `r_point2` *(optional)* | Second feature, 2–4 words. |

### `collection` — headline, flat-lay and category buttons
**Use:** Gift guides, "shop by" round-ups, and new-season overviews where the reader picks a door.

| Slot | Guidance |
|---|---|
| `headline` | 2–5 words, 48px sans, ending with a full stop ("Gifts that get used."). |
| `body` *(optional)* | 15–30 words. |
| `image`, `image_alt` | **528px wide, 3:2.** An overhead flat-lay in a loose grid on pale grey `#E5E9EA`, or a group shot. Alt lists the items. |
| `categories` (repeat: `label`, `url`) | **2–4 items**, 1–2 words each: "Men's", "Women's", "Kids'", "Packs". On phones they wrap into rows. |

### `offer-skyline` — the flat, confident sale block
**Use:** Web Specials, seasonal sales, member offers. Use one per email. It's loud only in colour: cobalt and cream, with the drawn skyline. The rule is still "set a 50%-off offer as quietly as a book launch".

| Slot | Guidance |
|---|---|
| `graphic`, `graphic_alt` | **528px wide, ~3:1.** Default: `brand/assets/graphic-mountain-skyline-cream-cobalt.jpg`. A replacement must be flat two-colour art whose bottom edge is solid cobalt `#1A2C78`, so it runs into the panel. Leave the alt empty when it's decorative. |
| `headline` | 1–3 words, use `<br>` to stack ("Web<br>Specials"). |
| `offer` | Flat facts, ≤ 2 short lines: "Now Up to 50% Off.<br>Online Only.**". |
| `cta`, `cta_url` | Solid cream button: "Explore", "Shop the Sale". |

### `offer-note` — quiet offer reminder
**Use:** A one-line reminder of an offer, placed lower in the email, after a story, or in a mostly editorial email where `offer-skyline` would be too loud.

| Slot | Guidance |
|---|---|
| `offer` | One sentence, ≤ 80 characters, with its asterisk. |
| `link`, `link_url` | Underlined destination: "Shop Web Specials". |

### `photo-inset` — a single inset photo
**Use:** Breathing room. Put it between product rows, after an opener, or before a button. It has no text. Credit the photo in the footer.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **528px wide, 3:2 to 16:9.** Lifestyle: a body tightly cropped mid-stride, or a small figure in a big landscape. |
| `image_url` *(optional)* | Where the scene's gear lives. |

### `button-row` — a closing button
**Use:** After a group of products or a photo, to send readers to the whole collection ("Performance Foundations" in ref-1). It **attaches to the section above it** (56px gap), so never use it as the first section after the header.

| Slot | Guidance |
|---|---|
| `cta`, `cta_url` | Solid square, 1–3 words, a destination or a collection name. |
| `cta2`, `cta2_url` *(optional)* | Second solid button, for a Men's / Women's split. |

### `footer` — the fixed sign-off on white
**Use:** Always last. The "Earth is now our only shareholder." module, address, preferences, unsubscribe and view-on-web links are fixed.

| Slot | Guidance |
|---|---|
| `credits` *(optional, but required whenever the email has lifestyle photos)* | "Photo: [who, doing what, where]. PHOTOGRAPHER IN CAPS." For several photos, start with "Photos:" and label each "(Top) … (Middle) … (Bottom)". |
| `legal` *(optional)* | Asterisked terms for `*` free shipping and `**` offers, separated by `<br><br>`. |

---

## 3. Recipes (all from the same sixteen sections)
- **Product launch (ref-3):** header (promo + hero) → opener-statement → image-full (breakout) → product-feature ×2 → story-card → footer.
- **Performance round-up with sale (ref-1):** header → opener-statement → product-pair → photo-inset → product-pair → button-row → story-card → offer-skyline → footer.
- **Books / activism (ref-2):** palette Cream/Black; header (masthead + "BOOKS®") → framed-image → manifesto → framed-image → manifesto → footer.
- **Gift guide:** header → collection → product-pair → quote → offer-note → footer.
- **Pure story:** header (masthead) → story-lede → quote → photo-inset → story-card → footer.

## 4. What the library can't yet do
- There's no live text over photos, because image slots can't drive background images. Anything over a photo or texture has to be baked into the image.
- The overlapping-button-on-hero move from ref-1 can't be built. Hero buttons sit on the ground below the photo.
- The palette changes per campaign by editing the shell, not by a per-email slot. No white wordmark file exists yet (only `logo.png`, which is black).
- There's no three-up grid or price display (on purpose, to match the brand), and no video or animated GIF guidance.
