# Mejuri section library — index

Fifteen sections that assemble into emails that look like Mejuri's own: monochrome HTML, giant wordmark, centred typewriter copy, square black buttons. All the colour comes from photography. Every email starts with `header` and ends with `footer`. Use one opener, then alternate text interludes with image or product bands.

## House rules (apply to every section)

- **Grounds:** white, `#F8F8F8` (packshot grey) and black. Nothing else, no rules, borders or rounded corners. Sections are separated by flat colour changes and white space.
- **How sections meet:** white text sections (`statement`, `copy`, `button`, `quote`, `steps`) carry 40px above and below. Image sections (`image-full`, `hero-inset`, `image-pair`, `checkerboard`, `split`) carry no vertical padding, so pictures butt each other as they do in the brand's emails. Bands (`grid-three`, `product-feature`, `offer-band`) carry their own 44–52px inside their colour. So image→text is 40px, image→image is 0, and text→text is an 80px pause. Avoid that pause by using `copy`'s own heading, button and terms slots rather than stacking text sections.
- **Pairings to avoid:** `offer-band` directly above `footer` (black merges into black; put a `button` or `copy` between them). `hero-inset` directly under a `header` with no masthead (the framed picture would hang off the black bar).
- **Voice:** dry, short, confident. One to three sentences per paragraph, contractions, American spelling, no exclamation marks, no "luxurious" or "timeless". Body copy is in sentence case. Headlines, labels and buttons are set in uppercase by the CSS, so write them in sentence case.
- **Buttons:** two to four imperative words ("Get lucky", "Last call", "Shop now", "Keep me on the list"). No arrows. One button per block. Repeating the same label lower down is on-brand.
- **Inline HTML allowed in text slots:** `<a href="…">` (rendered underlined, same face), `<br>`, `<span class="was">$248</span>` (struck-through old price) and `<span class="hot">30% off</span>` (small coral tag, the only permitted accent; at most once per email).
- **Personalisation:** `{{first_name|there}}` works in any text slot.
- **Designed graphics:** the brand bakes display lettering into photography: hero headlines (white, uppercase, tracked grotesk, lower third, at most two lines) and a white rectangular tag CTA under them. `image-full` and `hero-inset` exist to carry those graphics. Live text never sits on a photo.
- **Packshots** must be exported on exactly `#F8F8F8` (the brand's own packshots measure exactly that). Any other grey shows as a visible rectangle on the grey bands. Product centred, filling 50–60% of the frame, light from the upper left, soft shadow to the lower right, no props.
- **Every image is a link** unless noted, and every `_url` slot is required when its image or text is used.

---

## header
**For:** the top of every email. A black utility bar ("Shop Online | Shop In Store", fixed links), then an optional full-width wordmark masthead.
**Slots**
- `masthead` (image, optional): the giant wordmark, shown 548px wide with 26px margins. Normally `brand/assets/logo.png`, with `masthead_alt` "Mejuri".
  - For a big campaign, supply a wordmark rebuilt in the campaign's material (clay, crepe paper) as a 1100×260 image on white, as in the Get Lucky email.
  - **Omit it** when the opener is an `image-full` that carries the white wordmark knocked out of the photo (the "Before We Melt" look). The bar then sits directly on the photo.

## footer
**For:** the end of every email. A black band with the white wordmark on the left, and the postal address with Privacy Policy, Unsubscribe and View in browser on the right. It centres and stacks on phones. Everything is fixed; there are no slots.

---

## Openers. Pick one; they differ in composition.

### image-full
**For:** the loudest opener, or a mid-email campaign band. An edge-to-edge picture with no margins and no live text.
**Slots**
- `image` + `image_alt`, `url`.
- **Proportions:** 600px wide, supplied at 1200px or more. As a hero use 4:5 or 2:3 portrait (1200×1500, 1200×1800). As a mid-email band, 1:1 to 3:2.
- **Art direction:** an editorial portrait (very tight crop through face, hand or ear; real skin; black knit; warm-grey backdrop) or a campaign still life (handmade clay and crepe-paper props, hard flash, saturated). Bake in the headline: white uppercase tracked grotesk, centred in the lower third, at most two lines, 36–40px cap height at 600px. Under it goes a white rectangle tag about 300×38 with black uppercase text carrying the CTA or the offer ("30% off before we melt"). For the merged masthead look, also bake the white MEJURI wordmark across the top (548px wide, 26px margins; use `brand/assets/logo-dark.png`) and omit the header's masthead.
- **Alt text** must repeat the baked headline and tag text.

### hero-inset
**For:** a quieter, gallery-print opener (ref-2). A portrait image framed by 60px of white (24px on phones).
**Slots**
- `image` + `image_alt`, `url`.
- **Proportions:** 480px wide, 3:4 portrait (supply 960×1280).
- **Art direction:** a campaign still life or a portrait with the same baked headline and white tag as `image-full`. The frame makes saturated set-pieces feel deliberate.
- Follow it with `copy` (40px gap). Keep the header's masthead on above it.

### split
**For:** a picture and words side by side, for a store, a service or one product with a reason. It stacks to image-then-text on phones.
**Slots**
- `image` + `image_alt`, `url`: 300px wide, **2:3 portrait** (supply 600×900 or more). Use a store interior, a 35mm candid, or a `#F8F8F8` packshot (which melts into the grey panel).
- `eyebrow` (optional): mono, 2–4 words ("Shop In Store", "New in").
- `headline`: 2–5 words; wraps to two lines in the half panel.
- `body` (optional): one or two sentences, **30 words at most**, or the panel outgrows the picture.
- `button` + `button_url` (optional).

### statement
**For:** a type-only opener: utility, service, policy or win-back emails (ref-1's register), or a closing sign-off. It is the only section with live display type.
**Slots**
- `eyebrow` (optional): a short mono lead-in, and the place for a greeting ("One more thing, {{first_name|there}}.").
- `headline`: 2–5 words, an idiom or pun ("You heard it here first", "Jewelry you can live in"). Set at 44px (32px on phones) in a narrowed measure so it breaks into two balanced lines.
- `body` (optional): one to three sentences.
- `button` + `button_url` (optional).

---

## Text and connective pieces

### copy
**For:** the workhorse interlude between image bands: the premise, the point and the button. Centred mono in a 530px column.
**Slots**
- `heading` (optional): 2–5 words, uppercase grotesk at 24px ("Layer on the luck"). Use it sparingly, at most once or twice per email.
- `body`: one to three sentences. Links are allowed.
- `body_2` (optional): a second short paragraph, usually the practical line ("Get it online or at your nearest Mejuri store.").
- `note` (optional): a 12px mono footnote that resolves an asterisk in the body ("*These items are final sale…").
- `button` + `button_url` (optional).
- `terms` (optional): a 12px line under the button. Wrap it in a link to make it fully underlined, as the brand does ("Terms & Conditions apply. Styles subject to availability.").

### button
**For:** restating the CTA after a long image band (ref-2's second "Get lucky").
**Slots**
- `button` + `button_url`.
- `link` + `link_url` (optional): a quiet uppercase underlined text link for a secondary action ("Or find a store near you").

---

## Story

### image-pair
**For:** a diptych beat: two moments, a wrist and an ear, or a photo and its detail. No gutter, and it stays two-up on phones.
**Slots**
- `left`, `right` + `_alt`, `left_url`, `right_url`.
- **Proportions:** both the same, 4:5 portrait (supply 600×750 or more each).
- **Art direction:** works best in one register, such as two 35mm candids or two editorial crops. Don't put lettering here; at 195px wide on phones it won't read.

### quote
**For:** a customer, stylist or founder voice ("styled by you", reviews).
**Slots**
- `image` + `image_alt` (optional, not linked): a 220px square inset. A 35mm candid, a product on paper, or a portrait crop.
- `quote`: one or two sentences in curly quotes, 25 words at most, set in 21px mono. Pick a wry line, not a gushing one.
- `attribution`: "Name, City — Product", set in tracked uppercase.
- `link` + `link_url` (optional): a mono underlined link ("Build a charm necklace").

### steps
**For:** how-tos told in order: booking a piercing, gifting, care, building a stack.
**Slots**
- `heading` (optional): 2–5 words.
- `steps` (repeat, **2–4 items**, 3 is ideal), each with `number` ("01", "02"…), `title` (1–3 words) and `text` (one sentence, 20 words at most).
- `button` + `button_url` (optional).

---

## Products

### product-feature
**For:** one product given the floor: a launch, a hero product or a price-led message. It sits on a `#F8F8F8` band and is the only section that shows a price prominently.
**Slots**
- `image` + `image_alt`, `url`: a **square packshot** on `#F8F8F8`, shown 480px (supply 960px or more). Use plenty of air, with the product filling about half the frame.
- `tag` (optional): a small white tag such as "New arrival", "Limited edition" or "Final sale".
- `name`: the product name, in tracked uppercase.
- `price` (optional): "$298", or "<span class="was">$248</span> $174" for a sale.
- `body` (optional): one or two dry sentences.
- `button` + `button_url` (optional).

### checkerboard
**For:** the signature launch grid (ref-2). A lifestyle or campaign photo sits beside a packshot of the same piece, zig-zagging down the email. Each cell is a link.
**Slots**
- `pairs` (repeat). Each item fills **two rows**: photo|packshot, then packshot|photo. Use **1–3 items** (2–6 products); 2 items is the classic length.
  - `photo_a` + alt: **5:6 portrait** (supply 600×720 or more). A tight editorial crop or a campaign still life of the piece.
  - `pack_a` + alt: a **square packshot** on `#F8F8F8` (600×600 or more).
  - `name_a`, `url_a`.
  - `pack_b`, `name_b`, `photo_b`, `url_b`: the second, mirrored row. It is optional and is removed when `name_b` is absent, so an odd product count ends on a single row.
- No prices and no buttons in the cells. Follow with `button`.
- A "New arrival" tag, if wanted, is baked into the packshot's top-right corner (a white box with tiny uppercase type).

### grid-three
**For:** round-ups and sale assortments (ref-3's 3×3). Three-up packshots on a continuous `#F8F8F8` band with tracked names, staying three-up on phones.
**Slots**
- `rows` (repeat, **1–3 rows**, so 3, 6 or 9 products). Each row has `image_a/b/c` (+ alt), `name_a/b/c`, `url_a/b/c`, and an optional `price_a/b/c`.
- Images are **square packshots** on `#F8F8F8` (supply 400px or more), with the product filling about half the frame.
- Names wrap to two lines, which is on-brand. Keep them to 30 characters or fewer.
- Prices are optional. The brand's grids usually show none; use them for sales, with `was` for strike-throughs.

---

## Offers

### offer-band
**For:** stating a sale or promotion outright. A black band with a giant white offer line, an optional code, a white tag button and terms.
**Slots**
- `eyebrow` (optional): timing ("Through Sunday, December 7", "Last call").
- `offer`: the number, 2–3 words at most ("30% off", "Free engraving"). It sets at 68px.
- `subline` (optional): what it applies to ("Before we melt", "Everything sterling silver").
- `body` (optional): one or two wry sentences.
- `code` (optional): the promo code, shown in an outlined box ("Code SILVER20").
- `button` + `button_url` (optional): a white tag button.
- `terms` (optional): 12px mono, and may contain a link.

---

## What the library cannot express yet

- Live text over photography. The brand bakes it, so every lettered hero needs a designed image.
- Product names and "New arrival" tags baked into packshot cells. Names are live here, in Outfit as the stand-in for Brandon Grotesque.
- A three-up of lifestyle photos with captions, or any grid wider than three.
- Video, GIF countdowns and app badges, which the brand doesn't use in email anyway.
