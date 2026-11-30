# Huel section library

Fifteen sections for Huel's house dark mode. Every email starts with `header` and ends with `footer`; anything in between can go in any order.

## How the system works

- **Ground and cards.** The email ground is `#282828`. Content sits on square `#1d1d1d` cards 560px wide, with 20px gutters (12px on phones). The two live-type openers (`hero-type`, `hero-split`) use the site's studio black `#0c0c0c` so the small white logo sits on it seamlessly. Never put copy on any other colour. Mint `#c7f0c4` appears only in the `offer-code` strip.
- **How sections meet.** Every content section ends with its own joint: 12px gap, a 480px × 2px `#343434` rule, then 12px gap. Sections have no top margin, so any two sections meet the same way. `header` has no joint, so the first section sits directly under "Open in browser", as in the sent emails. `footer` starts with nav tiles, so the last joint becomes the rule above them. Don't add spacer sections.
- **Type.** Inter stands in for Helvetica in live copy, with Inter Tight for display sizes and IBM Plex Mono for small labels. Every stack falls back to `"Helvetica Neue", Helvetica, Arial`. All live text is centred, except product-row text and the legal line.
- **Where the big lettering goes.** Huel's big headlines are baked into images. `hero-poster`, `story-card` and `offer-banner` carry designed graphics with lettering in their image slots. Commission those images with the headline, and the white Huel® wordmark where noted, set in the image: a tight, heavy neo-grotesque in sentence case, ideally as a size-jump lockup (a few small lines, then one word 2–3× larger). Live display type exists only in `hero-type` and `hero-split`, for when there's no designer.
- **Slot conventions.**
  - Slots accept inline HTML only (`<strong>`, `<em>`, `<br>`, `<a>`). Bold the thing the reader must remember: the product, the date, the code.
  - Use curly quotes and apostrophes.
  - An emoji goes at the end of a heading, joined by non-breaking spaces so it never sits alone on a line: `What are you waiting&nbsp;for?&nbsp;&nbsp;👀`. Use one per heading at most.
  - Buttons are 2–3 words in sentence case: "Shop now", "Read more", "Claim now".
  - Every `url` slot needs a real huel.com destination. In any section with a `url`, the image and the button share that link.
- **Image paths.** Use `images/…` for campaign images and `brand/assets/…` for supplied ones. Supply every image at 2× its display width or more.

---

## Header and footer

### `header`
"Open in browser", centred, 12px, underlined. No slots. Always first. The logo is never placed here: it belongs to the hero.

### `footer`
Two nav tiles (Shop Huel with a house icon, Account Login with a magnifier), a rule, the five social icons (Community, Instagram, TikTok, YouTube, Reddit), a rule, the US legal address left-aligned, then "Unsubscribe | Manage my preferences". No slots. Always last. The icon files are `brand/assets/icon-*-white.png` and `brand/assets/social-*-white.png`.

---

## Openers
Pick one per email. These three differ in composition, so choose by what you have:

| You have | Use |
|---|---|
| A designed hero with lettering | `hero-poster` |
| Just words and a product cut-out | `hero-type` |
| A strong portrait photo | `hero-split` |

### `hero-poster`: designed image hero
The signature Huel opener: a full-width designed image carrying the wordmark and headline. An intro paragraph and button can sit in the card below it. Use it for campaigns, launches, sales and the Digest.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | **Carries lettering.** 560px wide; supply 1120px wide or more. Portrait 4:5 (1120×1400) is the default; 1:1 also works. The white Huel® wordmark goes top-centre at about 12% of the width, with about 25px of clear space above it. Below it goes the headline lockup, white over photography or white/black on a single saturated backdrop. Photography should be hard daylight, a vivid sky or a bold seamless colour, with one subject off-centre and the shaker in shot. |
| `image_alt` | yes | The words in the image, written out: "Huel. Cyber Monday. Last call for 20% off." |
| `url` | yes | Destination for the image and the button. |
| `intro` | optional | 1–3 sentences (≤ 300 characters) that set up the email. Bold the key product or offer. If you leave it out, the hero stands alone with no card below, as in the welcome and teaser emails. |
| `button` | optional | Needs `intro`. 2–3 words. |

### `hero-type`: live-type opener
The logo, an optional mono eyebrow, then a live size-jump headline: one small lead line over one huge word. Body and button follow, and a product cut-out can sit at the bottom, cropped by the card's bottom edge. Use it for flavour launches, announcements and a "The Digest"-style masthead when there's no designed hero. It also works mid-email as a chapter opener.

| Slot | Required | Guidance |
|---|---|---|
| `eyebrow` | optional | 1–3 words, rendered uppercase mono: "New flavor", "This week". |
| `headline_lead` | optional | The small line, ≤ 26 characters: "Black Edition, now in". Without it, the big word stands alone. |
| `headline_word` | yes | The payoff, 84px (58px on phones). **One word or a short number, ≤ 9 characters**: "Vanilla", "2027", "Digest". Longer words overflow on phones. |
| `body` | optional | 1–2 sentences, ≤ 160 characters. |
| `button` | optional | 2–3 words. |
| `url` | if button | The button's destination. |
| `image` | optional | A cut-out on transparent or `#0c0c0c`, shown up to 360px wide (supply 700px wide or more). Crop the image so the product runs off its bottom edge, like `product-black-edition-rtd-vanilla-cutout.png`. Portrait 7:8 to 2:3. |
| `image_alt` | with image | What the product is. |

### `hero-split`: photo beside lettering
A portrait photo flush left, with a centred column on the right: logo, eyebrow, small lead line, big word, body and button. On phones the text comes first and the photo follows, full width. Use it for subscription, routine and people-led stories, or for a second chapter in a long email.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | **2:3 portrait**, shown at 270×405 (supply 540×810 or more). One person or a product held in hand, with the subject filling the frame. |
| `image_alt` | yes | Describe the person and what they hold. |
| `eyebrow` | optional | 1–3 words. |
| `headline_lead` | optional | ≤ 22 characters, so it stays on one line in the narrow column. |
| `headline_word` | yes | ≤ 7 characters at 54px: "2027", "Fuel", "Sorted". |
| `body` | yes | ≤ 90 characters. Longer copy makes the column taller than the photo. |
| `button` | yes | 2–3 words. |
| `url` | yes | Destination for the photo and the button. |

---

## Telling a story

### `story-card`: designed banner, blurb, Read more
The Digest unit. Stack 2–4 for a newsletter, each with a different banner.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | **Carries lettering.** 560px wide; supply 1120px wide or more. Use 7:4 (1120×640) or 16:9 for the editorial banner: an article title as a size-jump lockup, left- or right-aligned in the empty side of the photo. The subject sits on the other side. The lettering is black on pale walls and sky, white on dark. For expert features, use a cut-out portrait on `#080f15` with the name in huge, very low-contrast type behind it. No wordmark. |
| `image_alt` | yes | The article title. |
| `url` | yes | The article. |
| `heading` | optional | A live 20px heading. Only use it when the image has no lettering. |
| `body` | yes | 1–2 sentences, ≤ 200 characters. Credit the writer or expert: "Nutritionist Jess explains…". |
| `button` | optional | Usually "Read more". |

### `split-feature`: small square image beside text
A 197px square image flush left. On the right are a centred heading, body and button. On phones the image sits centred above the text. Use it for Ask a Nutritionist, Q&A, myth-busting, community calls and referral asides. It is lighter than a story card.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | Square, shown at 197px (supply 400px or more). The chunky black-outline Huel cartoon (`illustration-ask-a-nutritionist.jpg`), a pack on a flat colour, or a close crop. |
| `image_alt` | yes | What it shows. Name the joke if the image is a cartoon. |
| `heading` | yes | ≤ 28 characters. |
| `body` | yes | 2–3 sentences, ≤ 170 characters. |
| `button` | optional | 2–4 words: "Ask us a question". |
| `url` | if button | |

### `quote`: one voice, large
A large customer or expert line in Inter Tight bold, with attribution. It has no image or button. Use it as a breather between selling blocks, or as proof after a product feature.

| Slot | Required | Guidance |
|---|---|---|
| `eyebrow` | optional | "From the Hueligans", "Expert view". |
| `quote` | yes | ≤ 140 characters. Don't type quote marks: the section adds curly quotes. It should sound like a real person: specific, with a time or a habit in it. |
| `name` | yes | First name and initial, or the expert's name. |
| `detail` | optional | "Hueligan since 2021 · Verified buyer", or a job title. |

---

## Connective pieces

### `text-card`: the plain message card
Heading, body, an optional second paragraph, button and fine print. Use it for "Thanks for signing up", the closing "What are you waiting for?", teaser copy under a hero ("Something exciting is brewing…") and any announcement that needs no picture.

| Slot | Required | Guidance |
|---|---|---|
| `eyebrow` | optional | Mono label, 1–3 words. |
| `headline` | yes | 28px, ≤ 40 characters, a question or an invitation, with an optional emoji. |
| `body` | yes | 1–3 sentences. |
| `body_2` | optional | A second paragraph, such as the dry sign-off: "…on us. Yum." |
| `button` | optional | 2–3 words. |
| `url` | if button | |
| `fine_print` | optional | 12px terms. Start with `*`. |

### `steps`: numbered how-to
A 20px heading followed by a centred numbered list. Use it for "How to claim:", "How it works" and setup instructions. 3–5 steps look right; more than 6 should become a landing page.

| Slot | Required | Guidance |
|---|---|---|
| `heading` | yes | Short, and may end with a colon: "How to claim:". |
| `steps` | yes | List items `{ "number": "1.", "text": "…" }`. Keep each step under 90 characters, starting with a verb. Put names of UI elements in ‘single quotes’. |
| `note` | optional | A P.S. or caveat. |
| `button` | optional | |
| `url` | if button | |
| `fine_print` | optional | |

---

## Stating an offer

### `offer-code`: the code, front and centre
Heading and body lead into a bold code line, then the code itself in a mint strip, the button and the terms. Use it for welcome codes, sale codes and win-back offers. Use one per email.

| Slot | Required | Guidance |
|---|---|---|
| `headline` | yes | 28px, ≤ 40 characters. |
| `body` | optional | 1–2 sentences on what the offer gets you. |
| `code_label` | yes | The line above the code: "🤑&nbsp; Your exclusive code &nbsp;🤑". |
| `code` | yes | The code itself. It is set uppercase automatically. ≤ 20 characters fits a phone. |
| `button` | yes | "Claim now", "Shop now". |
| `url` | yes | |
| `fine_print` | optional | Minimum spend, expiry, exclusions. Start with `*`. |

### `offer-banner`: short designed banner
A short, wide image linked as a whole, with no card copy. Use it for deadlines ("Ends at midnight"), launch dates ("NEW Product Loading… August 13th / Set reminder") and sale reminders between product blocks. It can also be a second, lighter hero beneath a `text-card`.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | **Carries lettering, and a baked button if wanted.** 560px wide; supply 1120px wide or more. Proportions run from 2.8:1 (1120×400) to 2:1. The ground is one saturated campaign colour with real texture (water droplets, mottled light), not a flat fill. White lettering is left-aligned. A white outline drawing of the pack or can sits on the right. A baked button may have a slight radius (about 6px). |
| `image_alt` | yes | All the words in the banner. |
| `url` | yes | |

---

## Presenting products

### `product-feature`: one product in depth
A studio-black product shot, then a mono label, name, description, a three-fact strip, price (with an optional was-price) and button. Use it for a hero SKU in a sale, a launch follow-up or a "Bestseller" spotlight.

| Slot | Required | Guidance |
|---|---|---|
| `image` | yes | 560px wide (supply 1080px wide or more), 3:2 or 1:1. Show packs on pure black with rim light and a glossy reflection (`product-black-edition-rtd-and-bag-on-black.jpg`), or on one saturated seamless backdrop with real flavour ingredients. |
| `image_alt` | yes | |
| `url` | yes | |
| `label` | optional | 1–2 words, uppercase mono: "Bestseller", "New", "Back in stock". |
| `name` | yes | The product name as sold: "Black Edition Ready-to-drink". |
| `description` | yes | 1–2 sentences, ≤ 160 characters. |
| `facts` | yes | **Exactly 3** items `{ "value": "35g", "unit": "protein" }`. Keep values ≤ 5 characters and units ≤ 20 characters. |
| `price` | optional | "$47.20 / 12 bottles". |
| `was` | optional | Needs `price`. The struck-through original. |
| `button` | yes | "Shop now". |

### `product-pair`: 2-up tiles
Two square tiles per row, sitting on the email ground like the welcome email's pack tiles. Each tile has an image, a bold name and an optional detail line. Use it for range round-ups, "you might also like" and "pick your format". Use 1 or 2 rows (2 or 4 products). Three rows or more starts to look like a catalogue, so switch to `product-rows`.

| Slot | Required | Guidance |
|---|---|---|
| `pairs` | yes | List of rows. Each row has `image_1`, `image_1_alt`, `name_1`, `url_1`, optional `detail_1`, and the same for `_2`. Odd counts don't work: pair a single product with a category tile. |
| `image_n` | yes | **Square**, supply 540px or more. Either a cut-out pack on `#1d1d1d` with a soft floor shadow, or a single-backdrop still life (warm tan for bars, amber for hot meals, flat green for greens, charcoal for Black Edition). Mix freely within one row. |
| `name_n` | yes | ≤ 24 characters, so it wraps to no more than two lines on phones. |
| `detail_n` | optional | ≤ 28 characters: flavour count, price or a claim. |

### `product-rows`: round-up list
A heading, then rows of thumbnail, name, description, price and link, separated by rules. This is the densest commerce block. Use it for "Also in the sale", bundles and "what's in the box". 3–5 rows look right.

| Slot | Required | Guidance |
|---|---|---|
| `heading` | yes | 20px, ≤ 30 characters. |
| `intro` | optional | One short line. |
| `products` | yes | List items: `image`, `image_alt`, `name`, `description`, optional `price`, `cta`, `url`. |
| `image` | yes | Square, shown at 132px (96px on phones). Supply 264px or more. Transparent cut-outs work best (`product-*.png`). Photos on coloured grounds also work. |
| `description` | yes | ≤ 70 characters. |
| `price` | optional | "From $1.88 a meal". |
| `cta` | yes | "Shop now", "Add to cart", "See flavors". |

---

## Suggested shapes

- **Newsletter (The Digest):** `header` → `hero-poster` (with `intro`) → `story-card` ×3 → `split-feature` → `footer`
- **Welcome offer:** `header` → `hero-poster` → `offer-code` → `steps` → `text-card` → `product-pair` → `footer`
- **Teaser:** `header` → `hero-poster` → `text-card` → `offer-banner` → `text-card` → `footer`
- **Launch:** `header` → `hero-type` → `product-feature` → `quote` → `product-pair` → `text-card` → `footer`
- **Sale:** `header` → `hero-poster` → `offer-code` → `product-feature` → `product-rows` → `offer-banner` → `footer`
