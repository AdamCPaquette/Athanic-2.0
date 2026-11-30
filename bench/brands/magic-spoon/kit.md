# Magic Spoon — Email Brand Kit

Sources: three sent emails (`refs/ref-1` salted caramel treats, `refs/ref-2` protein treats range, `refs/ref-3` "Fresh picks for April"), plus magicspoon.com home and shop-all pages captured in `site/`. Reference tiles are 1200px wide and show a 600px email at 2×. All pixel values below are in **email CSS pixels on a 600px email**.

---

## Essence

Magic Spoon makes high-protein, low-sugar cereal, and has expanded into protein treats (crispy rice bars), granola, oatmeal and toaster pastries. The pitch is "childlike cereal for grown-ups": the nostalgia of Saturday-morning sugary cereal without the sugar. The brand is loud and saturated, built on purple. It uses glossy candy-coloured packaging, illustrated mascot characters, sparkles and clouds, and a cheerful voice that talks about cravings and treats. It never talks about diets. It behaves like a confident snack brand, not a health-food brand. The nutrition numbers (protein, sugar, net carbs) are always there, but they are delivered as good news, not as clinical claims.

---

## Colour

Purple is the brand. Every email is built on a purple ground or ends in a purple band, and every piece of live text in the footer is purple. Other colours are accents for one word, a button, or a badge.

All values were measured with `athanic palette` on flat crops of the reference emails and site images.

### Grounds

| Hex | Name | Where it appears | Share of an email |
|---|---|---|---|
| `#411A91` | **Guarantee violet** (deep) | The full-width "Happiness 100% Guaranteed*" band in every email. Flat colour. | ~7–9% (a ~100px band) |
| `#6E27C1` | **Royal violet** | Flat hero ground in ref-3. Behind it, the "floor" the products stand on is a lighter `#8848D3` → `#7B34CE` gradient. | Up to ~65% when used as the hero |
| `#AB64DA` | **Cloud lilac** | Soft cloud shapes laid over the royal violet ground (ref-3). | ~10% |
| `#771876` / `#6C156A` → `#972396` | **Satin magenta-purple** | Photographic liquid-satin ground in ref-1. A texture, not a flat colour. | Whole hero, ~65% |
| `#FFEB95` → `#9CD8FE` → `#BAC9FF` → `#D8B4FC` | **Pastel rainbow gradient** | ref-2 hero: butter yellow on the left, through sky blue and periwinkle, to lilac at the lower right. The site uses the same gradient behind most product packshots (yellow top → mint/aqua bottom, e.g. `#B5E5BE`→`#FDABFD` in one alt tag). | Whole hero, ~75% |
| `#987AFE` | **Floor violet** | Flat tabletop plane under products in the pastel scenes (ref-2). | ~15% |
| `#FFFFFF` | White | Footer ground below the guarantee band only. White is never used as a hero ground in the emails. | ~18–20% |
| `#3F0791` / `#4A0ACE`–`#4838DB` / `#5B00ED` | Site purples | Site body text and logo (`#3F0791`). The site hero is an electric indigo-violet gradient with bokeh sparkles (`#4A0ACE`–`#4838DB`). The site offer card is pure violet (`#5B00ED`). Use these when an email needs a "site-matching" ground. | — |

### Text colours

- **White `#FFFFFF`**: headlines, body and button labels on any purple or photographic ground. Most email copy is white.
- **Bright violet `#5C33E7`** (measured range `#5729D8`–`#6132EA`): headline and body copy on the pastel gradient ground (ref-2). The logo is also set in this violet there.
- **Deep violet `#3F0791` – `#411A91`**: all footer text, footer links and the social icon discs. The thin divider rule measures `#342068` after antialiasing. `#3F0791` is the site's body-text colour; use it for any live text on white.
- **Deep violet on white**: button labels when the button is white (ref-1 label measures around `#331783`–`#482B8D`).

### Accents (always small)

- **Butter yellow `#FBD478`**: one highlighted word in a white headline on dark ground ("**craveable**" in ref-1). The site uses a stronger golden `#FFC81E` for "BEST DEAL" tags and big offer numerals.
- **Hot pink `#F92B97`** (to `#F634B8`): the second line of a two-line headline on the pastel ground ("**Have a treat.**" in ref-2).
- **Magenta → violet gradient `#E633C3` → `#652FE9`**: CTA button fill (ref-2).
- **Orange gradient `#FE8C02` → `#FE5602`**: CTA button fill (ref-3), with a yellow `#F7D756` hard under-shadow.
- **Badge white + violet `#6A29CB`**: the scalloped "NEW!" sticker.

### Combinations the brand actually uses

- White type + one yellow word on satin magenta-purple (ref-1).
- Bright-violet type + one hot-pink line on the pastel rainbow (ref-2).
- White type, centred, on flat royal violet with lilac clouds (ref-3).
- White Mabry type on `#411A91` (guarantee band, every email).
- Deep-violet Poppins on white (footer, every email).

Never: black text, grey text, or a white hero ground with dark text. The only "neutral" in the system is the white footer.

---

## Typography

Fonts found on the site (`page.json`): **Poppins** for body, H1, H2 and H3; **Mabry** (Colophon; Light, Regular, Medium and a 900 for buttons) for buttons and certain display lines; and **Saira Condensed / Saira Extra Condensed**, which matches the condensed "PROTEIN TREATS" lettering on the packs. The wordmark is custom lettering. Never retype it; always use the logo file.

| Role | Real face | Google Fonts stand-in & stack | Habits seen in the emails |
|---|---|---|---|
| **Display / hero headline** | Poppins Bold (700), some lines ExtraBold | `'Poppins', Helvetica, Arial, sans-serif` (weight 700) | Very large: ~46–50px on a 600px email with line-height ~1.05–1.1 (ref-1: 5 lines of ~52px leading). Sentence case, normal tracking. Set in short stacked lines of 1–3 words ("You're / missing / the most / craveable / treat yet…"). One word or line gets an accent colour. Left-aligned when products sit to the right (ref-1, ref-2), centred when the hero is symmetrical (ref-3, ~44px). |
| **Band headline** ("Happiness 100% Guaranteed*") | Mabry Medium/Bold, a geometric grotesk with a squarer construction than Poppins | Closest Google Font: **Figtree** 700 or **Plus Jakarta Sans** 700. Stack: `'Mabry', 'Figtree', 'Poppins', Helvetica, sans-serif` | ~34–36px, white, sentence/title case, slightly tight. The asterisk is set as a superscript. Centred in the band. |
| **Body** | Poppins Regular (400) with Bold (700) phrases | `'Poppins', Helvetica, Arial, sans-serif` | ~19–20px with ~24–26px line height. That is large for email, and deliberately so. Lines are short (~28–34 characters) because body copy sits in the left ~55% of the hero. The signature habit is bolding the key benefit phrase mid-sentence: "These aren't your average snack bars. **They're light, crispy, and indulgent,** and made the Magic Spoon way." Lead lines of nutrition facts may be fully bold ("**11-12g of protein. 1-2g of sugar.**"). |
| **Product names / labels** | Poppins Bold | Poppins 700 | ~20px, white, centred under each pack, wrapping to 2–3 lines, line-height ~1.1 (ref-3). |
| **Buttons** | Poppins Bold (in emails); Mabry 900 caps on the site | Poppins 700 | ALL CAPS, ~17–18px, normal-to-slightly-loose tracking. |
| **Footer** | Poppins Light (300) | Poppins 300 | ~15–16px, line-height ~1.6, deep violet, centred. Links underlined. |
| **Site H3 / offer labels** | Poppins Bold, uppercase | Poppins 700 uppercase | On the site, small uppercase labels ("OFF ONE TIME PURCHASES", "BEST DEAL") sit under huge numerals. Good for offer emails. |

**Live vs. baked.** In all three emails the hero is one designed image: logo, headline, body copy, button, products and decorations are all baked in. The guarantee band uses Mabry, a non-web-safe face, and is most likely an image as well; it is identical in every send. Only the footer (social icons, address, preference links, terms line) reads as live HTML text in Poppins Light. If you move headline or body copy to live text, use Poppins at the sizes above with Helvetica/Arial fallback. Bake anything set in Mabry and anything that needs the accent-word colour treatment over a photographic ground.

---

## Composition

**Width and frame.** 600px, full-bleed. No outer margin, no visible container border, no background outside the email. Grounds run edge to edge.

**Overall structure.** The emails are very short and hero-led. Each is essentially three blocks:
1. A single tall hero image, about 720–1110px tall: ~720px in ref-1, ~1110px in ref-2, ~910px in ref-3. This is 65–75% of the email.
2. The ~100px "Happiness 100% Guaranteed*" band in `#411A91`.
3. A ~260–300px white footer.

There is no navigation bar, no second content module, no product grid in HTML, and no long scroll. One message, one CTA per email. A larger campaign can extend the hero zone (for example, a hero followed by a product row as in ref-3), but it should still read as one continuous designed scene.

**How sections meet.** Hard, flat colour changes with no rules, gaps, curves or shadows between them: hero image → violet band → white footer. Inside the hero, depth comes from a "floor" plane. Products stand on a slightly lighter or darker tabletop band across the lower third (`#987AFE` in ref-2, a `#8848D3` gradient in ref-3), and the horizon line sits ~60% down the hero.

**Inside the hero.**
- The logo is centred at the top, ~130px wide, ~60–65px from the top edge.
- The headline starts ~75–85px below the logo.
- Body copy sits ~24–30px below the headline.
- The button sits ~30–40px below the body.
- Left margin for left-aligned text is ~46px. The text column is ~300–340px wide, and products or props take the right ~45% and bleed off the right edge.
- In centred layouts (ref-3), copy spans ~460px. Products sit in a row of three below the CTA, with names centred under each.

**Density and rhythm.** Dense and lively inside the hero, with props, sparkles and products layered right up to the edges. The type still gets clean air around it: nothing overlaps a headline. Below the hero, everything is calm and centred.

**Signature moves**
- A product "pack shot party": boxes, bars, bags and loose product (cereal loops, bar halves, caramel cubes, marshmallows) floating or tumbling around the frame, often cropped by the email edge.
- Two-tone headlines: white or violet plus one accent word or line (yellow or pink).
- Bold benefit phrase mid-paragraph.
- Hand-drawn doodle accents: an outlined cloud, three little "pop" tick marks next to a headline, four-point sparkle stars, diagonal light-streak "rain", and lilac cloud masses.
- Scalloped starburst stickers ("NEW!", prices, "LIMITED EDITION") slapped at an angle over the corner of a pack.
- A playful prop scene in the photography: a hand holding a magnifying glass over a caramel puddle (ref-1).
- The same guarantee band and footer at the end of every email.

**Never**
- Plain white or beige hero grounds, minimal "luxury" layouts, thin serif type, muted or earthy palettes.
- Grey body text, black anywhere.
- Multiple competing CTAs or a dense product grid of small tiles.
- Thin hairline dividers between content sections. The only rule is the short vertical one in the footer.
- Straight "diet" framing (no calorie counting, no before/after).

---

## Buttons and links

All three emails use the same family: a **fully rounded pill** with a **white ~3px outline**, baked into the hero image.

- **Size:** ~240–300px wide × ~58–62px tall. Radius is fully round (~30px). Left-aligned with the text column, or centred in centred layouts.
- **Label:** Poppins Bold, ALL CAPS, ~17–18px, centred. Phrased in first or second person: "GET MY TREAT FIX", "GET YOUR TREAT FIX", "BUILD MY BOX".
- **Variants seen:**
  1. White fill, deep-violet label, deep-violet ~3px outline (`#3A1989`). Use on busy or photographic dark grounds (ref-1).
  2. Horizontal gradient fill `#E633C3` (magenta) → `#652FE9` (violet), white label, white outline. Use on pastel grounds (ref-2).
  3. Horizontal gradient fill `#FE8C02` → `#FE5602` (orange), white label, white outline, plus a hard yellow `#F7D756` offset under-shadow ~4px below. Use on flat violet (ref-3).
- If you build a live HTML button (bulletproof), use the solid end colour (`#652FE9` or `#FE5602`) with `border: 3px solid #FFFFFF; border-radius: 999px;` and Poppins Bold caps. The gradient is the preferred look, so bake it into an image when possible.
- **Text links** (footer only): same deep violet as the surrounding text, underlined, no colour change.

The site's own buttons differ: dark-violet `#3F0791` pills or rectangles with Mabry 900 caps. They do not appear in the emails.

---

## Imagery

**Two kinds of image, always combined:**

1. **Product packshots (renders).** Boxes and pouches at a slight three-quarter angle, lit evenly, crisp, slightly glossy, with no environment. They are cut out and placed on colour: the pastel rainbow gradient, flat violet, or the satin purple. The packs themselves carry the illustration style: flat, grainy-textured mascot characters (a woman riding a parrot, an astronaut, a wizard on a hare, a fox in maple leaves) in bright mid-century-modern colours. Pack colours are flavour-coded (Fruity pink, Cocoa brown, Cookies & Cream royal blue, Marshmallow yellow, Salted Caramel lavender + burgundy, Chocolate Peanut Butter orange).
2. **Hero food close-ups and props.** Real product (crispy rice bars with zig-zag icing drizzle, cereal loops, granola clusters, frosted pastries with a bite out, oatmeal swirled with maple) shot in hard, bright, high-key studio light with crisp shadows and saturated colour. They are often cut out and floating. Props: shiny satin fabric, a glass bowl of rainbow cereal, a milk pour, a turquoise plate, an iridescent "magic spoon", a hand holding a magnifying glass. Hands come in from the edge of the frame, with painted nails in brand colours.

**Mood:** playful, glossy, sugar-rush bright, a little surreal ("magic"), like a 90s cereal commercial shot by a modern fashion photographer. Product floats, tumbles, and is shown oversized.

**Framing:** tight, edge-cropped and diagonal. Products overlap each other and bleed off the email edge. On the site, lifestyle shots are often masked into a **scalloped starburst** shape with a violet keyline (see `lifestyle-fruity-cereal-pour-starburst.png`).

**Would look wrong:** moody, dark or natural-light lifestyle photography; kitchens, breakfast tables with linen, people eating at a table; desaturated or film-grain colour; flat-lay on wood or marble; stock "fitness" imagery; anything beige.

---

## Voice

Cheeky, indulgent, confident. Treats are something you deserve, and the nutrition facts are the punchline.

- **Headlines:** short, conversational, sentence case, often two beats with full stops or a trailing ellipsis. "You're missing the most craveable treat yet…", "Go ahead. Have a treat.", "Fresh picks for April".
- **Body:** 2–4 short sentences. Opens with a contrast or a tease, lands the numbers in bold, ends with a nudge. "11-12g of protein. 1-2g of sugar. An excellent source of fiber. And absolutely no compromises. What are you waiting for?" / "Another month, another chance to stock up on protein-packed favorites for your pantry!"
- **Vocabulary:** treat, craveable, indulgent, crispy, light, fix, favorites, stock up, pantry, magic, childlike, grown-ups, no compromises. Numbers are written as numerals with "g" ("11-12g", "0g sugar").
- **Punctuation:** exclamation marks used sparingly (one per email at most), ellipses for teasing headlines, asterisks for legal footnotes.
- **CTAs:** possessive and personal, in caps: GET MY TREAT FIX, GET YOUR TREAT FIX, BUILD MY BOX. The site also uses SHOP NOW and TRY NOW.
- **Sign-off line:** "Happiness 100% Guaranteed*" appears in every email.

---

## Header and footer

**Header.** No separate header bar, no navigation links, no preheader-style "view in browser" strip visible. The logo sits **inside the hero image**, centred, ~130px wide, ~60px from the top. It is white (`logo-dark.png`) on dark or photographic grounds and bright violet `#5C33E7` on the pastel gradient. The `logo.png` supplied is site violet `#3F0791`; it is close but not identical, so recolour the SVG to `#5C33E7` if you need an exact match to ref-2.

**Footer (identical in all three emails, top to bottom):**
1. **Guarantee band.** Full width, `#411A91`, ~100px tall. "Happiness 100% Guaranteed*" in white Mabry ~34–36px, centred.
2. **White footer**, ~28–32px top padding.
3. **Social icons.** Instagram, X, TikTok: white glyphs in solid deep-violet circles, ~34px diameter, ~20px apart, centred.
4. ~40px below, **a two-column row** split by a 1–2px deep-violet vertical rule ~75px tall at the centre:
   - Left (centred in its column): "155 6th Avenue, 14th Floor / New York, NY 10013"
   - Right: "Manage Preferences or / Unsubscribe" (both links underlined)
   - Poppins Light ~16px, deep violet, ~25px line height.
5. ~40px below: "*Refer to our terms of use at magicspoon.com" (domain underlined), Poppins Light ~15px, centred, with ~30–40px bottom padding.

Note: the site's signup form lists the address as "155 Avenue of the Americas, 14th Floor, New York, NY 10013", which is the same building under its other name. Use the email version ("155 6th Avenue") for consistency.

---

## Assets

| File | What it is | When to use |
|---|---|---|
| `assets/logo.png` | Wordmark "MAGIC SPOON®" in site violet `#3F0791`, transparent, 800×357 (from site SVG) | Light or pastel grounds. Recolour to `#5C33E7` to match the ref-2 email. |
| `assets/logo.svg` | Same wordmark as vector (fill `#3F0791`) | Recolour or rescale cleanly for any hero art. |
| `assets/logo-dark.png` | Wordmark in white, transparent | Dark, purple or photographic grounds, which covers most heroes. |
| `assets/logo-dark.svg` | White wordmark as vector | As above. |
| `assets/product-cereal-variety-4pack-pastel.png` | Four cereal boxes (Fruity front), yellow-to-aqua pastel ground, 750px | Cereal variety / bundle messages. |
| `assets/product-cereal-marshmallow-boxes-pastel.jpg` | S'mores + Classic Marshmallow cereal boxes, floating marshmallows, violet sparkles, pastel gradient, 2048px | Marshmallow cereal launches; shows the sparkle-star graphic in use. |
| `assets/product-cereal-full-range-purple.png` | The whole cereal line fanned out, flying cereal pieces, white sparkles on violet-to-magenta gradient, 3072px | Range / "shop all" heroes on a purple ground. |
| `assets/product-treats-range-pastel.jpg` | Treats boxes (Salted Caramel, Choc PB, etc.) plus six single-bar wrappers, pastel gradient, 1851px | Protein Treats range messages; the bar wrappers crop well individually. |
| `assets/product-treats-marshmallow-with-bar.jpg` | Two Marshmallow Treats boxes, a wrapper and an unwrapped bar, pastel gradient, 1000px | Single-flavour treat features. |
| `assets/product-granola-four-bags-pastel.jpg` | Four granola pouches (PB, Honey Almond, Mixed Berry, Dark Choc Almond), pastel gradient, 1000px | Granola messages. |
| `assets/product-pastries-range-pastel.jpg` | Pastry boxes plus a stack of split pastries showing filling, violet sparkles, pastel gradient, 2048px | Protein Pastries messages. |
| `assets/product-oatmeal-trio-new-badge.jpg` | Three oatmeal boxes on a sky-blue gradient with a yellow scalloped "NEW!" badge and white sparkles, 2048px | Oatmeal launches; also a reference for the badge style. |
| `assets/cutout-cereal-cocoa-box.png` | Single Cocoa cereal box, transparent cutout, 474px | Dropping one pack onto any ground; product rows. Small, so keep under ~200px wide. |
| `assets/cutout-pastry-frosted-strawberry.png` | Single Frosted Strawberry pastry with bite, zig-zag icing, transparent, 947px | Floating "hero food" prop. |
| `assets/lifestyle-fruity-cereal-pour-starburst.png` | Milk pouring into rainbow Fruity cereal beside the box, masked in a scalloped starburst on transparent | Lifestyle accent; shows the starburst-mask treatment. |
| `assets/lifestyle-delivery-box-satin.png` | Branded subscription shipper on reflective pink-gold surface against purple satin, 872px | Subscription / "build your box" messages. |
| `assets/graphic-social-icons-footer.jpg` | The footer social row (Instagram, X, TikTok in deep-violet discs) cropped from ref-1 on white | Reference for size and colour. Rebuild with live icons where possible. |
| `assets/graphic-new-badge-reference.jpg` | The white scalloped "NEW!" sticker from ref-3 on violet ground. Not a clean cutout: the corner of a cereal box shows at lower right | Style reference only. Redraw the badge (white scalloped circle, violet edge, magenta-violet Poppins Bold Italic-feel caps "NEW!", radial tick marks). |

**Not obtainable as clean files.** These recurring graphics need redrawing: the four-point sparkle star (outline, rounded joins, white or violet `#5C1BE8`-ish), the outlined cloud (ref-2), the three-stroke "pop" marks, the lilac cloud masses and light-streak rain (ref-3), and the satin purple background texture (ref-1). Use the reference tiles as the visual source.
