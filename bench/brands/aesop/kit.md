# Aesop — Email Brand Kit

Sources: three sent emails (a welcome/account email, a Body & Hand Care campaign, a Solais Hand Serum launch with a Mother's Day opt-out) and aesop.com (home page; the shop and collection pages are behind a bot wall, so product imagery here was taken from the emails). Measurements are in CSS pixels on a 600px email. The reference tiles are 2× scale, so I halved every value.

---

## Essence

Aesop is an Australian maker of skin, hair and body care, fragrance and home products. It presents itself as a literate, design-led apothecary rather than a beauty brand. Its emails are quiet and editorial and look much like a well-set book: warm cream paper, near-black type, one or two serious photographs, and copy that sounds like an essayist describing soap. Nothing shouts. There are no discounts, badges, all-caps, emoji or exclamation marks. Most of the luxury comes from restraint: generous space, plain sans-serif type, and photography that is as considered as the products.

---

## Colour

All colours below were measured from the emails with `athanic palette` unless marked otherwise.

| Hex | Role | Coverage |
|---|---|---|
| `#FEFEF2` | **Cream paper**, the main ground of every email (the site's `body` background, rgb 255 254 242). All content sections sit on it. | 55–65% |
| `#333333` / measured `#323232` | **Ink**: body text, headlines (in the two campaign emails), the solid primary button fill, and the thin "View in browser" bar at the very top. | Text, plus about 2% as fills |
| `#252525` | **Footer black**: the full-bleed footer block and the legal bar below it. White text sits on it. | 12–15% (the bottom of every email) |
| `#F7F5E8` | **Pale parchment band**, slightly deeper than the cream. Used for a quote band (ref 1) and a featured product trio (ref 3). | 0–10%, one band at most |
| `#ECEADE` | **Stone band** behind the "Our Services" block just above the footer. | about 5% |
| `#CECEC4` | **Hairline rule** on cream: 1px rules between sections and around the nav row. The outline-button border is the same or slightly lighter. | Lines only |
| `#FFFFFF` (or `#FEFEF2`) | Text, rules and icons on the dark footer; the logo when it sits on a dark photo. | Text only |
| about `#6B6B6B` | Postal address and the "Unsubscribe" link in the dark footer. The text is too small to measure exactly; the anti-aliased samples ran from `#555` to `#656565`. | Text only |
| `#000000`-ish (measured to `#181716`) | The welcome email set its headline and body in near-black rather than #333. Treat this as a variant; #333 is the house text colour on site and in campaigns. | |

**How they combine.** Ink on cream for everything. White on #252525 in the footer. A parchment or stone band is the only "colour" change in the content area. The email has **no brand accent colour**. All the colour comes from photography: amber glass, lavender, terracotta, sage and tan backdrops. The site uses a small brown-ochre label colour for "Value set" tags, which I didn't see in any email, so don't add it. Never put text on a colour fill other than the four grounds above.

---

## Typography

### Faces

- **Suisse Int'l (Regular 400 and Medium 500)** is the house sans on the site for nav, body, headings in product grids, buttons and the footer (`page.json`: `SuisseIntl`, `SuisseIntl-Medium`). In the emails, all live text renders as a Helvetica/Arial-style neo-grotesk. Either Suisse isn't embedded or it falls back. Treat this as the **email face for every role**.
  - Google Fonts nearest: **Inter** (Inter Tight for headings is also fine).
  - Stack: `'Suisse Intl', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif`
- **Zapf Humanist 601** (Bitstream's Optima) is the site's display face for section titles ("Festive Gift Kits", "A neighbourly presence", pull-quotes). In email it appeared only once, for the quote attribution "Solomon Ibn Gabirol" (ref 1). I couldn't tell whether that was live text or an image.
  - Google Fonts nearest: **Belleza** (a flared humanist sans; an approximation only). Better still, name **Optima** first, because it's installed on every Apple device and so renders natively in Apple Mail/iOS.
  - Stack: `Optima, 'Zapf Humanist 601', 'Zapf Humanist', Belleza, Candara, 'Segoe UI', sans-serif`
  - Use it sparingly: for a quotation or attribution, or at most one display line. The emails' headlines are in the sans.

### Roles (600px email)

| Role | Face / weight | Size and line height | Habits |
|---|---|---|---|
| Lead headline (H1) | Sans Regular 400 | about 28px, line height 1.2 | Sentence case, normal tracking, left-aligned, #333. Short: 3–5 words. Never bold, never caps. |
| Section heading (H2) | Sans Regular | 22–24px | "Explore aesop.com", "For bath and basin", "Our Services". Left-aligned. Can wrap to 3 lines in a narrow column ("Joining a / time- / honoured trio"). |
| Card / feature title (H3) | Sans Regular | 17–18px | "Addresses dark spots", "Complimentary premium sample". |
| Body | Sans Regular | 14–15px; **line height about 1.8–1.9** in campaigns (28px leading on 15px), 1.5 in the transactional welcome | #333, left-aligned, measure capped at about 420px (body stops about ⅔ of the way across even when the column is wider). Occasional **bold** for 2–3 key phrases (welcome email). Product names inside copy are underlined links. |
| Product name (grid) | Sans **Bold** | 14–15px, line height 1.5 | Centered, wraps to 2–3 lines. |
| Product descriptor | Sans Regular | 13px | Centered, scent notes in sentence case: "Citrus, woody, herbaceous". |
| Nav row | Sans Regular | 16px | Title Case, centered, evenly spaced: Skin · Body & Hand · Gifts · Fragrance. |
| Text links / CTAs | Sans Regular (campaign) or Bold (welcome) | 13–15px | Followed by a long arrow `→` about 12px after the label. No underline. |
| Button label | Sans Regular (Bold in the welcome) | 15–16px | Sentence/title case as written, white on ink. |
| Footer heads | Sans Bold | 12–13px | "Sustainability", "Links", in white. |
| Footer body / links | Sans Regular | 12–13px, line height 1.5 | White; links carry a `↗` arrow. |
| Top bar | Sans Regular | 11–12px | White on #323232. |

**Nowhere: all caps, letter-spacing, italics, serif body text, or mixed weights inside a headline.**

**Live text vs. images.** Everything except the logo is live HTML text: headlines, buttons, product names, the nav, even the quote. Photographs carry **no type overlays**. The one exception is the logo laid over the top-left of a hero photo (ref 3). Keep it that way.

---

## Composition

- **Width and gutters.** 600px. Content sits on a 22px side gutter (20px in the welcome email; the footer uses about 25px). Hero photos are **full-bleed, 600px edge to edge**, with no padding or frame. Images inside content run to the gutters.
- **Stacking.** Single column. Sections are plain blocks of headline, body and CTA, all **left-aligned**. Centering is used only for the nav row, product grids and the quote.
- **How sections meet.**
  1. **Hairline rules** (#CECEC4, 1px) inset to the content width. This is the commonest divider.
  2. **Flat band changes** from cream to parchment (#F7F5E8) or stone (#ECEADE) and back, edge to edge with no rule. Sometimes a rule sits exactly at the top of a band.
  3. **Full-bleed photographs** cutting straight across.

  There are no overlaps, rounded cards, shadows, gradients or decorative dividers.
- **Rhythm.** Around 40–50px between sections. A full-bleed image sits about 40px below the preceding button, and the next heading sits about 36px below the image. In a section, headline → body is about 22–25px, and body → button is about 45px. Before a hairline rule there is about 45px; after one, about 30–36px. Treat it as **generous but not empty**, roughly a 4:6 text-to-air ratio.
- **Recurring modules** (use as vocabulary, not as a fixed order):
  - **Hero**: a single full-bleed photo, either landscape 3:2 (600×400) or near-square (600×600, ref 3). The headline sits **below** the photo on cream, never on top.
  - **Two-column editorial cards**: 268px-wide 3:2 images with a 24px gutter, then an H3, 2–3 lines of body, and a bold or arrowed text link.
  - **Four-up category tiles**: portrait 3:4 images about 122px wide with a 22px gutter, and a label plus `→` beneath.
  - **Four-up (or three-up) packshot grid**: cut-out bottles and tubes on the cream ground, with a bold centered name and scent notes. No prices.
  - **Image-left / text-right rows**: a 185×123 image and a text column starting at about 226px, stacked 3 deep with about 30px between them.
  - **Offer aside**: a small packshot on the left and text on the right (complimentary sample).
  - **Quote band**: a parchment band, centered quotation in single quotes, attribution below (in Optima).
  - **"Our Services" block**: a stone band with the heading left and a 2×2 grid of service links on the right, each with a right-aligned `→`.
- **Graphics vs. HTML.** The design is 100% HTML type and colour fields plus photographs. There are **no illustrations, icons (apart from social glyphs and arrows), badges, stickers or baked graphic panels**.
- **Signature moves.** Cream paper ground; long `→` arrows on every link and button; sentence-case headlines that read like book chapter titles; full-bleed moody still lifes; packshots floating on cream without boxes; a literary quotation; a stone "Our Services" band followed by a black footer.
- **Never.** Centered body copy, coloured text, price-led or percentage-off headlines, countdowns, all-caps or tracked labels, pill or rounded buttons, drop shadows, stock-style smiling models, collage layouts, text on photos, emoji.

---

## Buttons and links

- **Primary (solid).** Rectangle with 0px radius, fill #323232, white label, 268×55px in campaigns (222×47 in the welcome email). The label is left-aligned with about 14px left padding, and a long `→` (or `↗` for "go to the site") is right-aligned about 25px from the right edge. Labels are Regular 15–16px (Bold in the welcome). One per section at most, left-aligned under the body copy.
- **Secondary (outline).** Same size and geometry, transparent on cream, 1px border about #CECEC4–#D6D6CC, #333 label and arrow. Used for "Explore" and "Opt out".
- **Text links.** A label in #333 followed by `→`, with no underline: "Discover more →", "Explore products →", "Hand Care →". In the welcome email, bold labels with no arrow ("Browse the range", "Read articles").
- **Inline links.** Underlined, same colour as the body.
- **Footer links.** White, followed by `↗`.

---

## Imagery

Aesop photography is still life and gesture, shot like a gallery catalogue. Use it as an art-direction brief:

- **Subjects.** Products in their own packaging: amber glass pump bottles with cream-and-black text labels, crumpled aluminium tubes in muted signature colours (lavender Eleos, terracotta Rind, blush Resurrection, blue Reverence, sage green), droppers and serums. Hands are the main human element: sculptural, poised, often mid-gesture, with plain unpainted nails. Faces almost never appear (ref 3 shows only the back of a sleek head and arms in black long sleeves). Other subjects: store interiors (architectural, monochrome), books, and a staff member handing over a drawstring Aesop bag.
- **Setting.** Seamless single-tone backdrops (tan, greige, chocolate), limewashed plaster plinths, wet tiles and frosted grid glass, reflective black surfaces, softly lit curtains.
- **Light.** Soft, directional, low-contrast studio light with gentle shadows. Moody rather than bright. There is a visible fine film grain.
- **Colour.** Each image is **tonal**, built around one family: warm tan (`#997656`–`#D7B796`), greige plaster (`#C4B9A8`), cool lavender-grey, terracotta-peach, slate blue. Blacks are deep and warm. Saturation is muted.
- **Framing.** Generous negative space; products are often small and off-centre in a wide frame (the plinth hero). Crops are tight on gestures. Compositions are symmetrical or deliberately asymmetric, but never cluttered.
- **Packshots.** Front-on, on pure white or cream with a soft drop shadow falling to the right. They float on the cream ground with no box or border.
- **Mood.** Contemplative, sensorial, intelligent, slightly theatrical.
- **Looks wrong:** bright white "clean beauty" lifestyle, smiling models to camera, outdoor sunshine, piles of botanical ingredients, flat-lay clutter, saturated colour, heavy retouching, text or badges on images, and mixed colour temperatures in one frame.

---

## Voice

Erudite, warm, unhurried and quietly witty. The brand writes in **British/Australian spelling** ("honoured", "neighbourly") with formal, slightly old-fashioned vocabulary ("efficacious", "heeded", "gravely unsung", "olfactory pleasure", "neck-to-toe offerings"). It talks about **formulations**, never "products" in headlines, and **complimentary**, never "free". It uses unspaced em dashes, single quotation marks for quotes, and serial lists. There are no exclamation marks, emoji or urgency language. Even a time-limited offer is "A fleeting opportunity".

- **Headlines** are short, sentence case, and often a comma-balanced phrase or inverted construction: *"Every splash, a joyful act"*, *"Your wishes, heeded"*, *"Potent and precise"*, *"Stores of stories"*, *"Formulations for the curious"*, *"Everyday enrichments"*.
- **Body** is one to three sentences: *"Recent additions to the range and formulations everyone should know about—be they much-adored or gravely unsung."* *"As a gesture of appreciation, we are offering a complimentary 15mL sample…"*
- **CTAs** are verb-led and plain: *Explore Body Care*, *Explore more*, *Discover more*, *Browse the range*, *Read articles*, *Visit your account*, *Opt out*.
- **Product copy** gives scent notes rather than benefits: *"Woody, earthy, smoky"*.
- **Courtesy.** The brand is considerate in tone and offers a Mother's Day opt-out: *"Mother's Day can be a sensitive time."*
- A **literary quotation** may close the content area: *'The beginning of wisdom is to desire it.'* (Solomon Ibn Gabirol).

---

## Header and footer

**Header (top to bottom)**
1. A thin bar, about 22–25px tall, #323232, 11–12px white text. "View in browser" is right-aligned. An optional left-aligned teaser ("Receive a premium sample") can sit on the left.
2. The logo, **left-aligned** on the 22px gutter, about 92px wide, on cream, with about 25px of space above and below. In ref 3, the cream/white logo sits instead over the top-left of a full-bleed hero photo, and the photo starts directly under the top bar.
3. Optional **nav row**: Skin · Body & Hand · Gifts · Fragrance, 16px Regular #333, centered, about 53px tall, between two #CECEC4 hairlines (full-bleed rules in ref 2). It sits directly under the logo or directly under the hero. In ref 1 it moves down above the footer.

**Footer (top to bottom)**
1. The **"Our Services" band** (#ECEADE, or plain cream in ref 1): an "Our Services" heading at 20–22px and a 2×2 grid of links (Live Assistance, Click & Collect, Gift Finder / Video Consultation, Corporate Gifting), each with a right-aligned `→`.
2. A **dark block, #252525**, in two columns. On the left, "Sustainability" (bold) over a white 1px rule, then: *"All Aesop products are vegan, and we do not test our formulations or ingredients on animals. We are Leaping Bunny approved and a Certified B Corporation. Learn more"*. On the right, "Links" over a white rule, then two sub-columns of links with `↗`: Our story, Stores, Privacy policy / Contact us, FAQs, Terms & conditions.
3. The postal address in grey (about #6B6B6B), 12px: *Aesop, 48 W 25th St, Floor 12, New York, NY 10010, United States*.
4. A light 1px rule, then the **legal bar**: "© Aesop" in white and "Unsubscribe" in grey underlined on the left. On the right, white social glyphs about 16px apart: Instagram, Pinterest, LinkedIn, TikTok.

---

## Assets

| File | What it shows / when to use |
|---|---|
| `assets/logo.png` | Official Aēsop® wordmark, black on transparent, 1200×381 (from aesop.com). Use it on cream at about 92px wide. **No light version was obtainable.** For dark photos (ref 3 style), recolour this single-colour mark to #FEFEF2 before use. Don't crop the reversed logo from the email photo. |
| `assets/lifestyle-plinths-range.jpg` | Range of bottles and tubes on limewashed plaster plinths against a greige wall, 1200×800. A wide, calm full-bleed hero for welcome, brand or range stories. |
| `assets/lifestyle-solais-serum-raised-hands.jpg` | Arms in black sleeves raised over a sleek head, hands cradling a Solais serum on a tan backdrop, 1296×1146 (logo area trimmed). Skin/hand-care hero. |
| `assets/lifestyle-eleos-body-shower.jpg` | Eleos body cleanser bottle and tubes on a reflective surface with wet frosted-grid glass, cool lavender, 1296×860. Body care / bathing hero. |
| `assets/lifestyle-store-bag-handover.jpg` | A staff member in an apron handing over a white Aesop drawstring bag, 536×358. Service, gifting, Click & Collect. |
| `assets/interior-store-blue.jpg` | Store interior: blue-grey shelving and a round basin island, 536×358. Stores and locations card. |
| `assets/still-life-books-terracotta.jpg` | Stack of books on a blush side table against peach curtains, 536×358. Library, editorial or reading content. |
| `assets/detail-dropper-parsley-seed.jpg` | Hand drawing a dropper over a Parsley Seed bottle on a dark brown ground, 536×358. Skin care and formulation cards. |
| `assets/detail-hand-gesture-warm.jpg` | A single poised hand on a tan backdrop, 399×265. Small image-left feature rows on hand or skin benefits. |
| `assets/product-resurrection-hand-wash.jpg` | Packshot of the Resurrection Aromatique Hand Wash amber pump bottle on cream, 300×345. Product grids. |
| `assets/product-geranium-leaf-body-cleanser.jpg` | Packshot of the Geranium Leaf Body Cleanser amber pump bottle on cream, 300×345. Product grids. |
| `assets/product-eleos-hand-balm.jpg` | Packshot of the crumpled lavender Eleos Aromatique Hand Balm tube on cream, 230×345. Product grids. |
| `assets/product-rind-body-balm.jpg` | Packshot of the crumpled orange Rind Concentrate Body Balm tube on cream, 230×345. Product grids. |

Notes on assets. All photographs were cropped from the reference emails, because aesop.com lazy-loads its imagery and blocks automated capture of shop pages. The images are at email resolution (about 2× for the heroes, about 1× for the cards), not full source resolution. Packshots sit on a near-white field that may show a faint edge against #FEFEF2; place them on cream and check the seam. Ask the client for full-resolution originals for anything shown larger than in the source emails. No recurring illustrations, patterns or icons exist beyond the social glyphs and the `→ ↗` arrows; set the arrows as text characters.
