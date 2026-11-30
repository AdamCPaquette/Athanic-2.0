# Graza section library

Sixteen sections for building Graza campaigns: launches, sales, gifting, stories, recipes, round-ups and review asks. See `specimen-desktop.jpg` for every section used once in a holiday-gifting email.

## How sections meet (read this first)

- **Every section owns one ground**: cream `#F6E6D9` (default), chartreuse `#D1E02F` (lime), mint `#B0EE8D` (one section) or photo. Grounds meet with a hard, flat edge. Never add dividers between sections. The dashed rules belong only to the footer.
- **Spacing is built in.** Content sections carry 48px above and 48px below (36px on phones). Two sections on the same ground therefore sit 96px apart and read as one continuous band with two ideas. A ground change puts 48px either side of a hard edge. You never need spacers.
- **Rhythm.** Aim for 2–4 colour changes per email, alternating cream and lime as the brand does. Avoid more than three cream sections in a row; drop a lime section or the `hero-image` in between. Mint is used once per email at most.
- **One button per section.** It always takes the other ground's colour (lime on cream, cream on lime and mint), and this is built in.
- **Characters.** The brand's hand-drawn characters are crops that carry their ground colour. Put `illo-*.jpg` only in cream sections and `lib-*-on-lime.jpg` only in lime sections. Transparent PNG characters (e.g. `images/illo-gift-box.png`) work anywhere. Characters always get `_alt: ""`, because they are decorative.
- **Voice.** Garamond lines are short, spoken, and usually a roman setup plus an italic payoff. Typewriter body runs 2–4 short lines, uses stacked punctuation ("!!!", "??") and an ALL-CAPS word for comic emphasis. Product facts stay plain and accurate.
- **Text slots accept simple inline HTML** (`<br>`, `<em>`, `&amp;`). **Write dollar signs as `&#36;`.** The assembler treats `$$` as a substitution pattern, so "Save $$$" must be `Save &#36;&#36;&#36;`.
- Display type is live Instrument Serif, falling back to Georgia (Gmail shows Georgia). Where the condensed Garamond look must be exact, use a section with a lettering image slot (`hero-image`, `hero-graphic`).

---

## header (lime)
The GRAZA wordmark, centred, with no nav. It may have a character peeking from the top-left corner and a "zing" mark at the top-right. It is a short band designed to flow into a lime opener (`hero-type`, `hero-graphic`, `product-spotlight`, `reviews`). Above a cream section it reads as a lime logo bar, which also works. **Do not use it above `hero-image` when the hero has the logo baked in.**

| Slot | Guidance |
|---|---|
| `corner_left` *(optional image)* | A lime-ground character, about 420×262, cropped so it falls off the top edge. Default: `brand/assets/lib-chef-on-lime.jpg`. Shown at 150px. `corner_left_alt: ""` |
| `corner_right` *(optional image)* | A small lime-ground mark, about 120×110. Default: `brand/assets/lib-sparkle-on-lime.jpg`. Shown at 46px. `corner_right_alt: ""` |

## announce (cream)
A thin strip with one line inside a lime sticker pill. Use it at the very top (above the header) for shipping deadlines or a sale reminder, or between two bands as a quiet nudge. Use it once per email.

| Slot | Guidance |
|---|---|
| `message` | One sentence, 6–10 words, with the brand's punctuation: "Free shipping on every gift through Dec 15!!!" |
| `link_label` *(optional)* | 1–2 words, underlined: "Shop now" |
| `link_url` | Destination for the link. |

## hero-image (photo, full bleed)
**An opener that carries a designed graphic.** It is one full-bleed image with the photo, lettering and (as an opener) the cream wordmark composed together, like ref-1's "Oh yeah! Keep Sizzlin' and Drizzlin'!". Use it for launches and big seasonal moments. Mid-email it works as a full-bleed banner; in that case leave the logo out of the artwork.

| Slot | Guidance |
|---|---|
| `image` | 1200px wide, 1:1.1 as an opener (e.g. 1200×1328), or about 1.3:1 as a banner (1200×920). Art direction: macro oil pours, olives on the branch, bright flash food photography, warm olive-green cast. Lettering is white condensed Garamond, regular weight, tight tracking, centred in the lower half. Mix an italic line with a larger roman line. The logo (if any) is `logo-dark.png` cream, about 22% of the width, top centre. |
| `image_alt` | **Must spell out all the lettering** ("'Tis the season to gift a lil Drizzle!"). |
| `image_url` | Where the whole graphic links. |

## hero-type (lime)
**An opener made only of type.** A big roman headline with an italic payoff, a one-line subline on a cream highlighter, a short body and a cream button (ref-2/ref-3). Use it after `header` for reviews, newsletters, simple announcements, or any time there's no hero art.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 2–5 words, typewriter caps: "The Holiday Gift Guide" |
| `headline` | Roman setup, 2–4 words, 66px: "Holiday gifting?" |
| `headline_italic` *(optional)* | Italic payoff, 2–4 words: "Squeeze it in." |
| `subline` *(optional)* | One short line, 3–6 words, shown italic on a cream swatch: "No wrapping skills required!!" |
| `body` *(optional)* | 2–4 typewriter lines (25–40 words). |
| `button_label` *(optional)*, `button_url` | 2–4 words: "Shop All Gifts" |

## hero-graphic (lime)
**A feature led by designed lettering.** A lettered headline image, then a framed photo, a short body and a cream button. A transparent character can stand on the bottom seam at the right (ref-1 "You can GIFT GRAZA!!!"). It works as an opener (after `header`) or as the lime feature mid-email. Use it for gifting, launches and anything that deserves a shout.

| Slot | Guidance |
|---|---|
| `lettering` | **A designed graphic with lettering**, about 1080px wide by 200–400px high, on a flat `#D1E02F` ground (it must match exactly). Condensed Garamond: an italic lead-in line in olive ink, plus a giant outlined italic line (white fill, olive stroke) or a roman shout. Example: `images/lettering-gift-graza.jpg`. Shown at 520px. |
| `lettering_alt` | All the words in the lettering. |
| `image` | A 3:2 landscape photo (1100×733+), shown framed at 460px. Bright flash editorial: hands, a red cardigan, kraft boxes, check rugs, with the bottle visible. |
| `image_alt`, `image_url` *(optional)* | What the photo shows, and where it links. |
| `body` *(optional)* | 3–4 typewriter lines; a fake statistic works well here. |
| `button_label`, `button_url` | 2–4 words: "Give The Gift Box" |
| `character` *(optional)* | A **transparent PNG** character, square, about 400px, shown at 116px standing on the bottom-right seam. Hidden on phones. `character_alt: ""` |

## story-character (cream)
**A text-led story with characters in the margins.** A headline with one word on a lime highlighter, a short body and a lime button. One character sits in the top-left margin and another stands on the bottom-right seam (ref-1 "You're on a rollllllll"). Use it for loyalty nudges, subscriptions, thank-yous and the "Mo EVOO" style of offer copy. On phones, the left character stays above the headline and the right one is hidden.

| Slot | Guidance |
|---|---|
| `headline` | 3–5 words, roman, 48px: "Your gift list is lookin'" |
| `highlight` *(optional)* | The punchline word, on the lime swatch; stretched letters work: "looooong" |
| `subline` *(optional)* | Italic, one line: "Save when you stock up!!!" |
| `body` | 3–4 typewriter lines. |
| `button_label` *(optional)*, `button_url` | 2–4 words. |
| `character_left` *(optional)* | Cream-ground character, about 230px square: `brand/assets/illo-olive-couple.jpg` or `illo-olive-farmer.jpg`. Shown at 112px. |
| `character_right` *(optional)* | Cream-ground character that can be cropped by the right edge: `brand/assets/illo-upside-down-chef.jpg`. Shown at 120px. |

## story-photo (cream)
**A story with one big framed photo.** Optional eyebrow, roman headline, italic subline, a 3:2 framed photo, body and an optional button (ref-2 lower half). Use it for sourcing, product education, refills and "how it's made".

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 3–6 words, caps typewriter. |
| `headline` | 2–5 words, roman 48px: "Refills, baby!" |
| `subline` *(optional)* | Italic, one line: "Because they WILL run out." |
| `image` | 3:2 landscape (960×640+), shown framed at 460px. Either strand of brand photography works; the bottle should be visible or implied. |
| `image_alt`, `image_url` *(optional)* | |
| `body` *(optional)* | 2–4 typewriter lines. |
| `button_label` *(optional)*, `button_url` | |

## photo-mosaic (cream)
**Several pictures in a two-column masonry**: two squares on the left beside one tall photo on the right (ref-3 "a little inspo for dinner tonight!"). Use it for recipe inspo, UGC and "ways to use". It stays two columns on phones.

| Slot | Guidance |
|---|---|
| `headline` | Roman setup: "And just for you," |
| `headline_italic` *(optional)* | Italic payoff, may run to 2 lines: "a little inspo for dinner tonight!" |
| `body` *(optional)* | 1–3 lines. |
| `image_1`, `image_2` | **Squares** (1:1), at least 600px, shown at 224px. The casual phone-shot strand works well: overhead plates and boards with the bottle in frame. |
| `image_tall` | **521:1080** (about 1:2.07), so its bottom lines up with the two squares. For example, crop 521×1080 from a 2:3 portrait. |
| `*_alt` | Name each dish. |
| `button_label` *(optional)*, `button_url` | "Get Cooking!" |

## steps (cream)
**A numbered how-to.** Big italic numerals over a short Garamond title and one typewriter line, all centred. Use it for recipes, gifting how-tos, "how refills work" and subscription explainers.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Caps typewriter. |
| `headline`, `headline_italic` *(optional)* | Roman setup and italic payoff. |
| `steps` *(repeat)* | **3 items is right; 2–4 work.** Each item has `number` ("1."), `title` (2–5 words) and `text` (1–2 lines, 10–20 words). |
| `button_label` *(optional)*, `button_url` | |

## product-spotlight (lime)
**One product, presented as in an order block**: an optional headline, an unframed square packshot, the product name in curly quotes and underlined, a small price line, an optional blurb and a cream button (ref-2). Use it for a hero SKU, a restock, a "you bought this" follow-up, or a new flavour.

| Slot | Guidance |
|---|---|
| `headline`, `headline_italic` *(optional)* | Short roman plus italic: "Snack attack" / "(the good kind)." |
| `image` | **Square** packshot, unframed, shown at 210px. Site packshots on marble and plaster, or a product on a cream ground. |
| `image_alt` | |
| `product_name` | The product's real name, without quotes (they are added): "Duo Refill Cans" |
| `product_url` | |
| `price` | Small line: "Total: $33.30" or "4 bags · $24" (write `$` once; never `$$`). |
| `body` *(optional)* | 2–4 lines. |
| `button_label`, `button_url` | "GET MORE GRAZA" |

## product-split (mint)
**One product, side by side**: a framed portrait photo on the left and a centred copy column on the right, on Drizzle mint (the site's "Graza in Glass" band). It is the only two-column section and the only mint one, so it marks a moment of difference: a new format, a limited edition, a collab. On phones it stacks with the image on top. Use it once per email at most.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 2–4 words, caps. |
| `headline` | 2–4 words, roman 38px. |
| `headline_italic` *(optional)* | 2–4 words. |
| `image` | Portrait around 4:5 to 6:7 (e.g. 1100×1273), shown framed at 250px. Packshot or lifestyle. |
| `image_alt` | |
| `body` | 3–4 lines; the column is narrow, so keep it to about 25 words. |
| `price` *(optional)*, `product_name`, `product_url` | When `price` is given, the quoted, underlined name and the price appear. |
| `button_label`, `button_url` | 2–3 words; the button is narrower here (236px). |

## product-grid (cream)
**Several products**: a headline, then framed 4:5 product cards, each with the name in curly quotes, a one-line note and a price, then one lime button. Use it for round-ups, gift guides, "complete the set" and cross-sells.

| Slot | Guidance |
|---|---|
| `headline`, `headline_italic` *(optional)* | "Stocking stuffers" / "that actually get used!" |
| `body` *(optional)* | 1–3 lines. |
| `products` *(repeat)* | **Exactly 3 items look right** (it is one row; 2 also works but leaves the cards wide). Each item has `image` (**4:5** packshot, e.g. 450×563, shown framed at 156px), `image_alt`, `name` (no quotes), `note` (4–6 words), `price`, `url`. They stack at 180px on phones. |
| `button_label` *(optional)*, `button_url` | |

## offer (cream)
**States an offer**: an optional caps eyebrow, a giant Garamond figure, an italic line, a deadpan body, a code ticket, fine print and a lime button. Use it for sales, codes and bundles. Put a lime section next to it so the email keeps its colour.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | "Cyber Week, baby" |
| `figure` | The offer in 1–3 short tokens at 120px: "20% off", "BOGO", "&#36;10 off". Keep it under about 8 characters. |
| `headline` | Italic, one line: "everything. Like, everything!!!" |
| `body` *(optional)* | 2–3 lines; the "we are not accountants" register. |
| `code` *(optional)* | The code in caps, without spaces: "MOEVOO". It appears in a framed ticket. |
| `fine_print` *(optional)* | 1–2 short sentences: the end date and exclusions. |
| `button_label`, `button_url` | "Stock Up &#36;&#36;&#36;" |

## reviews (lime)
**Social proof or a review request**, built around the brand's five-olive rating graphic (fixed in the section). Any combination of a headline with a cream-highlighted subline (the ask, ref-3), a customer quote with attribution (the proof), a body and a cream button.

| Slot | Guidance |
|---|---|
| `headline` *(optional)* | "We think we're 5 olives" |
| `subline` *(optional)* | Italic on a cream swatch: "But what do you think??" |
| `rating_url` | Where the olive graphic links (the review page). |
| `quote` *(optional)* | A real customer line, 8–18 words, without quotes (they are added). |
| `attribution` *(optional)* | "Maya R., Brooklyn" |
| `body` *(optional)* | 2–3 lines: "We'll love you forever for it!!" |
| `button_label` *(optional)*, `button_url` | "Leave A Review" |

## interlude (cream)
**A quiet connective beat**: a small brand icon and one italic Garamond statement, with an optional phrase on the lime highlighter (ref-2 "Always fresh, never blended, 100% extra virgin"). It has no button. Use it between two busy sections, before the footer, or to restate the product truth.

| Slot | Guidance |
|---|---|
| `icon` *(optional)* | Cream-ground icon, about 225px: `brand/assets/illo-olive-tap.jpg`. Shown at 56px. `icon_alt: ""` |
| `line` | 3–6 words, italic: "Always fresh, never blended," |
| `highlight` *(optional)* | 2–4 words on the next line, on the swatch: "100% extra virgin" |

## footer (cream, fixed)
It has no slots. It contains a dashed rule, the 210px wordmark, the tagline stack image, a dashed rule, Instagram/Twitter/Facebook/TikTok icons, a dashed rule, and the legal lines: © GRAZA 2026, 185 Wythe Ave 2nd Floor Brooklyn, New York 11249, Manage Preferences (graza.co/account) or Unsubscribe (`{{unsubscribe_url}}`), and View in browser (`{{view_in_browser_url}}`). Always last. *Check the social URLs against the brand's current handles before the first send.*

---

## Good sequences
- **Launch:** header, then hero-type or hero-graphic, then story-photo, product-spotlight, interlude, footer.
- **Sale:** announce, header, hero-type, offer, product-grid, reviews, footer.
- **Story / education:** hero-image (logo baked), story-character, story-photo, steps, interlude, footer.
- **Round-up / gift guide:** header, hero-graphic, product-grid, product-split, photo-mosaic, footer.
- **Post-purchase:** header, product-spotlight, interlude, story-photo, reviews, footer.

## Image assets made for the library
- `brand/assets/lib-chef-on-lime.jpg`, `lib-sparkle-on-lime.jpg`: lime-ground characters cropped from ref-3.
- `brand/assets/lib-footer-tagline.jpg`: the Garamond tagline stack (used by the footer).
- `brand/assets/lib-icon-*.jpg`: the social icons (used by the footer).
- `images/illo-gift-box.png`: a transparent gift-box character that works on any ground.
