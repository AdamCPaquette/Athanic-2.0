# OLIPOP section library — index

Fifteen sections that stack inside `shell.html`. Each one is a single full-width `<table>` with its own flat ground. Build an email the way the brand does: white `header`, then a full-bleed opener, then one to four coloured bands, then `footer`. Every send has exactly one header and one footer.

## How sections meet (read this first)

- **Hard colour changes only.** Every section paints its own ground edge to edge, so two sections meet as a straight colour change. There are no rules, waves or shadows.
- **Every text band has 48px of padding top and bottom** (40px on phones) and 40px at the sides (24px on phones). Image-only sections (`image-full`, the image rows of `hero-seamless`, `hero-sticker` and `hero-split`) have no padding.
- **Two sections on the same ground leave 96px between them.** That reads as a pause, as in ref-2. The exception: `story-text` with no headline sits only 64px under the section above, because a headline-less story is a continuation of that section. Only leave out the headline when the section above shares the soft ground.
- **Avoid stacking these pairs, which share a ground:** `bridge` + `product-feature` (mid green), `hero-split` + `stats` (OLIPOP Green), `product-trio` + `cta-band` (leaf), `hero-seamless` + `product-cards` (flavour). Put a different band between them.
- **Grounds by section:**

| Ground | Sections |
|---|---|
| White | header, footer |
| Flavour (campaign) | hero-seamless, product-cards |
| Soft (campaign) | hero-sticker (text half), story-text, offer-panel |
| Mid green `#006953` | bridge, product-feature |
| OLIPOP Green `#034537` | hero-split, stats |
| Leaf `#7FBD5A` | product-trio, cta-band |
| Electric lime `#B5F175` | offer-banner |

## The campaign palette

The flavour colours rotate per campaign. Slots can't recolour a section, so the rotating colours live in one block at the top of `shell.html` (`CAMPAIGN PALETTE`). A campaign changes those hexes once and every flavour section follows. The greens, leaf, lime and cream are fixed. Use one temperature family per email.

| Class | Berry / holiday (default) | Summer (ref-1) | Role |
|---|---|---|---|
| `.bg-flavor` | `#EB7EA5` | `#F19296` | Flavour ground. **Must match the backdrop of the hero-seamless photo.** |
| `.t-flavor` | `#02382C` | `#034537` | Text on the flavour ground. Keep it OLIPOP Green, deepened only as far as body copy needs to reach 4.5:1. |
| `.bg-soft` | `#FDBBC5` | `#E3EED0` | Soft story ground. **Must match the ground of any sticker art.** |
| `.t-soft` | `#55180F` | `#034537` | Body text on the soft ground (maroon only on pinks). |
| `.t-accent` | `#C80E74` | `#006953` | Accent headline and punchline on the soft ground. |
| `.bg-accent` | `#E01483` | `#006953` | Offer panel fill. |
| `.bg-card` | `#FCF5EF` | `#FFD0B6` | Card fill in product-cards. |
| `.btn-accent` / `.lbl-accent` | `#FF8D6B` / `#55180F` | `#FF863D` / `#034537` | Accent pill button and its label. |

Render after changing the palette: the contrast checks show any pairing that fails.

## Shared voice and type rules

- Display type is Fraunces 900 standing in for Windsor. It falls back to Cooper Black and then Georgia, so Gmail shows Cooper or Georgia. **Where the lettering is the point (a poster hero, a sticker), letter it into the image.**
- Body copy: 2–3 lines, never more than about 140 characters a block. Chatty, with em dashes and no spaces around them, (parenthetical asides) and at most one exclamation mark per email. Write OLIPOP in caps. American spelling.
- Buttons: 2–3 words. The CSS sets them in caps and tracks them, so write `Shop Now`, not `SHOP NOW`.
- Slots accept simple inline HTML: `<strong>`, `<br>`, `&nbsp;` to keep the last two words of a headline together, and `<span class="nowrap">` around phone numbers and codes.
- Every link slot needs a real `drinkolipop.com` URL. Image alt text says what a reader would miss. For lettered art, the alt text **is** the lettering.

---

## Header and footer

### `header`
The arched wordmark over three nav links (Shop Our Flavors · Store Locator · Subscribe & Save) on white. Fixed, so there are **no slots**. Always first.

### `footer`
White lockup (wordmark plus "A new kind of soda.™"), an OLIPOP Green band of three links (Find Your Flavor > · Store Locator > · Ingredients >), then grey social icons, the unsubscribe line, the postal address and a quiet view-in-browser link. Fixed, so there are **no slots**. Always last. The band above it should be coloured, never white.

---

## Openers (choose one per email, directly after the header)

### `hero-seamless`: headline on the flavour ground, product rising from below (ref-3)
**Use for** a flavour launch, a return or a hero product. Text is live, so it survives image blocking. Ground: flavour.

| Slot | Required | Guidance |
|---|---|---|
| `eyebrow` | optional | 1–3 words, e.g. "Limited edition", "New flavor". Leave it out more often than not. |
| `headline` | yes | 2–5 words over two lines, Title Case. About 22 characters a line at most. "Pomegranate Sparkle Is Back". |
| `image` + `image_alt` | yes | **3:2 landscape, 1200×800.** Studio seamless: can (and/or a glass over ice) tilted 10–15°, heavy condensation, on a flat backdrop that **exactly matches `.bg-flavor`** (measure it with `athanic palette` and update the palette if needed). Product in the lower two-thirds, cut off by the bottom edge. Top 15–25% empty backdrop. No text in the image. |
| `body` | yes | 2–3 lines. |
| `cta` + `cta_href` | optional | OLIPOP Green pill. |

### `hero-sticker`: illustration or mockup, then sticker lettering (ref-2)
**Use for** teasers, collabs, mascot or limited-edition stories, anything playful. Two images stacked: a full-bleed art panel, then a sticker headline on the soft ground with a lead paragraph.

| Slot | Required | Guidance |
|---|---|---|
| `art` + `art_alt` | yes | **3:2, 1200×800.** Flat, chunky sticker-style illustration (white die-cut outlines, flat fills) or a playful mockup such as a phone lock screen with an OLIPOP text. Its own saturated ground, ideally `.bg-accent` magenta, so it meets the soft band with a hard edge. No body copy in the art. |
| `sticker` + `sticker_alt` | yes | **Lettered image, about 2.6:1, 1140×436.** The headline lettered in a heavy Windsor-style serif: white letters inside one thick magenta (`.bg-accent`) die-cut outline. Two short lines, sentence case: "Guess who's back", "A sweet surprise". Crop tight to the lettering, on the **exact `.bg-soft` hex**, or as a transparent PNG with a hard edge (no glow). Alt = the words. |
| `lead` | yes | 2–3 lines in maroon. |
| `cta` + `cta_href` | optional | Accent pill. Usually left out: let `offer-panel` or `story-text` carry the action. |

Usually followed by `story-text` with no headline (it continues the soft ground), then `offer-panel`.

### `hero-split`: text half and photo half, dark (new for the library; the card pattern scaled up)
**Use for** announcements that need punch in little height: gift guides, bundles, a store launch, a second opener mid-email. Two columns on OLIPOP Green. The photo is on the right and the text on the left, centred in its half. On phones the photo stacks first.

| Slot | Required | Guidance |
|---|---|---|
| `image` + `image_alt` | yes | **About 4:5 portrait, 600×736.** Sunny outdoor lifestyle or surreal scale play (can on a giant fruit). The subject is centred, because the image shows at 300px on desktop and full width on phones. |
| `eyebrow` | optional | 1–3 words in lime caps. |
| `headline` | yes | 2–4 words, about 11 characters a line (the column is narrow). "Gift the Good Stuff". |
| `body` | yes | 1–2 short lines, at most 90 characters. |
| `cta` + `cta_href` | optional | Leaf pill with a green label. 1–2 words ("Shop Gifts"). |

### `image-full`: a full-bleed image, linked
**Use for** (a) **a lettered poster hero** in the style of ref-1 ("Time for Some Summer Lovin'"), where the headline is lettered into the photo so it stays Windsor in every client, or (b) a **photo break** between bands. Can open the email or sit anywhere.

| Slot | Required | Guidance |
|---|---|---|
| `image` + `image_alt` | yes | **Poster: 4:5, 1200×1504. Break: 3:2, 1200×800.** Poster: a cream (`#FFF6EA`) Windsor-style headline of two lines in the top third, over open sky or a seamless backdrop, with no scrim. Below it, hands raising condensation-beaded cans from the bottom edge, or a studio product shot. Break: a pour-and-splash or flavour photo on a flat flavour ground. Never put body copy or buttons in the image. The alt text carries the headline and what the photo shows. |
| `href` | yes | Where a tap goes (product or collection). |

---

## Telling a story

### `story-text`: words on the soft ground (ref-2 body)
**Use for** the narrative: a teaser, a collab, why a flavour exists. A headline, a paragraph, an optional accent punchline, an optional second paragraph and an optional button.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | optional* | 2–6 words in accent magenta. *Leave it out only when this follows another soft-ground section, typically `hero-sticker`. Then the band reads as a continuation. |
| `body` | yes | 2–3 lines. |
| `punchline` | optional | One line in display type, a wink: "But we've already said too much." At most 30 characters. |
| `body_2` | optional | 2–3 lines. Only use it with a punchline above it. |
| `cta` + `cta_href` | optional | Accent pill. |

### `bridge`: a quiet statement on mid green (ref-3)
**Use for** connecting two loud sections: a thank-you, a one-liner that sets up the next band, a sign-off before the products. No image, no button.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | yes | One sentence, 2–3 lines, in cream. Sentence case is fine. "Of course, the highlight of it all was you, OLIPOP fam." |
| `body` | optional | One line, about 60 characters. |

### `stats`: proud numbers on cream cards (ref-3)
**Use for** year-in-review, impact, milestones, "by the numbers". Ground: OLIPOP Green.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | yes | 1–3 lines in cream, ending in a colon is fine: "Together, we've achieved so much. Like:" |
| `stats` (repeat) | yes | **2–4 items; 3 looks right.** Each has a `figure` (at most 6 characters: "12.8M", "~26K", "9g") and a `label` (one line, about 50 characters, lowercase start: "pounds of sugar removed from the American diet"). |
| `closing` | optional | 1–2 lines in white. |
| `cta` + `cta_href` | optional | Red-orange pill with a cream label. |

---

## Presenting product

### `product-cards`: rounded flavour cards with a rising can (ref-1)
**Use for** 2–4 flavours, each with a punny line and its own button: summer line-ups, "pick your flavor", a collection. Ground: flavour. Cards: `.bg-card`.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | optional | 2–5 words above the cards. |
| `cards` (repeat) | yes | **2–4 items; 3 looks right.** Each has:<br>• `name`: a punny line of 2–4 words that breaks into 2–3 short lines ("Sip Some Vacation Vibes"), at most 12 characters a line.<br>• `cta`: 1–2 words ("Stock Up").<br>• `href`.<br>• `image` + `image_alt`: **about 1:1.04 (e.g. 570×590), transparent PNG.** One can, tilted 10–15°, with condensation, **cut off at the bottom edge so it rises out of the card** (crop just above the flavour name), with the rim near the top. |

### `product-feature`: one product in depth
**Use for** a single hero SKU or pack with facts: a 12-pack, a variety pack, a gift, a new size. A big cream card on mid green: pack shot, eyebrow, name, fact line, copy, button.

| Slot | Required | Guidance |
|---|---|---|
| `image` + `image_alt` | yes | **About 3:2 to 1.45:1, at least 928px wide, transparent PNG** on the cream card. A whole pack or can shown upright, with empty margins cropped away. |
| `href` | yes | Used by the image and the button. |
| `eyebrow` | optional | 1–3 words: "The easy gift", "New size". |
| `name` | yes | The product name, at most 2 lines. Use `&nbsp;` to keep "12 Pack" together. |
| `facts` | optional | 2–3 facts separated by `&middot;`: "9g fiber · 12 cans · 4g sugar". Only verified numbers. |
| `body` | yes | 1–2 lines. |
| `cta` | yes | 1–3 words. |

### `product-trio`: a three-up shelf
**Use for** a round-up of exactly three flavours (classics, a variety pack's contents, "also try"). It stays three across on phones, where the notes are hidden. No prices. Ground: leaf.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | optional | 1–3 words: "Cozy Classics". |
| `products` (repeat) | yes | **Exactly 3** (2 works, 4 gets cramped). Each has:<br>• `image` + `image_alt`: an upright transparent can cutout (the `brand/assets/product-*-can.png` files), shown at 112px.<br>• `name`: the flavour name.<br>• `note` (optional): 2–3 words, desktop only.<br>• `cta`: "Shop &gt;".<br>• `href`. |

---

## Stating an offer

### `offer-banner`: the sale itself
**Use for** a percentage or dollar offer, BOGO, free shipping, Black Friday. This is the biggest type in the library, on electric lime (the brand's sale colour). Use one per email.

| Slot | Required | Guidance |
|---|---|---|
| `eyebrow` | optional | 1–3 words: "Holiday Sale", "Black Friday". |
| `offer` | yes | **At most about 8 characters**: "25% Off", "BOGO", "$10 Off". |
| `terms` | yes | One line: what and until when. |
| `code` | optional | "Code: CHEERS25", shown in a white chip. |
| `cta` + `cta_href` | yes | 2–3 words. |
| `fine_print` | optional | One line of exclusions, at most 80 characters. |

### `offer-panel`: a saturated rounded panel (ref-2)
**Use for** sign-ups and smaller asks: SMS first dibs, early access, a member code, subscribe & save. Ground: soft. Panel: accent.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | yes | A question or tease of 2–5 words in cream: "Want exclusive first dibs?" |
| `body` | yes | 2–3 lines. Bold the keyword and number, and wrap the number in `<span class="nowrap">`. |
| `code` | optional | A short code in a cream chip. |
| `cta` + `cta_href` | yes | Accent pill: "Text to Sign Up" (an `sms:` link is fine) or "Subscribe & Save". |

### `cta-band`: closing nudge (ref-1 "Keep It Chill")
**Use for** the last band before the footer. One idea and one button. Ground: leaf, with an OLIPOP Green button.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | yes | 2–4 words, Title Case, often an idiom: "Keep It Chill". |
| `body` | yes | 2–3 lines. |
| `cta` + `cta_href` | yes | "Stock Up", "Shop Now". |

---

## Recipes from the references

- **Ref-1 (summer promo):** header → image-full (lettered poster) → product-cards → cta-band → footer.
- **Ref-2 (teaser):** header → hero-sticker → story-text (no headline, with punchline) → offer-panel → footer.
- **Ref-3 (year in review):** header → hero-seamless → bridge → stats → footer.
- **Sale:** header → image-full or hero-split → offer-banner → product-trio → cta-band → footer.

## What the library cannot do yet

- Card fills and buttons can't vary **per card** inside one `product-cards` list, and cards can't alternate text-left and text-right. Ref-1 does both. A repeat produces identical markup, so all cards share `.bg-card` and `.btn-accent`.
- A section's colour can't be changed from a slot; it changes per campaign through the palette block. Two different flavour grounds in one email need a hand edit.
- There is no reversed logo and no fruit-sticker illustration set. Ask the client for both.
- There is no live text set over photography; the ref-1 hero style has to be baked into `image-full`.
