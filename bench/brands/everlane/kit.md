# Everlane — Email Brand Kit

Sources: three sent emails (`refs/ref-1` abandoned-bag reminder with welcome offer, `refs/ref-2` Memorial Day 30% off, `refs/ref-3` up-to-70%-off sale) and everlane.com captured 30 Nov 2026 (home, women's and men's collections, in `site/`). All pixel sizes below are CSS pixels on a **600px-wide email**. The reference tiles are 1200px wide, so I halved every measurement. Colours were measured with `athanic palette` on flat crops, not judged by eye.

---

## Essence

Everlane is a San Francisco clothing brand selling "modern essentials": cashmere, denim, tees, shirting, knitwear and shoes for women and men. Its pitch is radical transparency: "the best factories, without traditional markups", traceable materials, "responsibly crafted". It looks like a well-run gallery shop. The page is white, the type is black and set in one quiet grotesk, the product is photographed against pale warm grey, and the design itself makes almost no gestures. The confidence comes from restraint. Nothing is bold, nothing is rounded, nothing is decorated. The emails are close to pure HTML: live text, photographs, black boxes and hairline rules. When the brand wants to shout during a sale, it changes the background colour and puts words in capitals, and that is the limit.

---

## Colour

The palette is black and white, plus one warm off-white and a single seasonal accent per campaign.

| Hex | Role | Coverage / where |
|---|---|---|
| `#FFFFFF` | Main ground | 50–80% of every email. It sits behind the header, all copy blocks and the whole footer. |
| `#000000` | All text, all buttons, full-width CTA bars, icons | Text everywhere. Button fills measure exactly `#000000`. In ref-2 and ref-3, full-width black CTA bars take about 4% of the height. |
| `#F0EFEB` | Secondary ground (warm "paper" grey) | Behind product-flat grids and editorial or sustainability blocks. About 25% of ref-2. Text on it is black. |
| `#E7E5E2` | Not a fill colour. It is the studio backdrop inside the photography | It shows up so often that photos sitting next to `#F0EFEB` or white blocks look continuous. Don't use it as a flat ground. Use `#F0EFEB`. |
| `#909090` | Footer hairline rules | 1px lines between footer groups. |
| `#9C9C9C`–`#A8A8A8` (use `#A0A0A0`) | Legal copy and the Privacy/Terms/Unsubscribe links | Footer only. |
| `#F8CEB8` | Seasonal accent ground: soft peach (ref-3 sale) | Used as a full-width colour-block hero with black text and no image. About 35% of ref-3. |
| `#518AB7` | Seasonal accent ground: mid denim blue (ref-2 Memorial Day) | A 130px promo band above the logo, with **white** text. About 8% of ref-2. |

The website body text and buttons use `#121212` (from `page.json`). The emails use pure `#000000`, so use `#000000` in email.

**How the colours combine**
- Black on white and black on `#F0EFEB` make up almost everything.
- White text on black appears only in buttons and CTA bars.
- An accent colour is always a flat, full-width block. Its text is black when the accent is pale (peach) and white when it is mid-tone (blue). There is never more than one accent per email, and accents never appear on text, rules or buttons. Buttons stay black even on an accent block.
- No gradients, tints, shadows or overlays anywhere.
- The site's sale red is only used for the "SALE" nav item. It never appeared in an email, so avoid it.

---

## Typography

### Faces
- **Real face:** *Maison Neue* (Milieu Grotesque), weight *Book* (400) for nearly everything. *Maison Neue Demi* (600) and *Medium* (500) are also loaded on the site. Every piece of type in all three emails, from headlines to legal copy, is Maison Neue. There is no second family.
- **Closest Google Font:** **Inter** at 400 (500 for promo headlines). The site itself loads Inter as a backup. *Instrument Sans* is an acceptable second choice.
- **Fallback stack:** `"Maison Neue", "Maison Neue Book", Inter, "Helvetica Neue", Helvetica, Arial, sans-serif`
- The **logo is a custom wordmark**: thin, very widely tracked capitals. Never typeset it. Always use `assets/logo.png` or `logo.svg`.
- The site also loads *Selva Script Pro*. It does not appear on the visible pages or in any email, so don't use a script face.

### Roles (600px email)

| Role | Size | Weight | Case & tracking | Line height | Notes |
|---|---|---|---|---|---|
| Promo display (e.g. "UP TO 70% OFF / SALE STYLES") | 34–36px | 500 | ALL CAPS, about +0.5px | about 1.25 (43px) | Centred, breaks over two lines. Used on colour-block heroes. |
| Headline (e.g. "20% Off But Not For Long") | 34–36px | 400 | Title Case, normal tracking | 1.2 | Centred. Light and airy. Never bold. |
| Section heading (e.g. "RECENTLY ADDED TO BAG", "GOT ANY QS?") | 20–24px | 400 | ALL CAPS, normal tracking | 1.3 | Centred, about 40px above the content it introduces. |
| Eyebrow (e.g. "DON'T MISS OUT", "MEMORIAL DAY EVENT") | 15–18px | 400 | ALL CAPS, +0.5px | — | Sits 40–45px above the headline. |
| Body | 17–18px | 400 | Sentence case, about +0.3px | 1.55–1.6 (28–29px) | Centred. Measure is 480–520px. Black. |
| Caption / product name (e.g. "The Classic Shirt in Corduroy") | 14–15px | 400 | Title Case | — | Centred, about 18px under the image. |
| Button label | 16–18px | 400–500 | ALL CAPS, **wide tracking about +3px (0.15em)** | — | White on black. |
| Text-link CTA | 16–18px | 400–500 | ALL CAPS, +1–2px | — | 1px underline about 6px below the baseline, exactly as wide as the word. |
| Footer nav | 19–20px | 400 | Title Case | 52px row pitch | Stacked, centred. |
| Footer icon labels | 15–16px | 400 | Title Case | — | |
| Social links | 11–12px | 400 | ALL CAPS abbreviations ("TT IG FB X YT") | — | Set as text, not icons. |
| Legal | 12–13px | 400 | Sentence case | very open, 22–28px | `#A0A0A0`, centred. |

**Habits.** Weight barely changes. Hierarchy comes from size and case, never from bold. Capitals carry urgency and labels. Title Case carries calm headlines and navigation. Everything is centred. Numerals and the % sign stay in the same face at the same size as the words around them.

**Live vs baked.** Practically all type is live HTML text: headlines, body, buttons, footer and even the social links. The one possible exception is "Styled for the Season" in ref-2, which sits on top of the hero photo, left-aligned about 25px from the edge, at about 24px in Maison Neue. It is most likely baked into the image, set in the brand face at the brand size. If you put text on a photo, set it in black Maison Neue/Inter 400 on the pale part of the backdrop. Don't add a scrim, a shadow or white text.

---

## Composition

- **Width and margins.** Single column, 600px. Photography is **full-bleed** (600px, no side margin). Copy blocks use a 40–60px side inset, so body text runs about 500px wide. Footer rules inset 25px on each side.
- **How sections meet.** By flat colour change (white to `#F0EFEB` to white), or by a photograph butting directly against a white or coloured block. Nothing overlaps, nothing is angled, and there are no rounded containers or cards. In the body, sections are never divided by rules. Hairline rules (1px `#909090`) appear only in the footer.
- **Rhythm.** Very open and regular. About 50–65px between sections. Inside a text block: eyebrow, then about 45px, headline, then about 40px, body, then about 60px, CTA, then about 50px, next image. Text blocks are short (one to four lines) and float in a lot of white.
- **Alignment.** Everything is centred, including body copy and legal text. Left-aligned text appears only inside photography.
- **Signature moves**
  1. **Black CTA bar glued under the hero.** A full-width 600 × 60px black bar with a tracked white "SHOP NOW" or "SHOP SALE" label, attached directly under the hero image or colour block with no gap (ref-2, ref-3).
  2. **Colour-block hero.** A tall (about 280px) flat block of the seasonal accent, with the logo at the top and centred all-caps promo text, and no image (ref-3).
  3. **Promo band above the logo.** A 130px band of accent colour holding eyebrow, offer and an underlined text link, all in white (ref-2).
  4. **Edge-to-edge photo grid.** A 2 × 2 grid of studio model shots, 299px each, separated by 1–2px white gutters, with no captions or prices (ref-1).
  5. **Product flats on paper grey.** A 3 × 3 grid of garment flats on a `#F0EFEB` ground, each about 150px wide with about 50px of air around it. No labels. The garments do the talking (ref-2).
  6. **Values block.** A thin-line icon (about 75px), 4–5 centred lines of mission copy, and a black button, all on `#F0EFEB` (ref-2, recycling globe).
  7. **Underlined uppercase text link** as the first, quieter CTA near the top, with a solid black button further down.
- **Designed graphics vs HTML.** Over 90% of the email is photography plus live HTML. The only graphics are line icons. There are no badges, stickers, starbursts, frames, illustrations, collages or patterns in email. The site does use a collage of tilted photo prints on paper for Black Friday, but that never appeared in an email.
- **Never:** rounded corners, drop shadows, gradients, bold or heavy type, more than one accent colour, script or serif type, emoji, coloured text, busy multi-column text layouts, prices in grids, or decorative borders around images.

---

## Buttons and links

- **Primary button.** A solid `#000000` rectangle with **square corners (0 radius)** and no border. It is about 200–225px wide (fixed width, not hugging the label) and about 52px tall. The label is white, ALL CAPS, 16–18px, tracked about +3px, and centred. Labels seen: "SHOP NOW", "MESSAGE US", "READ MORE". Centred in its block with about 50px of air above and below.
- **Full-width CTA bar.** The same styling stretched to 600px wide × 60px, attached flush to the bottom of a hero.
- **Text link CTA.** Black (or white on a mid-tone accent), ALL CAPS, 16–18px, tracked +1–2px, with a 1px underline the width of the word, sitting about 6px below the baseline. Used near the top of an email ("SHOP NOW" under the headline, and in the blue promo band).
- **Footer links.** Plain black Title Case with no underline. Legal links are `#A0A0A0` with no underline.
- The site's buttons follow the same pattern: `#121212` fill, white text, 0 radius, about 1px tracking.

---

## Imagery

Three types of photograph:

1. **Studio e-commerce (the workhorse, about 80% of email imagery).** One model against a seamless, pale warm-grey backdrop (`#E7E5E2`), lit by soft, even, shadowless daylight. The model faces the camera, centred, standing still, often with hands in pockets or arms relaxed. The expression is neutral and direct, not smiling. Framing is waist-up or full length, with the head close to the top of the frame. Hair and makeup look natural. Jewellery is minimal: small gold hoops or a gold cuff. Garments are styled simply, usually with denim. The cast is diverse and the men's and women's ranges are shot identically. Portrait crop (4:5).
2. **Flats.** Garments laid perfectly symmetrical, photographed straight overhead on the same pale warm grey or off-white, with a faint contact shadow. The neck label "EVERLANE" is visible. No props.
3. **Editorial / lifestyle (site campaign, usable for hero moments).** Shot on film or made to look like film, with visible grain, cool-neutral daylight and white walls. Crops are intimate: lips and chin, a hand on a sleeve. Knitwear lies on a tan leather sofa, and close-ups show stitching, collar labels and leather grain. Hands are shown at work in a denim atelier. The mood is quiet, tactile and a little 1990s.

**Product colours** stay within navy, black, cream/ecru, oatmeal, camel, chocolate brown, denim indigo, rust, burgundy and forest green, with the occasional seasonal pink or red. These colours give the photos their warmth, so the layout doesn't need to add any.

**Would look wrong:** outdoor or location backgrounds with scenery, bright saturated sets or coloured gels, laughing or jumping poses, props and food, hard flash, glossy retouching, white cut-outs with drop shadows, collages in the email body, graphic overlays, and text set in bright colours over images.

---

## Voice

Plain-spoken, warm and slightly wry, like a friend who works in a good shop. Sentences are short. Contractions are used throughout. The vocabulary leans on **"better"** (better prices, better fabrics, "we're better"). The brand also likes small asides and idioms, and backs its values with specifics ("Materials, factories, certifications—all verified").

- Headlines are short and conversational, in Title Case or ALL CAPS:
  "20% Off But Not For Long" · "GOT ANY QS?" · "UP TO 70% OFF SALE STYLES"
- Body copy is one or two sentences, often with a turn of phrase:
  "Going...going...almost gone." · "You've got plans. We've got what to wear." · "The best sellers you've been thinking about. This time, get them at better prices." · "We don't just say we're better—we mean it."
- On the site: "Better isn't made fast." · "Natural isn't a trend. It's just better. Full stop." · "Sustainability is better with receipts."
- **Button labels** are two words, a verb plus a noun, in capitals: SHOP NOW, SHOP SALE, MESSAGE US, READ MORE. On the site: SHOP WOMEN, SHOP MEN, FIND A STORE, LEARN MORE.
- **Punctuation:** em dashes with no spaces ("better—we"), ellipses with no spaces ("Going...going..."), curly apostrophes, and an asterisk on offers that points to the legal copy ("50% OFF EVERYTHING*"). No exclamation marks in any email. No emoji.
- Offers are stated flatly ("30% OFF SITEWIDE", "Extra 20% off sale denim and pants"). There is no hype vocabulary such as "amazing" or "don't miss this incredible".

---

## Header and footer

**Header.** There is no preheader bar and no navigation. The logo sits centred near the top (about 24px from the top edge), about 182px wide and 20px tall, with about 55px below it before the first content. On a colour-block hero the block starts at the very top and the black logo sits on the colour (ref-3). A promo band, when used, sits **above** the logo (ref-2), and the logo then gets its own 70px white strip.

**Footer.** It is identical in all three emails. Build it once and reuse it. From top to bottom:
1. A 1px `#909090` rule, inset 25px.
2. Four stacked, centred text links at about 20px with a 52px pitch: **Shop Women · Shop Men · New Arrivals · Best-Sellers**.
3. A rule.
4. Three columns, each with a thin-line icon (about 30px) above a label: **Find a Store** (gift box), **Sign Up for Texts** (speech bubble), **Help Center** (question mark in a circle).
5. A rule.
6. Social links as small capital text abbreviations, about 22px apart: **TT IG FB X YT**.
7. A rule.
8. Legal copy in `#A0A0A0`, 12–13px, centred, generous leading. It contains the offer terms (beginning with "*Offer valid until MM/DD/YYYY at 11:59 PM PST…"), "All prices in U.S. dollars…", and ends with **"Everlane © 2026 Everlane, Inc. All Rights Reserved. 2170 Folsom St., San Francisco, CA 94110"**.
9. A row of grey links: **Privacy Policy · Terms of Service · Unsubscribe**.

The footer has no logo and no background colour change. It stays white throughout.

An optional pre-footer service block ("GOT ANY QS? / We're here to help 8 AM to 5 PM PST, 7 days a week. / MESSAGE US") appears in ref-1.

---

## Assets

| File | What it shows / when to use |
|---|---|
| `assets/logo.png` | The official EVERLANE wordmark, black on transparent, 800×86. This is the logo for every email header. Display at about 180px wide. |
| `assets/logo.svg` | The same wordmark as a vector (from the site). If you ever need white on a dark ground, change `fill="black"` to white. The brand never reversed the logo in the reference emails, so there is no `logo-dark.png`. |
| `assets/icon-gift-find-a-store.png` | Thin-line gift-box icon from the footer "Find a Store" column. Cropped from an email, on white. |
| `assets/icon-chat-sign-up-for-texts.png` | Thin-line speech-bubble icon for "Sign Up for Texts". Cropped from an email, on white. |
| `assets/icon-question-help-center.png` | Question-mark-in-circle icon for "Help Center". Cropped from an email, on white. |
| `assets/icon-recycle-globe.png` | Recycling arrows around a globe, line art on `#F0EFEB`. Use to head sustainability or values blocks. It was cropped from an email, so place it on a `#F0EFEB` ground. |
| `assets/lifestyle-women-wide-leg-denim-studio.jpg` | Full-length woman in a black sweater and dark wide-leg jeans, on a cool grey studio backdrop. Use as a denim or women's hero. |
| `assets/lifestyle-women-cream-vneck-film.jpg` | Film-grain portrait of a woman in a cream V-neck and indigo jeans leaning on a white wall. Use as an editorial hero for knitwear. |
| `assets/lifestyle-navy-halfzip-on-leather-sofa.jpg` | Navy ribbed half-zip laid on a tan leather sofa, film look. Use for sweater or gift stories. |
| `assets/detail-rugby-collar-label-and-shoe.jpg` | Close-up of a navy rugby shirt's white collar with the EVERLANE label, a black leather shoe and a canvas bag. Use for men's, gifting or craftsmanship detail. |
| `assets/lifestyle-red-cashmere-scarf-wide.png` | Wide 2:1 crop of lips and chin, red cashmere beanie and scarf over a cream cable knit. Use as a holiday or accessories hero. |
| `assets/brand-denim-atelier-hands.png` | Hands working over folded denim and pattern papers at a wooden table, 16:9. Use for transparency, sustainability or "how it's made" content. |
| `assets/product-box-cut-tee-burgundy-flat.jpg` | Burgundy Box-Cut Tee flat on off-white, high-res. Use for tee or essentials features. |
| `assets/product-vneck-sweater-brown-flat.png` | Chocolate V-neck sweater flat on off-white, 480×600. Use small only (≤240px), for example in a flat grid on `#F0EFEB`. |
| `assets/model-women-white-tee-jeans.jpg` | Studio shot, waist-up: woman in a white tee and light-wash jeans. Use for grid tiles and women's essentials. |
| `assets/model-women-green-halfzip.jpg` | Studio shot: woman in a forest-green ribbed half-zip and dark denim. Use for grid tiles and sweaters. |
| `assets/model-men-brown-corduroy-shirt.jpg` | Studio shot: man in a brown pinwale corduroy shirt over a striped tee. Use for men's grid or hero. |
| `assets/model-men-blue-fisherman-sweater.jpg` | Studio shot: man in a cobalt fisherman crew and light jeans. Use for men's grid or knitwear. |

The studio model shots are 700×875. That is sharp at 300px (grid tiles) but soft as a 600px full-bleed hero. For full-width heroes use the 1440px-and-up lifestyle files, or source larger originals.
