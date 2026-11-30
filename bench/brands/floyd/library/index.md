# Floyd section library

There are 16 sections. Every Floyd email starts from `shell.html` (600px fluid container on Paper `#F9F6ED`). Sections are dropped in at `<!-- sections -->`.

## How sections meet (read this first)

- **Every Paper section owns 32px above and 32px below its content** (24/24 on phones). Any two sections therefore meet with a 64px gap (48 on phones), in any order. Don't add spacer sections.
- **Edges that break the rule on purpose:**
  - `header` is its own band, so a `hero` photo butts straight up to it.
  - `member-band` is Ink to its edges.
  - `divider` has no padding at all and sits in the middle of the 64px gap.
  - `footer` starts with its own rule, flush with whatever is above it.
- **Alignment:** text sits 25px from the container edge. Photos, rules and columns sit 20px in. On phones everything sits 20px in.
- **Colour:** there is only one dark moment per email (`member-band`). Signal orange appears only inside `note-letter`. Never put two `note-letter`s or two `member-band`s in one email.
- **Voice in every slot:** sentence case, full stops on headlines, no exclamation marks except in the handwritten note and the Member Program line. Use an em dash with no spaces. Write product names as proper nouns (The Bed Frame, The Pop Bedside Table, The Mattress (2.0), Add-Ons). Button labels are short Title Case verbs ("Shop Now", "Shop The Bed System"). Collection links end with " →" and the "Learn More" link ends with " ↗".
- **Images:** photos are warm, sunlit, real homes, often seen from above and cropped tight. Product renders are transparent cutouts. Never set text over a photo. Leave `*_alt` empty only for purely decorative images.
- **Slot conventions:** slots marked *optional* may be omitted and their element is removed. Everything else is required. Slots accept simple inline HTML (`<strong>`, `<br>`, `<span>`).

### Typical running orders

- **Sale:** header → hero → offer-ladder → product-grid (×1–2) → photo-inset or image-pair with lead line → member-band → footer.
- **Launch:** header → hero → photo-inset → divider → feature-zigzag (×1–2) → product-spotlight → photo-inset → footer.
- **Personal note:** note-letter (with tape) → footer. Or put note-letter (no tape) after a story as a P.S.
- **Round-up / story:** header → opener-statement → text-block → steps → product-list → text-block (with button) → footer.

---

## 1. `header`

The FLOYD wordmark, top-left on Paper, 84px band. **No slots.** Use it on every standard email. Leave it out only when `note-letter` opens the email with the kraft-tape logo.

## 2. `hero` — standard opener (photo first)

A full-bleed photo, then eyebrow, headline, up to three short paragraphs and a full-width Ink button. This is Floyd's default opener for sales and launches (refs 2 and 3). Use it directly after `header`.

| Slot | Guidance |
|---|---|
| `image` + `image_alt` | Full-bleed, 600px wide. **Near-square to 3:2 landscape (600×400 to 600×520).** A lifestyle photograph of the product in a sunlit, lived-in room, either high-angle or straight-on. No text in the image. |
| `eyebrow` *(optional)* | 2–4 words, written in normal case; it displays in caps. Name the campaign: "The Winter Sale", "New". |
| `headline` | One sentence, ideally 3–8 words, with a full stop. Use two short lines at most. "Members save up to 40%." |
| `body` | 1–2 sentences, about 25–40 words. This is what's on offer and why. |
| `body_2`, `body_3` *(optional)* | One sentence each. Use them for the second idea and the price or the "Not a member?" line. Keep the whole block under 80 words. |
| `button`, `button_url` | 2–4 words, Title Case: "Shop Now", "Shop The Sale". The photo links here too. |

## 3. `opener-statement` — type-first opener or chapter start

A mono kicker, then a large, light display headline, a short dek, an inset landscape photo with a mono caption and a text link. There's no button. Use it to open an editorial or launch email more quietly than `hero`, or to start a new chapter mid-email (after a `divider`). Don't use it right next to `hero`, because both make a big type statement.

| Slot | Guidance |
|---|---|
| `kicker` *(optional)* | Product or series name in 1–3 words, shown in mono caps: "The Block". |
| `headline` | 5–10 words in sentence case with a full stop. It sets at 42px light, so keep it to two lines (three on phones). |
| `dek` *(optional)* | 1–2 sentences, 20–40 words. |
| `image` + `image_alt` | Inset at 560px wide. **3:2 landscape.** A wider room shot that shows the product in context, with low sun and crisp shadows. |
| `caption` *(optional)* | Under 10 words, factual: colours, finish, what's shown. |
| `link`, `link_url` *(optional)* | "Shop The Block →". |

## 4. `note-letter` — the personal note (lettered graphic)

**The image slot carries hand-lettering.** It's a black marker note in caps, scanned or drawn on flat Paper, followed by an orange uppercase button. This rebuilds ref-1. Use it for "from the product team" sends, sneak peeks and behind-the-scenes notes. Use it at most once per email and keep it rare across the calendar.

| Slot | Guidance |
|---|---|
| `tape` + `tape_alt` *(optional)* | Supply `brand/assets/logo-kraft-tape.jpg` (alt "Floyd") **only when this section opens the email instead of `header`**. Leave it out when the note follows other content. |
| `letter` + `letter_alt` | **A lettered graphic at 560px wide, about 9:8 (1120×992 source). The background must be flat `#F9F6ED` so the edges disappear.** Black marker, all caps, left aligned, 40–60 words, first-person plural ("Hi! The Floyd product team here…"), ending in a short sign-off such as "Check it out!", optionally underlined. Use real handwriting when you can. **`letter_alt` must reproduce the entire message**, because Gmail users with images off will read only that. |
| `button`, `button_url` | 2–4 words. They display in caps on Signal orange: "See The Slides", "See The Colors". |

## 5. `offer-ladder` — tiered offer, stated flatly

An optional headline, then ruled rows of a large light figure next to what it applies to and a link, then mono fine print. This is how Floyd states a sale with several tiers without shouting. It can follow `hero` or open a sale email directly after `header`.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional, only shows with headline)* | 1–3 words: "How it works". |
| `headline` *(optional)* | 3–6 words with a full stop: "Three ways to save." |
| `tiers` (repeat) | **2–4 items; 3 looks best.** Each has `figure` (just the number, "30%" or "$200", up to 4 characters), `text` (one sentence of up to 15 words, starting lower-case-ish: "On everything, sitewide."), `link` ("Shop Add-Ons →") and `url`. |
| `fine_print` *(optional)* | End date and conditions in one or two sentences. It displays in mono caps. |

## 6. `product-grid` — several products, floating

One offer line, then rows of two transparent product cutouts floating on Paper, with no names or prices (ref-2). Use it in sales and new-arrival round-ups where the line above says everything. You can stack two grids with different offer lines, as ref-2 does.

| Slot | Guidance |
|---|---|
| `lead` | One sentence, with the figure in `<strong>`: "`<strong>Save 30%</strong>` on everything, sitewide." |
| `rows` (repeat) | **1–2 rows, so 2 or 4 products.** Each row has `left`, `left_alt`, `left_url`, `right`, `right_alt`, `right_url`. Images are **square transparent PNG renders** (three-quarter view from slightly above, soft contact shadow), with the product filling about 60% of the frame. Alt text is the product name and finish. |
| `link`, `link_url` *(optional)* | "Shop Everything →". |

## 7. `product-list` — a named round-up

Ruled rows, each with a cutout on the left and mono meta, name, price and link on the right. Use it when names and prices matter: "also on sale", gift guides, "complete the set". Unlike `product-grid`, it is shoppable item by item.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)*, `headline` *(optional)* | Headline is 2–5 words with a full stop: "For the living room." |
| `products` (repeat) | **2–4 items.** Each has `image`/`image_alt` (**square transparent cutout**), `meta` (colour · options, under 25 characters, mono caps: "Slate · 5 colors"), `name` (proper-noun product name with no full stop), `price` (for example "$275", optionally followed by the was-price in a `<span style="color:#706D63; text-decoration:line-through; font-weight:400;">`), `link` ("Shop Now →") and `url`. |

## 8. `product-spotlight` — one product

A large cutout on the putty studio ground (`#EAE7D8`), then name and description on the left with price and link on the right. Use it for a single product: an add-on, a new finish or a launch follow-up. Don't put two spotlights in a row. Use `product-list` instead.

| Slot | Guidance |
|---|---|
| `image` + `image_alt` | **Square, 360px displayed.** A transparent PNG cutout sits on the putty ground. A render with its own putty backdrop also works. |
| `kicker` *(optional)* | 1–2 words in mono caps: "Add-On", "New". |
| `name` | Product name ending in a full stop: "The Pop Bedside Table." |
| `description` | 1–2 sentences, 20–35 words, about what it does. |
| `price` | "From $137", "$196". |
| `price_note` *(optional)* | "Was $196", "Introductory price". |
| `link`, `url` | "Shop The Pop →". |

## 9. `feature-zigzag` — editorial story

Two alternating rows separated by an inset rule: text left with photo right, then photo left with text right (ref-3). On phones the photo comes first in both rows. Use it for launches and how-it-works stories. **For four beats, place two zig-zags in a row:** the alternation continues and the 64px gap separates them.

| Slot | Guidance |
|---|---|
| `headline`, `headline_2` *(optional — omitting it removes the whole second row)* | 2–5 words, an imperative or short declarative with a full stop: "Pop it on.", "Choose light." |
| `body`, `body_2` | 25–45 words each. |
| `image`, `image_2` + alts | **Portrait 2:3 (272px wide on desktop, full width on phones).** Tight, high-angle lifestyle crops: hands attaching or adjusting, a product detail in low sun. |

## 10. `steps` — a modular system, in order

An optional headline, then 2–4 columns, each with a small cutout, a rule, a mono number, a short title and one line. The columns stack on phones. Use it to explain configuring, assembling or "how the system works".

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)*, `headline` *(optional)* | Headline is 3–7 words: "One frame. Configured your way." |
| `steps` (repeat) | **3 items is ideal, 2–4 works.** Each has `image` (**square transparent cutout**; `image_alt` can be "" when the title names the product), `number` ("01"), `title` (2–4 words with a full stop) and `body` (8–14 words). |

## 11. `image-pair` — two squares side by side

An optional lead or offer line, then two equal squares with a 12px gutter and optional mono captions (ref-2 bundle). Use it for bundles (product + product), before/after, two colours, or room + render. Transparent cutouts automatically sit on the putty ground. The pair stays side by side on phones.

| Slot | Guidance |
|---|---|
| `lead` *(optional)* | One sentence. Use `<strong>` for the figure in offers. |
| `image_1`, `image_2` + alts, `url_1`, `url_2` | **Square, 274px.** A room render, lifestyle crop or cutout. |
| `caption_1`, `caption_2` *(optional)* | Product names in under 25 characters. |

## 12. `photo-inset` — one quiet photo

A single inset photo of any proportion, with an optional lead line above and a caption and link below. It does two jobs: a mood break between denser sections (the ref-3 closing photo), or an offer stated over a photo (ref-2 "**Save 40%** on the redesigned Mattress (2.0)").

| Slot | Guidance |
|---|---|
| `lead` *(optional)* | One sentence; use `<strong>` for the figure in offers. |
| `image` + `image_alt` | 560px wide. **3:2 landscape or 4:3 is best. Square works. Avoid portrait here.** |
| `caption` *(optional)* | Under 10 words. It displays in mono caps. |
| `link`, `link_url` *(optional)* | "Shop The Mattress →". |

## 13. `text-block` — words only

An optional eyebrow, a headline, one or two paragraphs, and an optional link or button. Use it to bridge two image-heavy sections, as a closing statement with the email's second button, or as the whole body of a short service email. Use it at most twice per email. Don't place it next to `hero`'s copy block.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 1–3 words. |
| `headline` | 2–8 words with a full stop. |
| `body` | 20–45 words. |
| `body_2` *(optional)* | Up to 40 words. |
| `link`, `link_url` *(optional)* | A quiet text link. Use either this or the button, not both. |
| `button`, `button_url` *(optional)* | A full-width Ink button. Use it only when the hero's button is far above. |

## 14. `divider` — the signature hairline

A 1px Ink rule inset 20px, with an optional mono label beneath it. Use it to mark a change of subject (sale → new product, story → shop). Don't use it between every section, because the 64px gap already separates them. Never use two dividers in a row, and don't put one before `footer` (the footer has its own rule).

| Slot | Guidance |
|---|---|
| `label` *(optional)* | 1–3 words in mono caps: "New this month", "Also new". Leave it out when the next section opens with its own kicker. |

## 15. `member-band` — the one dark band

A full-width Ink band with the Member Program lockup (fixed), Paper copy and an underlined "Learn More ↗". Put it near the end of promo emails, directly before `footer`.

| Slot | Guidance |
|---|---|
| `body` | 20–30 words. The standard line is: "Members enjoy 20% off, always—and other exclusive member-only benefits like free swatches, free shipping on all Add-Ons, and more!" |
| `link`, `link_url` | "Learn More ↗" → https://floydhome.com/pages/member-program |

## 16. `footer`

A ruled link list (Shop New Arrivals, Shop The Bed System, Shop Living Room, Contact Us, Instagram), then the mono tagline "Modular systems designed in Detroit & made for keeping.", then the legal line (Unsubscribe | View in Your Browser | Contact) and the postal address. **No slots.**

**Confirm before first send:** the street address in the footer ("1620 Mt Elliott St, Detroit, MI 48207") is a placeholder, because the brand kit does not give Floyd's postal address. Replace it with the registered address.

---

### Images used in the specimen

These are generated images and suitable for reuse as art-direction references:

| File | Use |
|---|---|
| `images/block-living-room.jpg` | 3:2 landscape |
| `images/block-stack-hands.jpg` | 2:3 portrait |
| `images/block-bedside-rust.jpg` | 2:3 portrait |
| `images/note-letter-flat.jpg` | The lettered note, on flat Paper |

`brand/assets/member-program-lockup-on-dark-trim.jpg` is the supplied lockup cropped to its glyphs, so it aligns with the band's text.
