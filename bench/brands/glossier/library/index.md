# Glossier section library

Sixteen sections for building Glossier emails that read like the brand's own sends. The look is a plain white web page: black Helvetica/Arial at weight 400, sentence case, square buttons, and big glossy photography that does the selling.

## House rules (read once)

- **Rhythm.** Every section is white and carries 28px of space top and bottom, so any two sections meet with 56px of air. Never add spacers or dividers.
  - `header` sits 40px above whatever follows it.
  - `section-heading` sits 40px above the section it introduces.
  - Only `sale-band` and the `footer` panel change colour.
- **One blue button per email.** Only the three openers (`hero-centered`, `hero-split`, `hero-graphic`) have the blue button. Use **one opener per email**, at the top. Every other section uses the grey offset-edge button or a "Shop now →" text link.
  - The specimen uses all three openers only to show them.
  - To start a later "chapter", use `section-heading`, `feature-full` or `hero-graphic` without its button.
- **Type has two sizes:**
  - 24px headlines
  - 12px caps eyebrows

  Body copy is 16px, and product captions are 14px.
  - Don't ask for bold.
  - Headlines and eyebrows are sentence case and take no full stop. Exclamation marks are fine for news.
- **Voice.** Write like a friend who works at the store:
  - Use "+" for "and" and curly quotes.
  - Use * and ** to tie claims to the footer's "Terms apply." notes.
  - Button labels are "Shop now" (or "Add to bag", "Save now"): two words, sentence case.
- **Images.** Use square corners only. Never put text on a photo. Lettering belongs only in the designed graphics (`hero-graphic`, `sale-band`).
  - Studio product shots sit on a seamless `#F7F7F7` backdrop.
  - Beauty close-ups show real skin texture.
  - Lifestyle shots are grainy and warm.
  - Export at 2× display width. Alt text says what the reader would miss. For graphics, the alt is the lettering itself.
- **Links.** Every `href` slot needs a real glossier.com URL. When an image and a button share the `href` slot, both go to the same place.
- **Repeats.** A `data-repeat` slot takes a list of objects. The slots inside take their values from each item.

---

## Openers

### `header`
Indigo Glossier. wordmark top-left (fixed), plus an optional promo line on the right that stacks under the logo on phones. Use it first in every email.

| Slot | Guidance |
|---|---|
| `promo` *(optional)* | One line, ≤ 50 characters, ending in " →". Use it for a gift-with-purchase or shipping note, e.g. "Get a free Scrunchie with your $60 order!* →". Leave it out for a cleaner top. |
| `promo_href` | Where the promo line goes. |

### `hero-centered`
The reference opener: a centred eyebrow, headline, short body and blue button, then a full 580px photo. Use it for sales, restocks and any send where the offer leads. This is the default.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 1–3 words in caps: "LAST CALL", "THE SWEET SPOT", "LIMITED TIME". |
| `headline` | ≤ 40 characters so it holds to one line on desktop, e.g. "Get three balms for just $30**". |
| `body` *(optional)* | One or two sentences, ≤ 110 characters, with a casual kicker ("Don't wait up."). |
| `button`, `href` | "Shop now". The image links to `href` too. |
| `image`, `image_alt` | **580px wide. Landscape 3:2 to portrait 4:5.** Studio product on pale grey with playful stacking or the matching ingredient (balm tubes on a rose, strawberries, cake). Or the 12-tube lineup. |

### `hero-split`
Left-aligned eyebrow, headline, body and blue button beside a portrait photo on the right. On phones the photo comes first at full width. Use it for launches, skincare and fragrance stories where a face or mood sells better than a product shot.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 1–3 words in caps, e.g. "NEW", "SKIN FIRST". |
| `headline` | ≤ 40 characters. Wraps to two lines in the narrow column. |
| `body` *(optional)* | ≤ 110 characters. |
| `button`, `href` | "Shop now". |
| `image`, `image_alt` | **300px wide, portrait 4:5** (shown full width on phones). A dewy portrait, a beauty close-up, or a grainy lifestyle moment, with the subject centred so it survives both crops. |

### `hero-graphic`
**The image carries the headline.** It's a designed graphic with the lettering baked in, followed by an optional centred line and an optional blue button. Use it for Black Friday and Cyber Monday, holiday shops, and any event big enough for poster art. Without the button it also works as a mid-email chapter break.

| Slot | Guidance |
|---|---|
| `graphic`, `graphic_alt` | **580px wide, wide 7:4 to 16:9.** Solid `#0600FE` ground with large white Apercu-style caps ("THE GIFT SHOP", "25% OFF EVERYTHING*"), plus loose single-weight white marker doodles of products, bows and stars. Use no other colours and no photos. Keep the lettering at least ⅛ of the image height so it reads on phones. `graphic_alt` is the lettering verbatim. Reference: `brand/assets/graphic-25-off-doodles-wide.png`, `images/graphic-gift-shop.png`. |
| `body` *(optional)* | One centred sentence ≤ 90 characters that adds what the art can't (dates, exclusions). |
| `button` *(optional)*, `href` | Include the button only when this is the opener. `href` also links the graphic. |

---

## Connective pieces

### `sale-band`
Full-bleed blue ticker band. It's the only element that runs the full 600px. Drop it after the hero and again before the footer in sale sends. Never use more than two per email.

| Slot | Guidance |
|---|---|
| `band`, `band_alt` | **600 × 74 display (1200 × 148 file), about 8:1.** A `#0600FE` band with one word repeated about 5 times in white Apercu-style caps. Use `brand/assets/graphic-sale-ticker-band.png`, or a new band in the same spec ("NEW", "GIFTS", "LAST CALL"). `band_alt` is the word once ("Sale"). |
| `href` | Usually the sale collection. |

### `section-heading`
Eyebrow and headline, with an optional body and "Shop now →" link. There is no image. It sits 40px above the section it introduces, so it binds to a grid, a stats table or an offset image ("Not sure which flavors to get? We're here to help"). With body and link it also works as a quiet text-only note between two picture-led sections, for shipping cut-offs or a word from the team.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Caps, often a question: "ANOTHER LIP BALM?". |
| `headline` | ≤ 60 characters. Two lines are fine. |
| `body` *(optional)* | 1–2 sentences. Add it only when the heading stands alone. |
| `link` *(optional)*, `href` | "Shop now →" (keep the arrow). |

### `photo-pair`
Two 4:5 photos side by side (also on phones) with an optional one-line caption. There is no headline or button. Use it as a breather between text-heavy sections, or to pair a mood with a product (a cookie bite next to the Just Baked ornament).

| Slot | Guidance |
|---|---|
| `image_l`, `image_l_alt`, `image_r`, `image_r_alt` | **284px each, portrait 4:5. Both images must share the ratio.** Pair contrasting kinds: a close-up face with a studio product, or an ingredient with a tube. |
| `caption` *(optional)* | ≤ 90 characters, chatty. |
| `href` | Both images link here. |

---

## Stories

### `feature-offset`
The signature off-grid move: a close-up running 470px flush left, with white space to the right, then a left-aligned eyebrow, headline, body and grey button. Use it for the main claim or story beat of a send ("Did you know?…"). Don't use it twice in a row. Alternate it with `feature-full` or `review-indent`.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **470px wide, square to 4:5.** Extreme beauty close-ups: nose and lips with the tube pressed to the lip, a dangled cherry, real skin texture. Bright and clean. |
| `eyebrow` *(optional)* | "DID YOU KNOW?", "FRESH + FRUITY". |
| `headline` | ≤ 70 characters. Claims and facts work well. |
| `body` *(optional)* | 1–2 sentences. |
| `button` *(optional)*, `href` | "Shop now". |

### `feature-full`
A full 580px image, then a left-aligned eyebrow, headline, body and grey button. Use it for lineups, lifestyle scenes, gift-with-purchase and "fun fact" beats. It's the brand's everyday story block.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **580px wide, landscape 3:2 to 7:5** (up to 4:5 if the picture earns the height). Lineups on white, candid grainy lifestyle shots (a scrunchie on a wrist, a bath, a sunset). |
| `eyebrow` *(optional)* | e.g. "LIMITED TIME", "DO YOU KNOW?". |
| `headline` | ≤ 70 characters. Offers carry asterisks. |
| `body` *(optional)* | 1–2 sentences. |
| `button` *(optional)*, `href` | "Shop now". |

### `stats-table`
Proof in type: full-width 1px black rules, a big figure on the left and the claim beside it, ending in "Shop now →". Put it straight after `feature-offset` or `section-heading`.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | The product name in caps: "BALM DOTCOM". |
| `stats` *(repeat)* | **3–4 rows.** Each row has `figure` ("100%", "12 hrs", "1 every 20 sec") and `text` (≤ 80 characters, lower-case start, ending in * for the study footnote). |
| `link` *(optional)*, `href` | "Shop now →". |

### `review-indent`
A customer review with the photo indented about 120px from the left. The name, grey descriptor, stars, quote, attribution and grey button all hang from the same indent. Use it once per email, after a product story.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **460px wide, portrait 4:5 to square.** Real-life, UGC-feeling shots: a kiss mark on a sheet beside the tube, product in a bath. |
| `product` | Product name, Title Case. |
| `descriptor` *(optional)* | e.g. "Nourishing lip balm" (renders grey). |
| `stars` | "★★★★★" (five solid stars). |
| `quote` | The review in curly quotes, ≤ 160 characters, kept in the reviewer's voice. |
| `attribution` | Em dash, then first name and last initial: "—Lora J". |
| `button` *(optional)*, `href` | "Shop now". |

---

## Products

### `product-grid`
Two-up rows of 4:5 product cells, each with the name, a grey descriptor and a full-width grey button. With an odd count, the last product sits alone on the left with the right cell **left empty**, which is the brand's habit. The grid stays two-up on phones. To group families ("FRESH + FRUITY", "THE CLASSICS", "THE ROMANTICS"), use one `product-grid` per family, each with its own eyebrow, back to back.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Family name in caps. |
| `rows` *(repeat)* | **1–3 rows (2–6 products) per grid.** Each row has `image_l`, `image_l_alt`, `name_l`, `desc_l`, `button_l`, `href_l`, and the same with `_r`. Leave out every `_r` field on the last row for an odd count. |
| images | **284px, portrait 4:5.** Studio product on `#F7F7F7` with its ingredient, or a lip close-up wearing the shade. Mix the two kinds within a grid, as the references do. |
| names | `name`: Title Case product name ≤ 30 characters. `desc`: ≤ 25 characters, sentence case ("Nourishing lip balm"). `button`: "Shop now". |

### `product-spotlight`
One product in depth: the image on the left, with the eyebrow, name, descriptor, a short pitch, an optional price and a grey button beside it. On phones the image stacks first at full width. Use it for a hero SKU, a set or a gift pick. It differs from `hero-split` by naming a product and using a grey button.

| Slot | Guidance |
|---|---|
| `image`, `image_alt` | **284px wide, square to 4:5.** Studio product on `#F7F7F7`, cropped tight. Don't use landscape packshots with empty space around them. |
| `eyebrow` *(optional)* | e.g. "GIFT OF THE SEASON", "NEW". |
| `name` | Product name. |
| `descriptor` *(optional)* | Grey line under the name. |
| `body` *(optional)* | ≤ 120 characters, with a wink. |
| `price` *(optional)* | Plain: "$64 ($80 value)". Only when price is the point. |
| `button`, `href` | "Shop now" or "Add to bag". |

### `product-list`
A dense ruled list of products: a small thumbnail with the name, descriptor, an optional one-liner and "Shop now →". Use it for stocking stuffers, "under $25", restocks and the products that didn't make the main grid. It fits many products in little height.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | e.g. "STOCKING STUFFERS". |
| `items` *(repeat)* | **3–5 items.** Each item has `image` and `image_alt`, `name`, `descriptor`, `note` *(optional)*, `link` ("Shop now →") and `href`. |
| images | **96px wide, 4:5 or square.** Use packshots, not faces, since they're too small for close-ups. |
| `note` | ≤ 60 characters: "Hang it on the tree. Then on your lips." |

---

## Offers

Offers are stated plainly in the brand's voice. Use `hero-centered` or `hero-graphic` for the headline offer, `sale-band` for volume, and `feature-full` for a gift-with-purchase. Use the section below when there is a code.

### `offer-code`
Eyebrow, headline with an asterisk, body, the promo code in a pale-pink mono chip, a grey button and grey fine print. This is the only place mono type and the pale-pink tag colour (`#F7E6E7`) appear.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | e.g. "ONE MORE THING", "MEMBERS ONLY". |
| `headline` | The deal, ≤ 50 characters, with **. |
| `body` *(optional)* | One sentence. |
| `code_label` *(optional)* | e.g. "Use code at checkout". |
| `code` | The code in caps, ≤ 14 characters. |
| `button`, `href` | "Shop now" or "Save now". |
| `fineprint` *(optional)* | The terms: dates, exclusions, "Terms apply." |

---

## Close

### `footer`
Always last. A blush `#FBF2F5` panel holds Glossier.com / gteam@glossier.com, both postal addresses, the privacy and terms links, unsubscribe and view-in-browser, and the smiley and waving-hand drawing. All of it is fixed. Footnotes sit below the panel.

| Slot | Guidance |
|---|---|
| `footnotes` *(optional)* | One line per asterisk used above, joined with `<br>`: `*<a href="…/terms-of-use">Terms apply.</a><br>**<a href="…">Terms apply.</a>`. |

---

## Suggested shapes

- **Sale (as in the refs):**
  1. `header`
  2. `hero-centered`
  3. `sale-band`
  4. `section-heading`
  5. `feature-offset`
  6. `stats-table`
  7. `feature-full`
  8. `review-indent`
  9. `sale-band`
  10. `footer`
- **Round-up:**
  1. `header`
  2. `hero-centered`
  3. `feature-offset`
  4. `section-heading`
  5. `product-grid` (repeated for each family)
  6. `feature-full` (gift with purchase)
  7. `footer`
- **Launch:**
  1. `header`
  2. `hero-split`
  3. `photo-pair`
  4. `feature-offset`
  5. `stats-table`
  6. `product-spotlight`
  7. `review-indent`
  8. `footer`
- **Holiday:**
  1. `header`
  2. `hero-graphic`
  3. `product-grid`
  4. `product-spotlight`
  5. `product-list`
  6. `offer-code`
  7. `footer`

## Known deviations from the kit

- Grey descriptors use `#757575` instead of the measured `#878787`, to reach 4.5:1 contrast. It's visually indistinguishable.
- Live text uses `Apercu, "Helvetica Neue", Helvetica, Arial`. Clients without Apercu (nearly all) show Helvetica/Arial, which is what the brand's real emails show.
