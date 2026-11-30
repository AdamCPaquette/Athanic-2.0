# OLIPOP email section library

Fifteen sections that assemble inside `shell.html`. Every section is a single full-width `<table>` with a cream, coloured or image ground of its own. Any section can follow any other.

> **Provenance.** The reference emails supplied with the kit belong to other brands (Herman Miller Gaming, Alpine). This library is built from the OLIPOP brand kit (drinkolipop.com, Nov 2026) and the supplied assets, not from OLIPOP sends. Check it against two or three real OLIPOP emails before roll-out.

## House rules (apply to every section)

- **Voice.**
  - Warm, chatty, a little cheeky. Sentence-case headlines; Title Case buttons of 2–4 words ("Shop 50% Off", "Find Your Flavor").
  - Write **OLIPOP** in caps and **OLISMART®** with the ®. Use American spelling, "9g" with no space, en dashes for ranges ("2–5g"), and curly apostrophes and quotes (’ “ ”).
  - At most one exclamation mark per screen. Ellipses are fine for a comic trail-off...
- **Health claims.**
  - Always concrete numbers ("2–5g sugar", "9g fiber"), never vague.
  - Any claim with an asterisk needs its footnote in the same email. Use the `stats` footnote or a `text-block`.
- **Inline HTML in slots.** `<strong>` for key facts ("**50% off sitewide**"), `<em>`, `<br>`, and `<a class="link" href="…">` for an underlined link in the text colour. Nothing else: no `<s>`, no `<div>`.
- **Personalisation.** `{{first_name|friend}}` works in any text slot.
- **Spacing.**
  - Text sections own 52px of padding top and bottom (40px on phones), with 40px side margins (24px on phones). Two cream sections in a row therefore sit about 104px apart: OLIPOP's airy "one idea per band" rhythm.
  - Image-led openers (`hero-split`, `hero-poster`, the photo at the end of `hero-type`) run the picture flush to the section edge.
  - Grounds change flat, with no rules or borders.
- **Colour.** Each section has one fixed ground, chosen for its job. You do not choose colours; you choose sections.
  - cream: most sections;
  - cherry red: `hero-split`;
  - blush: `product-feature`;
  - soft pink: `ingredients`;
  - brand green: `quote`, `offer` and `footer`.

  Don't put more than two coloured bands back to back. Cream between them keeps the email sunny rather than loud.
- **Images.**
  - Photography is bright, hard daylight on clear cerulean sky with oversized, glistening ingredients.
  - Cans are cold and beaded.
  - Never moody, dark, gym, lab or people-led.
  - Lettered graphics use heavy, soft vintage serif lettering (Windsor style) with flat fills and outlines.
  - Paths are relative: `images/…` or `brand/assets/…`.
  - Alt text says what a reader would miss. For a lettered graphic, the alt **must repeat the words in the art**.
- **Links.** Use real drinkolipop.com URLs.

## A typical send

`header` → one opener → one or two product sections → a story or proof band → a closing push (`hero-type` or `text-block` with a button) → `footer`. Use `sticker-divider` only between two cream sections.

---

## 1. `header`

Every send. A lime announcement strip (optional), the arched OLIPOP wordmark centred on cream, and a fixed Shop · Learn · Find a Store row.

| Slot | Optional | Guidance |
|---|---|---|
| `announcement` | yes (removes the lime strip) | One line, 6–10 words, the urgent fact: "Cyber Monday: 50% off sitewide ends at midnight." Must fit one line on desktop, so 55 characters max. |
| `announcement_link` | with `announcement` | 2 words, underlined: "Shop Now". |
| `announcement_url` | with `announcement` | Destination for the link. |

## 2. `hero-split` (opener: photo + colour panel)

A square photo on the left and a **cherry-red** panel on the right, with a cream eyebrow, headline, short body and **lime** pill. On phones it stacks photo-first. Choose it for a campaign or product moment where a photograph sells and the headline must stay live text (searchable, translatable, editable at the last minute).

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no | **Square (1:1)**, at least 640px. One can + an iced glass with a striped straw on an oversized ingredient, blue sky behind, product centred. Keep the subject inside the middle 80%. |
| `eyebrow` | yes | 1–3 words: "Limited edition", "Just dropped". |
| `headline` | no | **2–5 words**, sentence case ("Meet the yeti"). More than two lines overflows the photo height. |
| `body` | no | 1–2 sentences, **max ~25 words**, ending on a kicker. |
| `cta_label` / `cta_url` | no | 2–3 words ("Grab Pomegranate"). The photo links here too. |

## 3. `hero-poster` (opener: designed graphic)

A full-bleed **lettered illustration** carries the headline, and a short live line and a green pill sit beneath it on cream. Choose it for sales, seasonal moments and anything where Windsor lettering and illustration *are* the message (Black Friday, Cyber Monday, holiday, summer).

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no | **Square (1:1)** at 1280px; **4:5** also works and is stronger on phones. A flat-vector soda-shop illustration with **lettering baked in**: heavy soft vintage serif, sentence case, lime or cream fill with a dark-green outline. Add an optional red starburst badge, outlined confetti dots and stars, and cans in a scene. Keep lettering to ≤ 6 words and ≥ 60px cap height at 640px wide so it reads on phones. Alt repeats the lettering ("Cyber Monday: 50% off sitewide…"). |
| `body` | yes | 1–2 sentences, ≤ 35 words, the mechanics with the key fact in `<strong>`. |
| `cta_label` / `cta_url` | no | "Shop 50% Off". The poster links here too. |

## 4. `hero-type` (opener or closer: type first, photo last)

On cream: an optional lime tag, a big 48px Windsor headline, body and a green pill, then a **wide edge-to-edge photo** that closes the section. Choose it for launches and "big news" where the words lead. It is also a strong final push before the footer.

| Slot | Optional | Guidance |
|---|---|---|
| `tag` | yes | 1–3 words in a lime pill: "New flavor", "Ends at midnight". |
| `headline` | no | 3–6 words; one line on desktop is ideal ("Last call for 50% off"). |
| `body` | no | 1–2 sentences, ≤ 30 words. |
| `cta_label` / `cta_url` | no | The photo links here too. |
| `image` / `image_alt` | no | **Wide 16:9 (or 3:2)**, at least 1280px. A row of cans on giant ice cubes, or a can + glass, against a cerulean sky, shot slightly from below. The subject must fill the full width: thin strips get lost on phones. |

## 5. `story-split` (storytelling)

On cream: a rounded square photo on the left, and left-aligned text on the right (eyebrow, headline, one or two paragraphs, underlined link). It stacks on phones. This is the only left-aligned editorial block, for founder notes, flavor origin stories, "how it's made", or how-to-enjoy.

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no | **Square (1:1)**, at least 600px; corners are rounded by the section. Lifestyle photo, sky backdrop. |
| `eyebrow` | yes | 2–4 words, sentence case. Not all caps. |
| `headline` | no | 3–7 words; a playful question works well ("Where’d all the soda shops go?"). |
| `body` | no | 2–3 sentences, ≤ 45 words. |
| `body_2` | yes | One short kicker line or second paragraph. |
| `link_label` / `link_url` | yes | 2–4 words ("Read our story"). |

## 6. `ingredients` (education, with infographic)

A **soft-pink** band: a centred headline and body over a large rounded **infographic card**, with an optional green pill. Choose it for "Made with real ingredients", OLISMART®, fibre science or a how-it-works graphic. The image slot carries designed graphics with lettering.

| Slot | Optional | Guidance |
|---|---|---|
| `headline` | no | 3–5 words ("Made with real ingredients"). |
| `body` | no | 1–2 sentences, ≤ 35 words. |
| `image` / `image_alt` | no | **Square or 1:1.05**, 960px+, shown at 480px. Brand infographic cards: bottle-green header, cream body, hand-inked botanicals with green labels. Use `images/botanicals-card.png` (the supplied card with its stray page number cropped off). Lettering must be ≥ 28px at full size to survive phones. Alt lists the ingredients. |
| `cta_label` / `cta_url` | yes | "What’s in OLIPOP?" |

## 7. `stats` (the numbers)

On cream: an optional headline and **three lemon circles**, each with a big Windsor number and a small label beneath, plus an optional footnote. It is OLIPOP's health story in concrete numbers.

| Slot | Optional | Guidance |
|---|---|---|
| `headline` | yes | "Why OLIPOP?" |
| `stats` (repeat) | no | **Exactly 3 items.** Each item has `number` (≤ 5 characters: "2–5g", "9g", "35–50") and `label` (2–3 words: "sugar per can"). Two items look lopsided; four will not fit on phones. |
| `footnote` | yes | Required if any label carries an asterisk: "*In our 9g line. That’s up to 30% of your daily fiber." |

## 8. `quote` (social proof)

A **brand-green** band on the confetti field, with optional lemon stars, a big cream Windsor quote and an attribution. The confetti background is fixed (`brand/assets/graphic-confetti-on-green.jpg`, with a green fallback). On phones only a dot or two of confetti shows, and the band reads as solid green.

| Slot | Optional | Guidance |
|---|---|---|
| `rating` | yes | "★★★★★" only when the quote is a real review. |
| `quote` | no | **10–20 words**, in curly quotes, sensory and specific ("“It’s gently sweet and creamy, and almost drinks like a dessert.”"). |
| `attribution` | no | First name + initial, plus the flavour: "Maya T., on Strawberry Vanilla". |

## 9. `text-block` (connective)

On cream: an optional headline, one or two centred paragraphs and an optional green pill. It is the quiet piece for intros, letters, sign-offs, a P.S., terms that need to be read, or a single closing CTA. With no headline it is just a paragraph.

| Slot | Optional | Guidance |
|---|---|---|
| `headline` | yes | 2–5 words ("Cheers, {{first_name\|friend}}"). |
| `body` | no | ≤ 60 words. Inline links allowed. |
| `body_2` | yes | A second paragraph or P.S., ≤ 35 words. |
| `cta_label` / `cta_url` | yes | One button. |

## 10. `product-feature` (one product or bundle)

On a **blush** ground: the can or pack cut-out on the left, and on the right a green badge pill, fibre label, Windsor name, description, facts line, price (with optional struck-through old price) and green pill. It stacks and centres on phones. Choose it to spotlight one flavour, a bundle or a variety pack. Blush suits red, pink and cola flavours. For other cans it still works, because the can carries the colour.

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no | **Transparent PNG**, either a single can (~3:4) or a pack shot cropped tight to the product (e.g. `images/vintage-cola-12-pack.png`, ~3:2). No background, no card. |
| `badge` | yes | 1–2 words in a green pill: "Sale", "New", "Limited edition". |
| `label` | yes | Small line above the name: "9g Fiber · 12 Pack". |
| `name` | no | The flavour name, exactly as on the can ("Vintage Cola"). |
| `body` | no | 1–2 sensory sentences, ≤ 30 words. |
| `facts` | yes | "5g sugar · 9g fiber · 45 calories". |
| `was_price` | yes | Old price only ("$35.99"); it renders struck through. |
| `price` | yes | Current price ("$17.99"). |
| `cta_label` / `cta_url` | no | "Shop Vintage Cola". The image links here too. |

## 11. `product-grid` (several products)

On cream: an optional headline and intro, then rows of **two cans floating on cream**. Each can has a fibre label, Windsor name, price (with optional old price) and an underlined "Shop Now". An optional green pill closes the section. Choose it for round-ups, sale grids, "new flavors" and best-sellers. It stays two-up on phones.

| Slot | Optional | Guidance |
|---|---|---|
| `headline` | yes | 3–5 words ("Fan favorites, half off"). |
| `intro` | yes | One sentence, ≤ 20 words. |
| `rows` (repeat) | no | **Each item is a row of two products**, so supply 1–3 rows (2, 4 or 6 products); 2 rows looks best. Each row needs `image_1`, `image_1_alt`, `label_1`, `name_1`, `price_1`, `url_1`, the same with `_2`, and optionally `was_1` / `was_2` (old price, struck through). Images: **transparent can PNGs** from `brand/assets/product-can-*.png` (all ~3:4, shown at 170px). Keep `price` ≤ 18 characters ("$17.99 / 12 cans") so old + new fit on one line on phones. Odd counts aren't supported; add a seventh product as a `product-feature`. |
| `cta_label` / `cta_url` | yes | "Shop All Flavors". |

## 12. `feature-cards` (two choices)

On cream: an optional headline, then **two rounded square photos** side by side, each with a Windsor title, two lines of body and a green pill. They stack on phones. Choose it for exactly two paths: the 9g vs 6g lines, colas vs fruit, refrigerated vs shelf-stable, "for you / as a gift". It is photo-led, unlike the can-led grid.

| Slot | Optional | Guidance |
|---|---|---|
| `headline` | yes | 3–5 words ("Shop by fiber line"). |
| `cards` (repeat) | no | **Exactly 2 items.** Each has `image` / `image_alt` (**square 1:1** lifestyle photo, 520px+; corners rounded by the section; fibre starburst badges baked into the photo are welcome), `title` (2–4 words), `body` (**≤ 14 words, 2 lines**, which keeps the buttons level), `cta_label` (2–3 words) and `url`. |

## 13. `offer` (state an offer or code)

A **brand-green** band: a **lettered starburst graphic** on the left, then a cream headline, body, cream code pill, **lemon** pill and optional fine print. It stacks and centres on phones. Choose it for a discount, a code, free shipping, a subscription perk or a gift with purchase. The image slot carries the offer lettering.

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no | **Square transparent PNG**, 440px+: a flat lemon `#FDFE7C` 12-point starburst with a white die-cut edge and the offer in heavy vintage serif, bottle green ("15% off", "Free shipping", "BOGO"). ≤ 3 words. Alt repeats the words. |
| `headline` | no | 3–7 words, playful ("Subscribe and sip a little sweeter"). |
| `body` | no | 1 sentence with the mechanics, the key number in `<strong>`. |
| `code` | yes | The code alone, ≤ 12 characters ("FIZZ15"). |
| `cta_label` / `cta_url` | no | "Start Subscribing", "Claim 15% Off". |
| `fine_print` | yes | Terms in one or two lines (eligibility, end date and time zone). |

## 14. `sticker-divider` (pause)

A centred row of die-cut fruit stickers on cream with no copy, 16px of space above and below. Use it to give a breath between two cream sections. It is decorative only, so leave `image_alt` empty.

| Slot | Optional | Guidance |
|---|---|---|
| `image` / `image_alt` | no / leave `""` | **Wide 4:1 transparent PNG**, 1200×300. Default `images/sticker-divider.png` (cherries, lemon, apple, strawberry, lime). Swap seasonally for another row of flat stickers with white keylines: snowflakes and pomegranates in winter, or the flavours in that send. Don't use it next to a coloured band or a flush image; it is a cream-to-cream piece. |

## 15. `footer`

Every send. A scalloped soda-shop-awning edge leads from cream into **brand green**. It holds:

- the "A New Kind of Soda™" sign-off with a lemon *Subscribe & Save* pill;
- Instagram · TikTok · Facebook · Pinterest · YouTube links;
- Help and Company link columns;
- a B Corp line;
- the reason for receiving the email, view-in-browser, unsubscribe and privacy links;
- copyright and postal address.

No slots: the content is fixed.

**Before first send:**
- Replace the placeholder address (`Olipop, Inc. · Oakland, CA · USA`, marked `TODO(client)` in the file) with OLIPOP's confirmed CAN-SPAM mailing address.
- Confirm the footer URLs (several are inferred from site structure).
- Swap the text social links for icon images if the brand supplies them.

---

## What the library can't do yet

- **No cream logo.** The footer signs off in Windsor type instead of the wordmark.
- **No icons or marks.** There are no social icons or B Corp mark, so these are text only.
- **Grid sizes.** Odd product counts in a grid, and grids of three or more across, aren't supported.
- **No countdown timer**, video thumbnail or multi-step "how to" (numbered steps) section.
- **No colour variants.** A product tint can't be changed per flavour: `product-feature` is always blush.
- **No supplied wave artwork.** The kit's wave edge is approximated by the HTML scallop in the footer.
