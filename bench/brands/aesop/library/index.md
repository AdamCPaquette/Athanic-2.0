# Aesop section library

Sixteen sections for assembling Aesop campaigns: launches, offers, editorial stories, product round-ups and notices. Every section is a single `<table>` that sits inside `shell.html` at `<!-- sections -->`.

## House rules (read first)

- **Ground.** Everything sits on cream paper `#FEFEF2`. Three sections change the ground: `opener-split` and `quote-band` (parchment `#F7F5E8`) and `footer` (stone `#ECEADE`, then black `#252525`). Use **at most one parchment section per email**, and don't put `opener-split` next to `quote-band`.
- **How sections meet.** Each section owns half of every gap, so any order works without spacers:
  - cream text sections carry 28px of air above and below, giving 56px between two of them;
  - full-bleed image sections carry 12px, giving 40px from an image to text and 24px between two images;
  - bands carry their air inside the colour, and the neighbour's 28px of cream sits outside it.
  - Use `divider` to mark a change of subject between two cream sections. Don't put it next to a band, an image section or another divider.
- **Type.** Sentence case for every headline. No caps, letter-spacing, italics, exclamation marks, emoji, prices in headlines or percentage-off figures. Use British/Australian spelling, unspaced em dashes (—) and single quotation marks. Say *formulations* and *complimentary*, never "products" in a headline or "free".
- **One action per section.** A solid button, an outline button or an arrowed text link, never two kinds. Button labels are verb-led and short (≤ 24 characters): *Explore Body Care*, *Discover more*, *Opt out*. The `⟶` arrow is built in, so don't type one.
- **Inline HTML in body slots.** Only `<a href="…">` (rendered underlined, for product names inside copy) and `<strong>` (2–3 key phrases at most, as in the welcome email).
- **Images.** Photographs carry **no type**. Aesop doesn't use lettered graphics, badges or designed panels. No section in this library expects text in its image slots, and none should be given it. Art-direct to the kit: tonal, still-life or gesture, soft directional light, fine grain, deep warm blacks, generous negative space. Never bright "clean beauty", smiling models, outdoor sun or flat-lay clutter. Supply every image at 2× its display width or more. Every `image` slot takes an `image_alt` that says what the reader would miss. Use `""` for purely atmospheric tiles whose label already carries the meaning.
- **Packshots** (in `product-grid`, `product-trio` and `product-single`) must be front-on cut-outs on a **flat `#FEFEF2` canvas at 2:3** (for example 460×690), with the product standing at the same baseline and the soft shadow falling right. Any other ground shows as a visible box on the cream.

---

## 1. `header`
**Purpose.** The masthead for every email: a thin ink bar ("View in browser" on the right) and the wordmark on cream, left-aligned at 92px.
**Choose it** always, as the first section.
| Slot | Guidance |
|---|---|
| `teaser` *(optional)* | Left side of the dark bar. 2–5 words, sentence case: *Receive a premium sample*. Leave it out when there is no offer. |
| `teaser_url` | Destination for the teaser. Required if `teaser` is given. |

## 2. `nav-row`
**Purpose.** Skin · Body & Hand · Gifts · Fragrance, centred between two hairlines. It is fixed and has no slots.
**Choose it** directly under `header` for campaigns (ref 2), directly under the opening image (ref 3), or just above `footer` as a way back into the site (ref 1). Use it once per email.

## 3. `opener-image` (picture first)
**Purpose.** A full-bleed photograph, then a lead headline, body and a solid button below it on cream. This is the default opener for launches, welcome emails and brand stories (refs 1 and 3).
**Differs from** `opener-text` (words before picture) and `opener-split` (side by side on a band).
| Slot | Guidance |
|---|---|
| `image`, `image_alt` | Full-bleed at 600px wide, landscape 3:2 (1200×800) or near-square (1200×1060–1200). One subject with generous air: the hero product held in hands, or the range on plinths. No type on the image. |
| `url` | Destination of the image and the button. |
| `headline` | H1, 3–5 words, sentence case, often a comma-balanced phrase: *Potent and precise*, *Welcome to Aesop, Andrew*. |
| `body` *(optional)* | 1–2 sentences, about 25–40 words. You may underline-link the product name. |
| `body2` *(optional)* | A second paragraph, for welcome or account emails. Keep it to one sentence or two. |
| `button_label` *(optional)* | Solid ink button: *Explore more*, *Visit your account*. |

## 4. `opener-text` (words first)
**Purpose.** A lead headline, body and solid button, then a full-bleed photograph that closes the section (ref 2: *Every splash, a joyful act*). Use it for a category or seasonal campaign where the idea leads. It also opens a second chapter mid-email.
| Slot | Guidance |
|---|---|
| `headline` | H1, 3–6 words. |
| `body` *(optional)* | 1–2 sentences, up to about 40 words. Body text stops at a 440px measure. |
| `button_label` *(optional)*, `url` | Solid button. `url` also links the image. |
| `image`, `image_alt` | Full-bleed, landscape 3:2 or wider 7:4 (1200×800 / 1200×686). Moody and tonal, with the product small or off-centre, such as bottles on wet glass or reflective black. |

## 5. `opener-split`
**Purpose.** A parchment band with a portrait photograph filling its left half and the headline, body and button on the right. Use it for gifting, a single hero formulation or an invitation. It is the most "designed" opener. On phones the photograph stacks on top.
**Choose it** when a portrait image is stronger than a landscape one, or to open a second chapter with a change of ground. This is the email's one parchment section unless `quote-band` is also used further away.
| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **Portrait 2:3** (600×900). Shown 300px wide on desktop and full width on phones, so keep the subject in the lower-middle with plain wall above. Plinth, bottle, a single hand. |
| `headline` | H1, 3–5 words. It wraps to 2–3 lines in the half column, so prefer short words. |
| `body` *(optional)* | 1–2 sentences, at most about 30 words. |
| `button_label` *(optional)* | Solid button, ≤ 16 characters in this narrower column. |
| `link_label` *(optional)* | An arrowed text link, used instead of the button. Don't use both. |
| `url` | Destination for the image, button and link. |

## 6. `text-block`
**Purpose.** A heading plus prose with no image. Use it to state an offer (*A fleeting opportunity*), a courtesy notice or opt-out (*Your wishes, heeded*), a service message, or a bridge paragraph between chapters (refs 2 and 3).
| Slot | Guidance |
|---|---|
| `heading` | H2, 2–5 words. |
| `body` *(optional)* | 1–3 sentences. For offers, state the gesture plainly: *a complimentary 15mL sample … with online orders over $145*. |
| `body2` *(optional)* | A second paragraph. |
| `terms` *(optional)* | One line of small print at 13px: exclusions and dates. |
| `button_label` + `button_url` *(optional)* | Solid button, for the email's main action. |
| `outline_label` + `outline_url` *(optional)* | Outline button, for secondary or administrative actions: *Opt out*, *Explore*. |
| `link_label` + `link_url` *(optional)* | Arrowed text link, the quietest option: *Explore products by range*. |
Pick exactly one of the three actions, or none.

## 7. `image-full`
**Purpose.** A single full-bleed photograph and nothing else: a pause between chapters, or a mood image before an offer or notice.
| Slot | Guidance |
|---|---|
| `image`, `image_alt` | 600px wide; 3:2, 7:4 or square. A wide calm still life (plinths, store interior, wet glass). Never two in a row. |

## 8. `feature-rows`
**Purpose.** A stacked list of small 3:2 images on the left with a title, short body and *Discover more ⟶* on the right (ref 3). Use it for benefits of a formulation, steps of a ritual, or three short stories. On phones the rows stay side by side with the image at 40%.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | H2 above the rows. Usually omitted when it follows an opener and a `divider`. |
| `items` (list) | **2–4 items; 3 looks right.** |
| ↳ `image`, `image_alt` | 3:2, 370×246 or larger. Close crops of hands and gestures on one tonal backdrop. Keep all rows in the same colour family. |
| ↳ `title` | H3, 2–4 words: *Addresses dark spots*. |
| ↳ `body` *(optional)* | One sentence, ≤ 20 words. |
| ↳ `link_label` *(optional)*, `url` | *Discover more*. |

## 9. `card-pair`
**Purpose.** Two-column editorial cards, each with a 3:2 image, title, two or three lines of body and a bold link with no arrow (ref 1, *Explore aesop.com*). Use it for site sections, stores, the reading room or two parallel stories. They stack on phones.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | H2 above the cards. |
| `rows` (list) | Each item is **one row of two cards**. Use **1 or 2 rows** (2 or 4 cards). |
| ↳ `a_image`/`b_image` + `_alt` | 3:2, 532×355 or larger. Pair images of different hues but similar tonality: slate blue store and blush books. |
| ↳ `a_title`/`b_title` | H3, 2–5 words. Keep both titles a similar length so the body copy lines up. |
| ↳ `a_body`/`b_body` | 1–2 sentences, 15–25 words. |
| ↳ `a_link_label`/`b_link_label`, `a_url`/`b_url` | Bold link, 1–3 words: *Read articles*, *Discover our locations*. |

## 10. `category-tiles`
**Purpose.** Four portrait tiles, each labelled with a range name and `⟶` (ref 2). Use it for navigation into ranges after a category opener. They become 2×2 on phones.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | H2. Often omitted when it follows `opener-text`. |
| `tiles` (list) | **Exactly 4** (3 also works). |
| ↳ `image`, `image_alt` | **Portrait 3:4** (300×400 or larger). Each tile is one product family in its own tonal setting. Vary the colour across the four, but keep the light consistent. Alt text may be `""` because the label names the tile. |
| ↳ `label`, `url` | Range name in Title Case as on the site, 1–3 words: *Hand Care*, *Balms and Oils*. |

## 11. `product-grid`
**Purpose.** Packshots floating on cream, each with a bold centred name and scent notes. No prices (ref 2, *For bath and basin*). Use it for round-ups and "formulations to know". It becomes 2-up on phones.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | H2, 2–5 words. |
| `products` (list) | **3 or 4 items; 4 is the house look.** Don't use more than 4, which would make a second row. |
| ↳ `image`, `image_alt` | **2:3 packshot on flat `#FEFEF2`** (see House rules). Shown at most 120px wide. |
| ↳ `name`, `url` | Full product name. It wraps to 2–3 lines. |
| ↳ `notes` | Scent notes, three adjectives in sentence case: *Citrus, woody, herbaceous*. |

## 12. `product-trio`
**Purpose.** A heading in a narrow left column, with three packshots to its right (ref 3, *Joining a time-honoured trio*). Use it for a range addition, a regimen or a set of three. It reads as an argument ("these three belong together"), where `product-grid` reads as a shelf.
| Slot | Guidance |
|---|---|
| `heading` | H2, 3–5 words. It wraps to 2–3 lines in the 140px column, so this is a deliberate effect. |
| `body` *(optional)* | One short sentence at 13px, ≤ 15 words. |
| `link_label` + `link_url` *(optional)* | Arrowed link under the heading: *Discover Hand Balms*. |
| `products` (list) | **Exactly 3.** Same fields as `product-grid` (`image`, `image_alt`, `name`, `notes`, `url`). Shown at most 110px wide. |

## 13. `product-single`
**Purpose.** One small packshot on the left with a heading, body and arrowed link on the right (ref 2, *Complimentary premium sample*). Use it for a gift-with-purchase or sample offer, a single formulation note, or a replenishment reminder. It is the visual way to state an offer. Use `text-block` for the plain way.
| Slot | Guidance |
|---|---|
| `image`, `image_alt` | 2:3 packshot on `#FEFEF2`, shown at most 120px wide. |
| `heading` | H3, 2–5 words: *Complimentary premium sample*, *A fleeting opportunity*. |
| `body` *(optional)* | 1–2 sentences. |
| `terms` *(optional)* | One line of small print. |
| `link_label` *(optional)*, `url` | *Explore products ⟶*. |

## 14. `quote-band`
**Purpose.** A parchment band with a centred literary quotation and the attribution in Optima (ref 1). Use it to close the content area, just before `nav-row` or `footer`. Use it once per email at most.
| Slot | Guidance |
|---|---|
| `quote` | The quotation **without** quotation marks, because single quotes are added. Keep it to one sentence, ≤ 15 words. |
| `attribution` | The author's name only: *Solomon Ibn Gabirol*. |

## 15. `divider`
**Purpose.** An inset 1px `#CECEC4` hairline, with about 44px above and 34px below. It has no slots. Use it between two cream sections that change subject, for example after an opener and before `feature-rows`, or between an offer and a notice.

## 16. `footer`
**Purpose.** It is fixed and has no slots. It contains the stone *Our Services* band (Live Assistance, Click & Collect, Gift Finder, Corporate Gifting), the black block with Sustainability and Links, the postal address, and the legal bar with Unsubscribe and the social links. It is always the last section.

---

## Suggested shapes
- **Launch (ref 3):** header → opener-image → nav-row → divider → feature-rows → product-trio → product-single → divider → text-block (opt-out) → footer.
- **Category campaign (ref 2):** header → nav-row → opener-text → category-tiles → divider → product-grid → divider → product-single → footer.
- **Welcome / brand (ref 1):** header → opener-image (with `body2`) → card-pair (2 rows) → quote-band → nav-row → footer.
- **Gifting:** header → nav-row → opener-split → product-grid → image-full → text-block (offer, with `terms`) → footer.

## What the library cannot yet express
- The ref 3 masthead with the reversed wordmark **over** the hero photograph. A cream wordmark would have to be composed into the photo and the logo row in `header` suppressed. That needs an approved reversed logo file from the client and a header variant.
- Real social glyphs in the footer, which are text links for now (no icon files were supplied, and inline SVG is unsafe).
- A packshot grid on the parchment band (the ref 3 trio sits on parchment). The supplied packshots are cut onto cream, so they would show a box.
- More than four products in one grid, prices, and countdowns. These are deliberately absent.
