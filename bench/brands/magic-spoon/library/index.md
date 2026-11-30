# Magic Spoon section library

Fifteen sections for building Magic Spoon emails. Each email should read as **one loud, purple,
continuous scene**: a designed opener, one or two more beats, then the guarantee band and footer.
Read "How sections meet" before you assemble anything.

## How sections meet (the rules every section follows)

- **Container**: 600px, fluid on phones. Nothing is painted outside it.
- **Grounds**: every section paints one ground edge to edge. There are only these:
  royal violet (the default scene; set as `#6F23C3`, the kit's `#6E27C1` as measured in the header cloud
  art, so header and sections meet without a seam. Any image meant to sit on royal violet should use `#6F23C3`), satin photo (`hero-split`), pastel rainbow
  gradient (`hero-pastel`, `nutrition-stats`), offer violet `#5B00ED` (`offer-band`), butter yellow
  (`announcement-bar`), and the deep `#411A91` band plus white (`footer` only). Sections meet with a hard,
  flat colour change. There are no dividers, rules, gaps or shadows between sections. Never add one.
- **Spacing**: every padded section has **40px above and 40px below** its content (32px on phones).
  So any two sections always meet with an 80px gap (64px on phones) and you never add spacers.
  Fixed exceptions: `header` (52 above the logo, 36 below), `announcement-bar` (thin 13px strip),
  `feature-art` (no padding, the image is the section), `product-row` (40px of floor under the names),
  `footer` (its own rhythm).
- **Royal-violet runs**: several sections share royal violet. When they sit together they merge into
  one scene, which is right; the 80px gap separates them. Do not stack more than three royal-violet
  sections in a row. Break the run with a pastel, satin, offer or `feature-art` beat.
- **Pastel next to pastel**: avoid `hero-pastel` directly followed by `nutrition-stats` (two pastel
  gradients restart and look like a seam). Put a violet or satin section between them.
- **One CTA per beat**: the brand sends one message with one button. In long campaigns, keep it to
  about one button per screen. The button colour is fixed by the section's ground, as in the refs.

**Typography in slots.** Slots take plain text or simple inline HTML:
- `<br>` to stack headline lines. The brand sets display headlines in short stacked lines of 1–3 words.
- `<strong>` for the benefit phrase in body copy. This is the signature move ("**They're light, crispy, and
  indulgent,** and made the Magic Spoon way."). Use one or two bold phrases per paragraph.
- `<span class="hl">word</span>` for the single accent word or phrase in a headline. It is butter yellow
  on violet or satin and hot pink on pastel. Use one accent per headline.
- Buttons are set in caps automatically. Write them in the brand's first/second-person voice:
  "Get my treat fix", "Build my box", "Get your treat fix", "Try it now", "Shop the sale".
- Numerals with "g": "11-12g", "0g sugar". One exclamation mark per email at most. Use an ellipsis to tease.

**Images.** Supply art at 2× the displayed width. Use transparent PNG wherever a section says
"on the ground" so that products sit in the scene rather than in a box. Alt text must say what a reader
would miss. On `feature-art` that means **every word baked into the image**.

**The logo.** The brand never uses a separate header bar: the logo sits inside the opening scene.
Use `header` above royal-violet openers. `hero-split` and `hero-pastel` carry an optional `logo` slot.
Supply it only when that section opens the email, and then leave `header` out.
- On satin, violet or photo grounds use `brand/assets/logo-dark.png` (white).
- On pastel use `brand/assets/logo.png` (violet).

---

## Frame

### `announcement-bar`
A thin butter-yellow strip with one line of deep-violet bold caps. Use it for a sale deadline, free
shipping or a code. Put it at the very top (above `header` or the opener) or, rarely, between two beats.
Use one per email at most. It is the only yellow ground in the system, so keep it rare.
- `message` (required): 4–10 words. Separate phrases with `&middot;`.
  E.g. "Cyber Monday · 30% off everything · Ends midnight ET". No exclamation marks.
- `url` (required): where the whole line links.

### `header`
The white logo centred over lilac cloud masses, sparkles and light streaks on royal violet (ref-3).
It is the top of the scene. Use it above `hero-centred`, `statement`, `product-row` or `story-*`.
Don't use it above `hero-split` or `hero-pastel` when they carry their own logo, and don't use it
above `feature-art` art that already includes the logo. There are no slots. The logo links to magicspoon.com.

### `footer`
The "Happiness 100% Guaranteed*" band in `#411A91`, then the white footer: social discs, the address and
preferences/unsubscribe split by the violet rule, the terms line and a small view-in-browser link.
It is identical in every send and always comes last. There are no slots.

---

## Openers
Pick one per email. Each also works lower down as a "feature" beat. Leave out the logo there.

### `hero-centred`
Symmetrical royal-violet opener (ref-3): centred 44px headline, a short paragraph, an orange pill with
the yellow under-shadow, and an optional full-width image below. Use it for monthly picks, sales and
range news. It pairs naturally with `header` above and `product-row` below to make one scene.
- `eyebrow` (optional): 1–3 words, caps automatically, butter yellow. E.g. "Cyber Monday".
- `headline` (required): 3–8 words in 2–3 stacked lines (`<br>`), sentence case, one `hl` accent.
- `body` (optional): 1–2 sentences, ≤ 30 words, one `<strong>` phrase.
- `cta` (required), `cta_url` (required).
- `image` + `image_alt` (optional): **1200px wide, any height from 3:2 to 2:1**. Use a transparent PNG of
  products standing or floating (a pack-shot party, cereal pieces tumbling). Its edges must be transparent
  or flat `#6F23C3`, and the products can bleed off the bottom edge. It sits directly under the button
  and ends the section with no padding below.

### `hero-split`
Text on the left and a product or prop on the right that runs off the right edge, over glossy purple
satin (ref-1). Use it when one product or flavour is the story: a flavour drop or a fan favourite.
It is the most photographic, "commercial" opener. The button is white with a violet outline.
- `logo` + `logo_alt` (optional): `brand/assets/logo-dark.png`, only when this opens the email.
- `eyebrow` (optional): 1–3 words.
- `headline` (required): 4–7 words stacked 1–2 words per line (`<br>`), one `hl` word. The column is
  ~290px wide at 46px, so keep each line under ~10 characters. "You're / missing / the most /
  craveable / treat yet…"
- `body` (optional): 2 sentences, ≤ 25 words, bold the benefit phrase.
- `cta` (required), `cta_url` (required).
- `image` + `image_alt` (required): **portrait, about 1:1.1 to 2:3, at least 528px wide, transparent PNG.**
  One hero food or pack cut out (a bitten pastry, a bar with drizzle, a box at an angle, a hand with a
  prop), lit hard and bright. It may touch the right edge. On phones it stacks under the text at ~300px.

### `hero-pastel`
The light opener (ref-2): a two-line headline (bright violet, then hot pink) on the pastel rainbow, violet
body copy, the magenta-to-violet pill, then a full-width product scene standing on a violet floor plane.
Use it for treats, launches and anything "sweet". It is the only opener with violet type.
- `logo` + `logo_alt` (optional): `brand/assets/logo.png`, only when this opens the email.
- `headline` (required): 1–3 words, a first beat ending in a full stop. "Go ahead."
- `headline_pop` (optional): 1–4 words, the punchline line in pink. "Have a treat."
- `body` (optional): 2–4 short sentences. Open with the numbers in bold, end with a nudge.
- `cta` (required), `cta_url` (required).
- `image` + `image_alt` (optional): **1200px wide, 3:2, transparent PNG.** Products or hero food standing so
  that their base sits **about 75–90% down the frame**. The section paints the floor from 64% down, so
  the objects stand on it. Keep the sides fairly clear and bars or packs can float above.

### `feature-art`
One fully designed image, linked. This is how all three reference heroes were actually made: logo,
lettering, button art, products and props baked into one scene. Use it for launches, seasonal or holiday
panels, sale graphics with big numerals, collabs, anything that needs Mabry-style lettering, accent
colours over photography, stickers or "NEW!" badges. It works as an opener (with the logo baked in) or
as a mid-email beat (without).
- `image` (required): **1200px wide, 4:5 (1200×1500) to 3:4 for a beat, up to 1:1.8 for a full hero.**
  Art direction: saturated purple, satin or pastel ground; Poppins Bold lettering in short stacked lines
  with one yellow or pink accent; a pill button drawn with a 3px outline; packshots and hero food
  oversized, tumbling and cropped by the edges; sparkles and scalloped stickers. Keep all type ≥ 40px
  at 1200 wide so it reads on phones. Nothing beige, dark or moody.
- `image_alt` (required): **all the words in the image**, then a short description of the scene.
- `url` (required): the whole image links here.

---

## Telling a story

### `statement`
The quiet connective piece: a centred eyebrow, a 32px headline, one line and an optional button on
royal violet. Use it to introduce a run of products ("Our winter lineup"), to make a turn in the story,
or as the closing nudge before the footer. It carries no imagery. If you want imagery, choose another section.
- `eyebrow` (optional): 1–4 words.
- `headline` (required): 3–9 words, one `hl` accent.
- `body` (optional): one sentence, ≤ 18 words.
- `cta` + `cta_url` (optional): leave them out when the section only introduces what follows.

### `story-starburst`
An image masked in the brand's scalloped starburst sticker shape on the left, with a short story on the
right. Use it for the brand story, a recipe or ritual ("overnight oats, the lazy way"), a flavour's
backstory or a founder note. It is smaller and more editorial than an opener, with a text link instead of a button.
- `image` + `image_alt` (required): **square, 432×432 or larger, transparent PNG already masked in the
  scalloped starburst** with a violet keyline (see `brand/assets/lifestyle-fruity-cereal-pour-starburst.png`).
  Lifestyle food moments: a milk pour, a bowl, a hand with a spoon, all bright and high key.
- `eyebrow` (optional): 1–3 words.
- `headline` (required): 3–6 words. The column is narrow, so expect 2–3 lines.
- `body` (required): 2–3 sentences, ≤ 35 words.
- `body_2` (optional): one more short paragraph, ≤ 25 words.
- `link_label` + `link_url` (optional): 2–4 words + `&rarr;`, e.g. "Read our story →".

### `story-steps`
A centred headline over 2–4 numbered steps (white discs, violet numerals). Use it for how the subscription
works, how to build a box, how to make a recipe, or how a promotion works. **3 steps look best.** Use
4 at most.
- `eyebrow` (optional), `headline` (required, 3–6 words, one `hl`).
- `steps` (list, required): each item takes `number` ("1"), `title` (2–5 words) and `text` (one sentence, ≤ 16 words).
- `cta` + `cta_url` (optional).

### `nutrition-stats`
The numbers as the punchline: three huge violet numerals with caps labels on the pastel rainbow. Use it
right after a product beat to land the "and it's good for you" turn, or on its own as a light band
in a long email. **3 stats look right.** 2 or 4 also work.
- `headline` (optional): one sentence, two beats, with the second beat in `hl` (pink on pastel).
- `stats` (list, required): each item takes `value` (numeral only: "13"), `unit` ("g", or empty) and `label`
  (1–2 words: "Protein", "Net carbs", "Added sugar").
- `footnote` (optional): the legal asterisk line, e.g. "*Per serving. Not a low-calorie food…".

---

## Presenting products

### `product-spotlight`
One product, centred: a large rounded packshot card, an optional "New" tag, the name, a line of
copy, a bold stats line in yellow, the price (with an optional struck-through price) and one button. Use it
for a launch, a restock or the hero of a sale.
- `image` + `image_alt` (required): **square, 880×880 or larger.** Use the brand's pastel-gradient or
  sky-gradient packshots (the `product-*-pastel` assets are made for this). It displays with 28px
  rounded corners as a card on violet, and stickers baked into the art ("NEW!") are welcome.
- `tag` (optional): 1–2 words ("New", "Back", "Limited"). Shows as a gold pill.
- `name` (required): the product name, 1–4 words.
- `body` (optional): 1–2 sentences, ≤ 28 words, one `<strong>`.
- `stats` (optional): "15g protein &middot; 1g sugar &middot; excellent source of fiber".
- `price` (optional): "$27.30". `price_was` (optional, only with a price): "$39".
- `cta` (required), `cta_url` (required, also used by the image).

### `product-row`
2–3 packshots standing on a lighter violet floor with their names centred underneath (ref-3). Use it
under a royal-violet opener to make "the picks", or anywhere you show a range without prices. **3
products look right**, and 2 is fine. For more, use `product-list` or two rows.
- `headline` (optional): 2–6 words. Leave it out when the row continues the section above.
- `products` (list, required): each item takes `image` + `image_alt`, `name` (2–4 words, use `<br>` to balance
  lines) and `url`.
  Images: **square, 352×352 or larger, transparent PNG, a single pack at a slight three-quarter angle,
  its base about 10–15% above the bottom edge** so that it stands on the floor line.

### `product-list`
Stacked shoppable rows: a rounded pastel thumbnail on the left; name, one line, price and a "Shop now"
link on the right. Use it for gift guides, bundles, round-ups and sale pricing across 2–4 products.
**3 rows look right.** Never use more than 4: the brand avoids dense grids.
- `headline` (optional): 2–6 words, one `hl`.
- `products` (list, required): each item takes `image` + `image_alt` (**square, 336×336 or larger**, the
  pastel-gradient packshots), `name` (2–4 words), `text` (one sentence, ≤ 14 words), `price` (e.g.
  `$34.30 <span class="price-was">$49</span>`), `link_label` ("Shop now &rarr;") and `url`.

---

## Stating an offer

### `offer-band`
The offer stated big on the site's offer violet: a giant gold numeral, a caps label under it, an
optional line, a dashed code chip, the orange button and fine print. Use it once per sale email, right
after the opener or as the second beat.
- `eyebrow` (optional): "Today only", "Ends Sunday".
- `amount` (required): the number only, at most 4 characters: "30%", "$15", "2×", "Free" will be too wide on phones.
- `label` (required): 2–4 words of caps: "Off everything", "Off your first box".
- `body` (optional): one sentence, bold the scope.
- `code` (optional): the code only, e.g. "CYBER30". "Use code" is printed above it.
- `cta` (required), `cta_url` (required).
- `fine_print` (optional): the terms, ≤ 30 words, with an asterisk.

Other ways to state an offer: `announcement-bar` (a one-line reminder), `feature-art` (a designed sale
graphic with lettering), and the `price` slots in `product-spotlight` and `product-list`.

---

## Recipes
- **ref-1 (one flavour)**: `hero-split` (with logo) → `footer`.
- **ref-2 (one range)**: `hero-pastel` (with logo) → `footer`.
- **ref-3 (monthly picks)**: `header` → `hero-centred` → `product-row` → `footer`.
- **Launch**: `header` → `hero-centred` or `feature-art` → `product-spotlight` → `nutrition-stats` → `statement` → `footer`.
- **Sale**: `announcement-bar` → `header` → `hero-centred` → `offer-band` → `product-list` → `statement` → `footer`.
- **Story**: `feature-art` (logo baked) → `story-starburst` → `story-steps` → `product-row` → `footer`.

## What it can't do yet
- Ground colour is fixed per section. There is no satin or pastel variant of `product-row` or `story-*`.
- There's no review or testimonial block, no countdown timer and no multi-row product grid (deliberately).
- The guarantee band is live Figtree/Poppins rather than Mabry. Bake it as an image if exact lettering matters.
