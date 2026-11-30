# Everlane section library

Fifteen sections for assembling Everlane campaign emails: launches, sales, stories and round-ups.
The library rebuilds all three reference emails (ref-1 welcome/abandoned bag, ref-2 Memorial Day,
ref-3 sale) and goes further on story and transparency content.

## House rules (read once)

- **Voice.** Plain, warm, a little wry. Short sentences, contractions, "better". Em dashes with no
  spaces, curly apostrophes, `...` ellipses with no spaces. **No exclamation marks, no emoji, no hype
  words.** Offers are stated flat ("30% Off Sitewide*"). An asterisk on an offer means the footer
  `terms` slot must be filled.
- **Buttons and links** are two words, verb + noun: SHOP NOW, SHOP SALE, READ MORE, LEARN MORE,
  MESSAGE US, FIND A STORE. Write them in Title Case or caps; CSS sets them in tracked capitals.
- **Hierarchy is size and case, never weight.** Don't add `<b>`/`<strong>`. Simple inline HTML is
  limited to `<br>` (to control a break) and `<a>`.
- **One accent per email.** The accent is the `.accent` / `.accent-ink` pair at the top of the
  `<style>` block in `shell.html`. It is used only by `promo-band` and `hero-colour-block`, so they
  always agree. Default: soft peach `#F8CEB8` with black ink. For a mid-tone season (e.g. denim blue
  `#518AB7`), set `.accent` to the blue and `.accent-ink` to `color:#FFFFFF; border-color:#FFFFFF`.
  Buttons and CTA bars stay black on any accent. Never use the site's sale red.
- **How sections meet.** Text sections carry 44px of air top and bottom (40px on phones). Photo
  sections run full-bleed with no padding, so a photograph butts straight against whatever comes
  next, as in the references. A change of ground (white → `#F0EFEB` → white, or the accent) is the
  only divider. No rules in the body. Any order works. Two text sections in a row give ~88px,
  which is right for a change of topic. To keep a group tight, use the section's own optional
  button instead of adding `cta-button`.
- **Two grey sections** (`flat-grid`, `values-block`) placed back to back merge into one grey field.
  Put a white section between them unless you want that.
- **Images.** Studio shots go on the pale warm-grey seamless (`#E7E5E2`), with soft shadowless light,
  a still, neutral model looking at camera, and the head near the top of the frame. Film/editorial
  shots are grainy and quiet, with intimate crops. No outdoor scenery, props, gels, laughing poses
  or graphic overlays. Alt text says what a reader would miss. Purely decorative images get `""`.
- **Header + footer** open and close every email. `promo-band`, when used, goes *above* `header`.

---

## 1. `header`
The logo strip: the EVERLANE wordmark (182px) centred on white, 24px above and 20px below.
**Choose it** for every email, unless `hero-colour-block` opens the email with its own logo.
**Slots:** none.

## 2. `promo-band`
A short accent band **above the logo** with eyebrow, offer and an underlined text link (ref-2).
**Choose it** to announce an event or sitewide offer without giving up the hero to it. Use at most
one per email. Don't pair it with a `hero-colour-block` that states the same offer.
| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | The event name, 1–3 words: "Memorial Day Event", "Cyber Monday". |
| `offer` | The offer in ≤ 22 characters so it holds one line on phones: "30% Off Sitewide*". |
| `link` / `link_href` | Two-word CTA ("Shop Now") and its destination. |

## 3. `opener-text`
A type-only opener: eyebrow, a light 34px Title Case headline, one or two sentences and an
underlined text link (ref-1). It sits 32px under the header.
**Choose it** when the words lead: reminders, welcome offers, "last chance", or a launch where the
next section is a big photo. It's the calm, quiet opener.
| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | 2–4 words in caps: "Don't Miss Out", "The Holiday Edit". |
| `headline` | 3–6 words in Title Case, conversational, ≤ 28 characters to stay on one line on desktop: "20% Off But Not For Long". |
| `body` *(optional)* | 1–2 sentences, ≤ 160 characters, with a turn of phrase: "Going...going...almost gone." |
| `link` / `link_href` *(optional)* | Two-word CTA. Underlined text link, deliberately quieter than a button. |

## 4. `hero-photo`
A full-bleed photograph with an optional black CTA bar glued flush beneath it (ref-2's signature move).
**Choose it** to open on product and mood, or mid-email to start a new chapter.
**Designed lettering:** this slot is where Everlane bakes words into a photo ("Styled for the Season",
"The Cashmere Edit"). Set the words in the brand grotesk (Maison Neue/Inter Regular), black, Title
Case, about 1/20 of the image height, left-aligned on the empty pale backdrop about 25–50px in from
the left edge and away from the garment. No scrim, no shadow, no white type, no logo. The words
are small on phones, so the bar or the next section must also say the message in live text, and the
lettering must appear in `image_alt`.
| Slot | Guidance |
|---|---|
| `image` / `image_alt` | **4:5 portrait, at least 1200×1500** (1216×1520 is ideal). Studio, full-length or waist-up, model centred. A 3:2 or 7:4 editorial crop also works for a shorter hero. |
| `bar` *(optional)* | 2-word CTA ("Shop Now", "Shop Cashmere"). Omit it for an image-only moment. |
| `href` | Destination for both the photo and the bar. |

## 5. `hero-colour-block`
A tall flat block of the season's accent with a caps promo display, a one-line subline and a black
CTA bar glued underneath (ref-3). No image.
**Choose it** for sales and hard offers. It opens the email (with `logo`, replacing `header`) or
restates an offer mid-email (without `logo`).
| Slot | Guidance |
|---|---|
| `logo` *(optional)* | Supply `brand/assets/logo.png` only when this block **opens** the email. Then leave out `header`. |
| `headline` | The offer in caps over two lines, each ≤ 16 characters, broken with `<br>`: "Up to 70% Off<br>Sale Styles". |
| `subline` *(optional)* | One line, ≤ 45 characters: "Extra 20% off sale denim and pants". |
| `bar` *(optional)* / `href` | "Shop Sale". Strongly recommended, because the block has no other link. |

## 6. `text-block`
Connective copy on white: an optional caps heading, one or two lines, and an optional button.
**Choose it** for the quiet line between big moments ("You've got plans. We've got what to wear."),
for the service block ("Got Any Qs?" / hours / MESSAGE US), and for short notes. It's the most
reusable piece in the set.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | 2–4 words in caps: "Got Any Qs?". Leave it out for a single-line statement. |
| `body` | 1–2 sentences, ≤ 140 characters. Use `<br>` to control a break if needed. |
| `button` / `button_href` *(optional)* | Two-word CTA in a black button. |

## 7. `cta-button`
A lone black button on white (the button after the grids in ref-1 and ref-2).
**Choose it** straight after a `flat-grid`, `photo-grid` or `hero-photo` without a bar. Don't put it
after a text section; use that section's own button.
| Slot | Guidance |
|---|---|
| `button` / `button_href` | Two words: "Shop Now". |

## 8. `product-feature`
One product, full-bleed, with its name centred underneath (ref-1's "The Classic Shirt in Corduroy").
**Choose it** for a hero product, a restock, or the item left in the bag.
| Slot | Guidance |
|---|---|
| `image` / `image_alt` | **4:5 portrait, ≥ 1200px wide.** Studio, waist-up or to mid-thigh, model centred and still. Don't use the 700px studio files here; they go soft at full width. |
| `name` | The product's real name in Title Case: "The Heavyweight Overshirt in Chocolate". |
| `detail` *(optional)* | One short sentence about fabric or use, ≤ 60 characters. No prices. |
| `link` *(optional)* / `href` | `href` links the photo, and the link too if given. |

## 9. `photo-grid`
Edge-to-edge studio tiles, two across, with 2px white gutters and no captions or prices (ref-1's
"Recently Added to Bag"). Stays two-up on phones.
**Choose it** for mood and breadth: bag reminders, "Back in Stock", a look across a collection.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | 2–4 words in caps. |
| `rows` (repeat) | Each row has `left`, `left_alt`, `left_href`, `right`, `right_alt`, `right_href`. **2 rows (4 images) looks right**, 1–3 work. |
| Images | **4:5 portrait, ≥ 600×750.** Studio on `#E7E5E2`, all from the same shoot setup so the backdrops match. A flat of shoes or an accessory on the same backdrop can sit in for a model (ref-1). The `brand/assets/model-*` files fit exactly. |

## 10. `flat-grid`
Garment flats three across on paper grey `#F0EFEB`, no labels (ref-2). The tiles abut, so the
grid reads as one field of garments floating in air. It stays three-up on phones.
**Choose it** for edits and shortlists where the colour range sells: "The Gifting Shortlist", "Summer
Shorts", the new colours of a knit.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | 2–4 words in caps, set on the grey. |
| `rows` (repeat) | Each row has `a`, `b`, `c` plus `_alt` and `_href` for each. **2–3 rows (6–9 flats)** is right. Always fill all three in a row. |
| Images | **Square, ≥ 400×400**, shot straight overhead on `#F0EFEB` (±2), garment centred and about 55–60% of the frame wide, faint contact shadow, neck label visible. A darker ground shows as a faint rectangle. Generated flats come out near `#EDECE8`, which is just acceptable. |

## 11. `product-pairs`
A shoppable round-up on white: two products per row, each with its name and one detail line (a
colour or a fit). Inset with gutters.
**Choose it** when readers need the names: gift guides, "Under $100", new colours, complete-the-look.
It's the captioned sibling of `photo-grid`.
| Slot | Guidance |
|---|---|
| `heading` *(optional)* | 2–4 words in caps: "Under $100". |
| `rows` (repeat) | Each row has `left_image`, `left_image_alt`, `left_href`, `left_name`, `left_detail`, and the same for `right_`. **1–2 rows**. Always fill both sides. |
| `*_name` / `*_detail` | Name ≤ 24 characters ("The Way-High Jean"). Detail is one word or two ("Dark Rinse"). Per the brand, no prices. |
| Images | **4:5 portrait, ≥ 540×675.** Flats on `#F0EFEB`, or studio shots on `#E7E5E2`. Don't mix the two kinds in one row. |

## 12. `story`
The long-form story: a full-bleed editorial photograph, then eyebrow, a 34px headline, one or two
short paragraphs and a black button.
**Choose it** for how-it's-made, factory and material stories, campaign narratives, and a founder note.
| Slot | Guidance |
|---|---|
| `image` / `image_alt` | **Wide: 16:9, 7:4 or 3:2, ≥ 1200px wide.** Film-look editorial: hands at work, fabric close-ups, knitwear on leather, a quiet portrait against a white wall. `brand/assets/brand-denim-atelier-hands.png` and the `lifestyle-*` files fit. |
| `eyebrow` *(optional)* | 2–3 words in caps: "How It's Made". |
| `headline` | 3–5 words in Title Case, ≤ 24 characters so it stays on one line on phones: "Better Isn't Made Fast". |
| `body` | 1–2 sentences that carry the specifics: names, numbers, places. |
| `body_2` *(optional)* | A short second paragraph, usually the wry turn ("Then we show you the receipts."). |
| `button` *(optional)* / `href` | "Read More", "Meet the Factory". `href` also links the photo. |

## 13. `values-block`
A mission statement on paper grey under a thin line icon, with a black button (ref-2's recycling
globe).
**Choose it** near the end of an email to say what the brand stands for. Keep it to one per email.
| Slot | Guidance |
|---|---|
| `icon` *(optional)* / `icon_alt` | Line art at 72px. Use `brand/assets/icon-recycle-globe.png`, which was cropped on `#F0EFEB`. The footer icons are cropped on white and **will show a white box here**. Any new icon must be thin black line art on `#F0EFEB`, square, ≥ 150px. Decorative, so `icon_alt` is `""`. |
| `body` | The first sentence is the claim ("We don't just say we're better—we mean it."), then `<br>`, then 2–3 lines of specifics. 200–280 characters in total. |
| `button` / `button_href` *(optional)* | "Learn More", "Read More". |

## 14. `transparency`
Everlane's "receipts": a product shown with what it costs to make, line by line, and our price
against traditional retail.
**Choose it** for essentials launches, price-drop explanations and transparency campaigns. It works
as a story beat between product sections.
| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | "The True Cost". |
| `image` *(optional)* / `image_alt` | **4:5 or square flat, ≥ 400px wide**, displayed at 200px. |
| `product` | Product name (set in caps): "The Box-Cut Tee". |
| `note` *(optional)* | One short line: "Here's what goes into one." |
| `costs` (repeat) | Each item has `label` and `amount`. **3–5 lines**: Materials, Labor, Duties, Transport, Hardware. Use real figures with cents. |
| `our_price` / `traditional_price` | Whole-dollar prices: "$30", "$65". |
| `link` *(optional)* / `link_href` | "Meet the Factory". |

## 15. `footer`
The fixed footer from all three references: rule, four nav links, rule, three icon links (Find a
Store, Sign Up for Texts, Help Center), rule, social abbreviations (TT IG FB X YT), rule, legal copy
with the postal address, and Privacy · Terms · Unsubscribe · View in Browser. Always white. The
legal grey is `#737373` rather than the kit's `#A0A0A0`, so it passes 4.5:1 contrast.
| Slot | Guidance |
|---|---|
| `terms` *(optional)* | Offer terms, **required whenever an offer carries `*`**. Start with the asterisk: "*Offer valid until MM/DD/YYYY at 11:59 PM PST. Offer valid online only..." |

---

## Rebuilding the references

- **ref-1:** `header` → `opener-text` → `product-feature` (no link) → `photo-grid` (heading, 2 rows) → `cta-button` → `text-block` (heading "Got Any Qs?", button "Message Us") → `footer`.
- **ref-2:** `promo-band` (blue accent) → `header` → `hero-photo` (lettered image + bar) → `text-block` → `flat-grid` (3 rows) → `cta-button` → `hero-photo` (no bar) → `values-block` → `footer`.
- **ref-3:** `hero-colour-block` (with `logo`) → `text-block` → `footer`.
