# Glossier — Email Brand Kit

Sources: three reference emails in `refs/` (two near-identical "Balm Dotcom 3 for $30" sends with different eyebrows, plus one "Get three balms for just $30" send), and glossier.com captured 30 Nov 2026 (home page, Shop All, Balm Dotcom product page). The site was mid–Black Friday, so the heavy electric-blue promo art there is seasonal. Pixel values below are CSS pixels on a 600px email. The reference tiles are 2× (1200px wide), so I halved every measurement taken from them.

---

## Essence

Glossier is a beauty brand built on "Skin First. Makeup Second™" and the sign-off "You look good." In email it looks like a very plain web page. There's a white ground, black sans-serif text in sentence case, square buttons, and large, glossy, close-up photography. The photography does all the seducing and the layout stays out of its way. Personality comes from three places: one hit of pure electric blue, a blush-pink footer with a goofy hand-drawn smiley and waving hand, and copy that talks like a friend ("Don't wait up.", "It'll change your life."). It's confident enough to be plain, so it never decorates.

---

## Colour

Every value below was measured with `athanic palette` unless marked.

| Hex | Role | Coverage in an email |
|---|---|---|
| `#FFFFFF` | Main ground. Every section sits on white. | ~80–85% of the non-photo area |
| `#000000` | All live text: headlines, body, eyebrows, product names. Also 1px rules and button edges. The site CSS says `rgb(0,0,0)`. The JPEG measured as `#373737` only because of anti-aliasing. | Text only |
| `#0600FE` | **Glossier blue.** It's effectively pure `#0000FF` and reads as electric ultramarine. Used for the hero's primary button fill and the full-bleed "SALE" ticker band. It's the only saturated colour the brand adds to an email. | 1–5%. One button, plus at most two thin bands. |
| `#1A1687` | Indigo of the email logo wordmark (sampled from the stroke; JPEG-softened, so treat it as approximately `#1A1A8C`). Logo only. | Logo only |
| `#FBF2F5` | **Blush.** The footer panel ground. The site footer is the same colour (`rgb(250,242,244)` = `#FAF2F4`). | ~8–12% (the footer block) |
| `#F7F7F7` | Pale grey. Fill for secondary "Shop now" buttons, and the seamless backdrop of every studio product photo on the site. | Small. Buttons, plus photo backdrops. |
| `#878787` | Mid grey for product descriptors under product names ("Nourishing lip balm"). | Tiny |
| `#020066` | Deep navy. The site's announcement bar ("Free standard shipping…"). **Not seen in emails.** Avoid unless you need a dark ground. | — |
| `#F7E6E7` | Pale pink of the site's "BEST SELLER" / "LIMITED EDITION" badges. **Not seen in emails.** It's a reasonable tag colour if one is needed. | — |

**Combinations actually used:** black on white (everything); white on `#0600FE` (primary button label, SALE band); black on `#F7F7F7` with a black edge (secondary buttons); black on `#FBF2F5` (footer). The emails never set blue text on white, never put a blue ground behind body copy, and never use gradients. Colour beyond this comes from the products themselves: candy-coloured tubes, red fruit, skin.

---

## Typography

**The real face is Apercu** (Colophon), a neutral grotesque with slightly geometric rounds. The site loads Apercu 400/500/600–700 and **Apercu Mono** (used for the site's price and "30% OFF" badges). The site stack is `Apercu, "Gill Sans", sans-serif`.

**In the emails, live text renders as Helvetica/Arial.** The captured emails clearly show Arial/Liberation Sans letterforms, because Apercu is not available in mail clients. Treat Helvetica/Arial as the real email face. Apercu shows up only where it is baked into images (the SALE band, the site's promo art).

- Closest Google Font to Apercu, for anything baked into an image: **DM Sans** (Work Sans is a reasonable alternative). For Apercu Mono, use **DM Mono**.
- Live-text stack for email: `"Helvetica Neue", Helvetica, Arial, sans-serif`. If you want Apercu to appear where the client supports it: `Apercu, "DM Sans", "Helvetica Neue", Helvetica, Arial, sans-serif`.

Everything is weight **400**. The emails use no bold anywhere, not even in headlines or prices. No italics either, except the tiny "*Terms apply." footnote.

| Role | Size / leading (CSS px) | Habits |
|---|---|---|
| Eyebrow / label | ~11–12px, caps, open tracking (~0.06–0.08em) | Sits ~10–14px above the headline. Centred in the hero, left-aligned everywhere else. Examples: "LAST CALL", "DID YOU KNOW?", "FRESH + FRUITY", "THE CLASSICS". |
| Hero headline | ~24px / ~30px, regular, sentence case | Centred, one line if possible, no full stop. |
| Section headline | ~24px / ~30px, regular, sentence case | Left-aligned; wraps to two lines freely. It's the same size as the hero headline because there is no type hierarchy beyond the eyebrow. |
| Body | ~15–16px / ~24px, black | 1–2 sentences, max. Centred under the hero headline, left elsewhere. |
| Product name | ~14px / ~17px, black, Title Case | e.g. "Wild Fig Balm Dotcom" |
| Product descriptor | ~14px, `#878787`, sentence case | Directly under the name, no gap: "Nourishing lip balm" |
| Stat figure | ~28px, regular | "100%", "94%" in a ruled table |
| Review quote | ~16px / ~24px with curly quotes, attribution "—Lora J" on its own line | Preceded by five solid black stars (~10px) |
| Button label | ~14px, sentence case, regular | Always "Shop now" in the references |
| Footer | links ~13px, underlined; address and legal ~11–12px | Black on blush |

**Live vs baked:** all copy in the references is live HTML text, including headlines, eyebrows, stats and product captions. Only the logo, the SALE ticker band and the footer smiley/hand illustration are images. Keep it that way. A Glossier email should still read well with images off, apart from the photography.

---

## Composition

- **Width and margins.** 600px email, with a 10px white margin each side, so content is 580px. Photos, text and the footer panel all sit inside that 10px margin. **Only the blue SALE band runs fully edge to edge (600px)**, and that contrast is part of its punch.
- **How sections meet.** They don't use dividers. Sections are separated by white space alone: roughly 50–60px between the end of one section's button and the next eyebrow or headline. The only colour changes in the column are the blue band(s) and the blush footer. Thin 1px black rules appear only inside the stats table.
- **Hero pattern.** Logo top-left, then roughly 40px of air. Then a centred eyebrow, headline, one or two lines of body, and a blue button. Measured gaps: eyebrow to headline ~20px, headline to body ~25px, body to button ~30px, button to image ~20px. A big studio product photo (580px wide, roughly square to 4:5) follows directly.
- **After the hero, everything goes left-aligned.** Eyebrow, headline, body and a grey button stack on the left edge, ragged right.
- **Off-grid image placement is the signature move.** Images are not always full content width:
  - Close-up lip shots run ~470px wide, **flush left with empty white to the right**.
  - In the review block, the photo is **indented ~120px from the left and runs to the right edge**. Its caption, stars, quote and button indent to the same line.
  - Use these asymmetric crops to keep a long single column from feeling like a template.
- **Product grids.** Two columns of ~285px with an ~11px gutter. Each cell: a 4:5 portrait image, then the name and grey descriptor ~10px below, then a full-cell-width grey button ~20px below that. With an odd count, the last product sits alone in the left column with the right column left **empty**. They don't centre it or stretch it. Small caps eyebrows ("FRESH + FRUITY", "THE CLASSICS", "THE ROMANTICS") group the grid into families, with ~50px above each group label.
- **Stats table.** Full-width 1px black rules between rows, ~80px row height. Big figure on the left; description starts ~170px in. It ends with a plain text link, "Shop now →".
- **Density.** Long, scrolling, calm emails: 7–9 sections, one idea each. Image-heavy (photos are ~60% of the height), but every image is a clean rectangle with square corners. Text never sits on top of a photo.
- **Never:** rounded corners, drop shadows, gradients, bold headlines, centred body text after the hero, text overlaid on photos, decorative borders around images, icons beside text, coloured section grounds other than the blue band and blush footer, or more than one blue button.

---

## Buttons and links

- **Primary (hero only):** solid `#0600FE`, white "Shop now" ~14px regular, about **113 × 50px**, square corners, centred. It has a 1px darker edge on the right and bottom, so it reads as a flat key. Use one per email.
- **Secondary (everywhere else):** fill `#F7F7F7`, black "Shop now" ~14px, square corners, a **1px black line on the right and bottom edges only** (top and left have no line). This offset-edge look is distinctive and the site uses it too. Standalone it's ~113 × 50px, left-aligned. In grids it spans the full cell (~280 × 38px).
- **Text link:** "Shop now →" in black, 14px, no underline, with a real arrow character. The top-right promo link uses the same pattern: "Get a free Scrunchie with your $60 order!* →".
- **Footer links:** black, underlined.
- **Labels:** sentence case, two words, nearly always "Shop now". The site also uses "Add to bag", "Choose set" and "Save now". Never use all caps and never add trailing punctuation.

---

## Imagery

**Studio product.** Product shots sit on a seamless pale grey-white backdrop (`#F7F7F7` to slightly warm white) under soft, even light with a short, crisp shadow to one side. Products are often balanced or stacked playfully: balm tubes on a rose, a strawberry and a slice of birthday cake; tubes leaning against each other; caps off with a curl of balm squeezed out. Each flavour is paired with its literal ingredient (strawberry, mango cubes, a halved cherry, a rose with water droplets, walnuts). Colours are pure, juicy and saturated against the neutral ground.

**Beauty close-ups.** Extreme crops of nose and lips, often with the tube pressed to the lip. The skin is real, with visible texture, pores, freckles and shine, and lips are glossy. The models cover a range of skin tones. Light is bright and clean, backgrounds white or pale grey. The mood is sensory and a bit cheeky: a cherry dangled at pursed lips, a scrunched-face cookie bite.

**Lifestyle and editorial (site and secondary email slots).** Film-like grain and warm natural light: a bath full of foam, a sunset over the sea, wind-blown hair against a pale sky, a hand with a tattoo holding a notebook. The tone is candid and lived-in, and the faces are dewy with minimal makeup. There's also UGC-style overhead flat-lays shot on phones (kitchen counters, desk piles, stickers).

**Illustration.** Loose single-weight line drawings (products, bows, rainbows, smiley and peace-sign hands) in white on blue, or black on blush. They look hand-drawn with a marker, slightly wobbly, never filled. The footer's smiley and waving hand are the constant version.

**Would look wrong:** dark or moody studio sets, heavy retouching or airbrushed skin, flat-lays on marble with eucalyptus, gold "luxury" styling, rounded-corner image masks, collage frames, stock-photo smiles, text baked onto photos, and illustrations with fills or more than one colour.

---

## Voice

Warm, chatty, a little smug about its own cult status, like a friend who works at the store. American spelling.

- **Headlines** are sentence case, plain statements or questions, no full stop. Exclamation marks are fine for news. Examples: "Nourishment with addictive taste", "Get three balms for just $30**", "Not sure which flavors to get? We're here to help", "One Balm Dotcom sells every 20 seconds worldwide!"
- **Eyebrows** are short, punchy and in caps, often a question or a wink: "LAST CALL", "THE SWEET SPOT", "ANOTHER LIP BALM?", "DID YOU KNOW?", "LIMITED TIME".
- **Body** is one or two sentences with a casual kicker: "Now's your chance to save big on our nourishing lip balm. Don't wait up." / "Experience the hype of this beloved seller. It'll change your life." / "Why not let your ponytail bloom with a lavender pleated scrunchie inspired by Fleur."
- **Habits:**
  - "+" instead of "and" ("FRESH + FRUITY", "look + feel intensely moisturized").
  - Asterisks (*, **) tie offers to "Terms apply." footnotes.
  - Curly apostrophes and quotes, and an em dash before reviewer names.
  - Product names are capitalised as proper nouns ("Balm Dotcom").
- **Buttons** are always the plain imperative "Shop now". The charm lives in the copy, not the CTA.

---

## Header and footer

**Header.** The indigo "Glossier." wordmark sits top-left, ~85px wide, ~10px from the left and ~16px from the top. There is no navigation bar and no centred logo. Optionally, a single right-aligned promo line in 13px black ending in "→" sits on the same row ("Get a free Scrunchie with your $60 order!* →"). Allow ~40px of white below the header before the hero eyebrow.

**Footer.** About 50–60px of white after the last section, then a blush `#FBF2F5` panel inset to the 10px margins with ~10px inner padding. Contents, top to bottom:

1. "Glossier.com / gteam@glossier.com" — 14px, both underlined.
2. Two postal addresses, 12px: "233 Spring Street, Floor 10 / New York, NY 10013" and "New Street Square / London, EC4A 3TW".
3. "To learn how we process data and monitor communications, please see our Privacy Policy and Terms of Use." (links underlined)
4. "No longer want to receive these emails? Unsubscribe." (underlined)
5. The black-outline smiley face and waving hand, filling the panel's width at the bottom (`graphic-footer-smiley-wave.png`).

Below the panel, on white, in grey italic, underlined, ~10px, sit the footnotes: "*Terms apply." / "**Terms apply." The emails have no social icons. (The site lists Instagram, Pinterest, Facebook, YouTube and TikTok as text links. If social links are required, add them as underlined text, not icons.)

---

## Assets

| File | What it is / when to use |
|---|---|
| `logo.png` | Indigo "Glossier." wordmark cropped from a reference email (184×56, displays at ~92×28). This is the version the emails use, top-left on white. Low-res JPEG source. Replace it with a vector from the brand team if you can get one. |
| `logo-dark.png` | White "Glossier." wordmark on transparent (4096×877, from the site's `Cropped_logo_white.png`). For use on `#0600FE` blue or photos. |
| `logo-black.png` | Black wordmark from the site (316×84). A neutral fallback on white or blush. |
| `graphic-footer-smiley-wave.png` | The footer's black-outline smiley and waving hand on blush (cropped from email; background is `#FBF2F5`). Use it at the bottom of every footer panel. |
| `graphic-sale-ticker-band.png` | Full-bleed `#0600FE` band with "SALE" repeated five times in white (1200×148, display at 600×74). Drop it between sections in sale emails. |
| `graphic-black-friday-sale-doodles.png` | Site popup art: "BLACK FRIDAY SALE" in white Apercu on blue with white line-drawn products. Seasonal. Use it for BFCM hero art or as a style reference for doodles. |
| `graphic-25-off-doodles-wide.png` | Site BFCM hero: "25% OFF EVERYTHING*" with doodles and a white "30% OFF $100+" circle in Apercu Mono. Seasonal. Use it as a reference for blue promo art; the offer text is baked in. |
| `product-balm-dotcom-flavour-lineup.jpg` | All 12 Balm Dotcom tubes in a row on white (2799×1867). Use it as a hero for any balm send. |
| `product-glossier-you-bottle.jpg` | Glossier You eau de parfum (pink glass, red cap) on `#F7F7F7`. Use for product cells and fragrance features. |
| `product-glossier-you-duo.jpg` | Glossier You and Glossier You Doux side by side on `#F7F7F7`. Use for sets and gifting. |
| `product-mini-glossier-you-wardrobe-kit.jpg` | Holiday mini fragrance kit in its pink-and-gold mosaic box. Gifting. The product sits low in the frame, so crop off the top space. |
| `product-futuredew-bottle.jpg` | Futuredew oil-serum bottle on `#F7F7F7`. Use for skincare. |
| `product-just-baked-balm-ornament.jpg` | Just Baked Balm Dotcom in its ornament box. Note the "LIMITED EDITION!" sash baked into the top-left corner. |
| `ingredient-black-cherry-half.jpg` | Halved black cherry on white. Use as an ingredient or flavour cue beside Black Cherry Balm Dotcom. |
| `lifestyle-lips-black-cherry.jpg` | Pursed glossy lips and a dangled wet cherry on white. Use as a lip-hero close-up. |
| `lifestyle-cookie-bite-just-baked-balm.jpg` | Model scrunching her face while biting a sugar cookie. Use for the playful flavour story (Just Baked). |
| `lifestyle-bubble-bath-glossier-you.jpg` | Model in a foam bath holding Glossier You. Grainy, warm editorial. Use for fragrance and self-care. |
| `lifestyle-sunlit-dewy-portrait.jpg` | Laughing blonde model, wind in her hair, dewy skin. Use for skincare and "you look good" moments. |
| `lifestyle-sunset-fragrance-bottle.jpg` | Hand holding a fragrance bottle against a sunset over the sea. Moody and warm. Use for fragrance storytelling. |
