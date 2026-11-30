# Mejuri — Email Brand Kit

Source material: three sent emails (`refs/ref-1` win-back/list-cleaning, `refs/ref-2` "Get Lucky" good-luck-charm launch, `refs/ref-3` "Before We Melt" 30%-off last call), plus mejuri.com home and Best Sellers pages captured November 2026. All email measurements are in CSS pixels on a 600px email. The reference tiles are 1200px wide, so I halved every tile measurement.

---

## Essence

Mejuri is a Toronto-born fine-jewelry brand: solid gold, vermeil, sterling silver, diamonds and lab-grown stones, priced and styled for everyday wear rather than special occasions. The site sums it up as "Jewelry you can live in". It carries itself like a fashion label more than a jeweller. The emails are strictly black and white, with a huge grotesk wordmark, typewriter-mono body copy and square black buttons. All colour and warmth come from the photography: gold on skin, gold on pale grey, and in campaigns, playful handmade props. The tone is dry, confident and a little cheeky ("you deserve the damn diamond"), never gushing or precious.

---

## Colour

The emails are monochrome. Each colour below was measured with `athanic palette` on flat crops.

| Hex | Role | Coverage in an email |
|---|---|---|
| `#FFFFFF` | Main ground: masthead, body-copy sections, button surrounds | 50–70% of the non-photo area. It is about 71% of ref-1, which has no photography. |
| `#000000` (measures `#010101`–`#040404`) | Top utility bar, footer band, primary buttons, wordmark, headlines and body text on white | About 20% of a text-led email: bar, footer, button and wordmark. In image-led emails it is just the bar, footer and buttons. |
| `#F8F8F8` | Packshot ground. Product photos sit on it and full-bleed product-grid bands use it (ref-3's 3×3 grid). | One band of 25–40% of the height whenever there is a grid. |
| `#666666` (glyphs measure `#5A5A5A`–`#7A7A7A`) | Softer body-copy grey, seen only in the plain-text win-back email (ref-1) | Body text only |
| `#FFFFFF` on photo | Headlines and wordmark knocked out of photography, plus white rectangular "tag" buttons laid on images | Baked into hero images |

How the brand combines them: black text on white; white text on black (bar and footer); white type and white-box CTAs on dark or mid-tone photography; black text on `#F8F8F8` packshot bands. Sections meet by a flat change between white, `#F8F8F8` and black. Nothing else is used.

**Accents. Use sparingly; these come from the website and none appeared in the three emails:**
- `#F67959` coral-red: the site's sale highlight (the "BLACK FRIDAY SALE" nav badge) and the colour of discount text such as "25% OFF (SAVE $17)". If a sale email needs one hot colour for a price or a badge, use this, and only on small elements.
- `#FAC9BB` blush pink: the seasonal sale band behind page headers on the collection page. This is a campaign colour, not a permanent one.
- `#EAEAE7` warm pale grey: review and quote cards on the site.
- `#C2BAB8` taupe: the sustainability band on the site.

The emails never use gold as a flat colour. Gold only appears in the jewellery photography. Do not add gold rules, gold text or gradients.

---

## Typography

Three typographic voices appear: a heavy grotesk wordmark, a light uppercase sans for headlines and buttons, and a typewriter monospace for everything conversational. Product-card labels add a fourth, geometric face, but it only ever appears baked into images.

### Wordmark / display
- **Real:** the custom MEJURI wordmark, a tight, heavy grotesk. The R has a flared, slightly bent leg and the J has a short hook. Use `assets/logo.png` or `assets/logo-dark.png`; never retype it.
- **Habit:** in the masthead it is enormous. It runs nearly full width, about 548px of 600 with roughly 26px side margins, and stands about 112px tall. This scale is the brand's signature. In ref-3 it is knocked out in white over the hero photo. In ref-2 it was rebuilt from black modelling clay to suit the campaign, as a one-off.

### Headlines (hero, inside images)
- **Real:** Syndicat Grotesk Medium (500). The site's h1–h3 use `SyndicatGrotesk, Arial, Helvetica, sans-serif`, 24–32px, uppercase, letter-spacing 0.05em (1.2px at 24px, 1.6px at 32px).
- **Google Fonts:** **Inter Tight** 500 (Archivo 500 is the next best). Stack: `'Inter Tight', 'Helvetica Neue', Helvetica, Arial, sans-serif`.
- **Habit:** always UPPERCASE, medium weight, tracked about +0.05em, line height about 1.0–1.1. In emails the hero headline is baked into the photo in white, centred in the lower third, about 36–40px tall per line ("GET LUCKY", "YOU HEARD IT / HERE FIRST"). There are no more than two lines.

### Section headings (live)
- In ref-2, "LAYER ON THE LUCK" is live text. It renders as **Arial/Helvetica Regular**, black, uppercase, about 24px, with no extra tracking, centred.
- **Google Fonts:** Inter Tight 400–500, using the same stack as headlines.
- These are rare. Most emails have one hero headline and no other headings.

### Body
- **Real:** Simon Mono (site body: `SimonMono, "Courier New", Courier, monospace`, 16px, weight 400). In email it renders as **Courier New**. This is deliberate: the stack falls back to Courier.
- **Google Fonts:** **Courier Prime** 400 (IBM Plex Mono 400 if you want something less typewriter-like). Stack: `'Courier Prime', 'Courier New', Courier, monospace`.
- **Habit:** sentence case, about 16–17px, line height about 24px (1.4–1.5), normal tracking, **centred**, set in a column about 530px wide (35px side padding). Black is the default; ref-1 uses `#666666`. Paragraphs are short, usually one to three sentences, with about 24px between paragraphs. Inline links stay in the mono face, underlined and the same colour as the text ("Mejuri store", "Before We Melt").
- **Fine print:** the same mono at about 12px, centred. A terms line can itself be fully underlined ("Terms & Conditions apply. Styles subject to availability.").

### Labels and utility
- **Top bar links:** Courier New at about 15px, white on black, underlined, sentence case ("Shop Online | Shop In Store").
- **Product names on cards:** baked into images in a light geometric sans with wide tracking (about +0.1em), uppercase, dark grey `#222`–`#333`, centred under the product, wrapping to two lines. The site loads **Brandon Grotesque**, and that is almost certainly the face. Google stand-in if you must rebuild: **Outfit** 300–400 or Montserrat 400, tracked +0.1em. I am not certain of this match.
- **"NEW ARRIVAL" tags:** baked in. Tiny uppercase sans of about 8px, tracked, black, on a white rectangle about 87×23px, inset about 12px from the top-right of the packshot.

### Buttons
- Live Arial/Helvetica Regular, uppercase, white on black, about 16–18px. Tracking is about +0.05em on short labels ("GET LUCKY", "LAST CALL") and none on longer ones ("KEEP ME ON THE LIST").

**Live text versus baked in.** Live: the top bar, body copy, the occasional section heading, buttons, fine print and footer text. Baked into images: the masthead wordmark when it sits on photography, hero headlines and the white-box hero CTA, product names, "NEW ARRIVAL" tags and every product-grid cell. The plain-text win-back email (ref-1) uses live text only, apart from the wordmark.

---

## Composition

- **Width:** 600px, with nothing outside it. Image sections run edge to edge (full-bleed to 600). The body copy column is about 530px.
- **Structure as observed. This is not a template:**
  - a black utility bar about 33px tall;
  - the giant wordmark masthead, with about 20px of white above it;
  - a hero image, either full-bleed (ref-3) or inset with about 60px white margins (ref-2, about 478×640, roughly 3:4 portrait);
  - centred mono body copy, a black button, then a product grid;
  - a closing button or fine print;
  - a black footer band.
- **How sections meet:** flat colour changes only (white to `#F8F8F8` to black) or images butting directly against each other. There are **no rules, dividers, borders, rounded cards or drop shadows**. Spacing does the separating.
- **Rhythm:** about 40px of white above and below each copy block and each button, and about 60px between the masthead and the first copy in a text-only email. Body to button is about 40px; button to the next image band is about 40px.
- **Product grids, the signature move:**
  - *Checkerboard:* two columns of 300px cells, each about 300×358, with zero gutters. A lifestyle or campaign photo alternates with a `#F8F8F8` packshot of the same piece: photo|packshot, then packshot|photo, zig-zagging down the email (ref-2).
  - *Three-up:* three columns of 200px cells on a continuous full-bleed `#F8F8F8` band. Each cell is a packshot with a two-line tracked uppercase name below it, with about 40–60px of vertical space between rows (ref-3: a 3×3 grid of nine products). ref-2 also has a three-up row of colourways.
  - Grid cells carry no prices and no per-item buttons. The whole cell is the link.
- **Alignment:** everything is centred: copy, buttons, headings and hero type. The only left/right split is the footer (logo left, legal text right).
- **Image versus HTML:** image-led emails are about 75–85% images by height, and the text sections are short interludes. Utility emails can be 100% HTML apart from the wordmark.
- **Density:** sparse copy and dense imagery. One idea per email, with at most two text blocks.
- **Never:** rounded corners, gradients, drop shadows, icons, emoji, coloured section backgrounds (beyond `#F8F8F8`), multi-column text, left-aligned paragraphs, script fonts, gold-coloured type, or clutter like countdown timers. The site has a countdown, but none of the emails do.

---

## Buttons and links

- **Primary (live):** a solid `#000000` rectangle with **square corners (0 radius)** and no border. It is about 170×40px for short labels and grows to about 250×48px for longer ones ("KEEP ME ON THE LIST"). The white label is Arial/Helvetica Regular in uppercase, about 16–18px, tracked about +0.05em, and centred in the email. Use one button per copy block, and repeat the same label further down if needed ("GET LUCKY" appears twice in ref-2).
- **On-image CTA (baked):** a white rectangle with black uppercase tracked grotesk, about 300×38px, placed just under the hero headline. It reads as a tag or label, for example "SHOP GOOD LUCK CHARMS" or "30% OFF BEFORE WE MELT". It can carry the offer itself.
- **Site secondary style:** an outlined button, a 1px black border on white with black uppercase grotesk ("JOIN NOW FOR FREE"), and text links in uppercase grotesk, underlined ("SHOP SALE", "VISIT OUR STORES"). These fit an email if you need a quieter secondary action.
- **Inline links:** underlined, in the same mono face and colour as the surrounding text.
- **Labels:** two to four words and imperative or punchy: "GET LUCKY", "LAST CALL", "SHOP NOW", "KEEP ME ON THE LIST". Do not add arrows or chevrons.

---

## Imagery

Four registers appear, and a campaign usually pairs register 1 with one of the others.

1. **Packshots.** A single piece or a pair, centred on seamless `#F8F8F8`, lit from the upper left with a soft grey cast shadow falling lower right. Earrings are shown as a pair, one face-on and one in profile. Rings are at a three-quarter angle. Chains lie in a loose circle or U. Gold is warm yellow and highly polished, and silver is bright and cool. The product fills about 50–60% of the frame with plenty of air around it. Do not use props, coloured grounds, reflections or composited "luxury" backdrops.
2. **Editorial portraits.** Very tight crops of face, ear, hand or wrist, often cropping through the eyes or mouth, with a hand pressed to the face. Skin looks real: freckles, pores, glossy bare lips and minimal makeup. Wardrobe is black knit or a black tank. The backdrop is soft grey or off-white studio, the light is soft and directional, and the grade is warm-neutral. Models are diverse and the mood is calm, direct and unsmiling. The jewellery is small in frame but pin-sharp.
3. **Campaign still life.** This is the playful register. Macro shots of a gold charm placed among handmade, tactile props: plasticine clovers, crumpled crepe-paper roses, a vintage diner "Thank You!" receipt on a red lacquer tray, a claymation Dracula wearing the garlic charm, dice on burlap. Colours are saturated (kelly green, hot pink, lacquer red, violet), the flash is hard, the depth of field shallow, and it feels deliberately handmade and witty. It should look like a stop-motion set, not CGI.
4. **Everyday / 35mm.** Film-grain candids: a laughing woman in a pale-blue sweatshirt showing an ear stack, a hand with stacked gold rings around a ceramic cup, a woman in sunglasses waving on a street. Natural light, slight grain and softness, casual wardrobe (tees, sweats, denim). This register carries "jewelry you can live in".

Stores, when shown, are pale travertine and cream interiors with arched mirrors and a pearl-strand chandelier.

**What would look wrong:** black velvet boxes, sparkle and lens-flare effects, gauzy soft-focus romance, wedding or bridal clichés, heavy retouching, stock-photo smiles in studio light, gold-on-black "luxury" ads, and illustrated backgrounds.

---

## Voice

Dry, knowing and conversational. The brand speaks like a friend with good taste and a sense of humour, and it is comfortable being blunt. It uses contractions throughout. Exclamation marks are absent from the emails; confidence comes from short declaratives. Astrology, luck and insider jokes show up in campaigns.

- Body copy is one to three plain sentences that set up a wry premise and then deliver the point:
  - "It's been quiet on your end, so we're taking the hint. We've removed you from our active list to keep your inbox clean."
  - "Mercury is always up to something, so we made these. These limited edition Good Luck Charms are officially here to act as your personal cosmic insurance policy."
  - "As we make room for new styles, we're melting down some pieces so they can be refined and reshaped into something new."
- Headlines are short uppercase idioms and puns: "GET LUCKY", "LAYER ON THE LUCK", "YOU HEARD IT HERE FIRST". The site adds "JEWELRY YOU CAN LIVE IN" and "STYLED BY YOU".
- Offers are stated plainly with a hook: "30% OFF BEFORE WE MELT", "Last chance to grab these favorites at 30% off before they're gone for good."
- Product names are idioms too: Feeling Lucky Charm, Fortune Favors Charm, Lady Luck Charm, Bet On It Charm, Safekeeping Charm.
- Mechanics: American spelling ("favorites", "jewelry"), sentence case in body copy, and an asterisk for terms ("collection.*" leading to "*These items are final sale and cannot be returned."). The brand mentions retail as well as online ("Get it online or check out the selection at your nearest standalone Mejuri store.").
- Avoid: "luxurious", "timeless elegance", "treat yourself ✨", stacked exclamation marks and urgency shouting. The edgiest line on record is the site's "you deserve the damn diamond", so mild irreverence is fine.

---

## Header and footer

**Header, identical in all three emails:**
- A black bar about 33px tall with two live links, "Shop Online" and "Shop In Store". They are white Courier New, about 15px and underlined, each centred in its half of the 600px width, with a thin white "|" separator at the centre.
- Below the bar is the full-width MEJURI wordmark masthead, about 548×112px with about 26px side margins. It is black on white, or white over the hero photo when the masthead and hero merge (ref-3). For a big campaign it may be remade in the campaign's material (ref-2's clay letters). There is no navigation row and no preheader text is visible.

**Footer, identical in all three:**
- A black band about 81px tall that butts straight against the last section, with no spacer rule.
- On the left is the white MEJURI wordmark, about 128×30px, with a 28px left margin, vertically centred.
- On the right, right-aligned with a 23px right margin, is white Arial/Helvetica at about 11–12px. Line 1: "Mejuri Inc. 60 Bloor St W Floor 8 Toronto, Ontario M4W1J2". Line 2: "Privacy Policy | Unsubscribe", with both links underlined.
- There are no social icons, app badges or extra navigation in the emails. The site footer does have Facebook, Instagram, Pinterest and X icons and an App Store badge, but the emails leave them out.

---

## Assets

| File | What it shows / when to use |
|---|---|
| `assets/logo.png` | Black MEJURI wordmark on white, 1140×270, cropped from ref-1. Use it for the masthead (display at about 548px wide) and anywhere on white or `#F8F8F8`. |
| `assets/logo-dark.png` | White MEJURI wordmark on a transparent background, from the site header. Use it in the black footer and the top bar, and knocked out over photography. |
| `assets/logo-dark.svg` | Vector of the same wordmark. It uses `currentColor`, so it can be recoloured black for a crisp black version at any size. |
| `assets/lifestyle-hero-pear-drop-hoops-and-profile.jpg` | 1536×649 diptych: pear-drop gold hoops on a coral-to-blush gradient beside a profile portrait with an ear stack and fine bracelets. A Black Friday 2026 site hero; use it for a sale or holiday hero, or crop either half. |
| `assets/product-birthstone-charm-necklace-on-paper.jpg` | Gold chain with a cluster of coloured birthstone charms draped over printed paper on black. Use for personalised or gifting stories. |
| `assets/lifestyle-diamond-stud-closeup.jpg` | Extreme close-up of a freckled face with a single diamond stud. The editorial register; use for studs, diamonds and the piercing studio. |
| `assets/lifestyle-interconnected-bracelets-stack.jpg` | Model with an arm across her mouth, wearing stacked pavé bangles and rings. Use for bracelets and the Interconnected collection. |
| `assets/product-pave-stacking-rings-still-life.jpg` | Four gold and pavé stacking rings scattered on folded off-white paper. Use for rings and luxury gifting. |
| `assets/lifestyle-ugc-ear-stack-smile.jpg` | 35mm candid of a laughing woman in a pale-blue sweatshirt with a gold ear stack. Use for the everyday or "styled by you" story. |
| `assets/lifestyle-ugc-gold-rings-coffee.jpg` | 35mm close-up of a hand with stacked gold rings around a ceramic cup. Use for everyday rings and stacking. |
| `assets/lifestyle-ugc-silver-chain-street.jpg` | 35mm street candid with sunglasses, silver link chain, silver cuffs and a wave. Use for sterling silver stories. |
| `assets/store-interior-concierge.jpg` | Store interior with a travertine counter, pearl chandelier and arched mirror. Use for "Shop In Store" and event or store-opening emails. |
| `assets/store-interior-piercing-studio.jpg` | Wide store interior with lit shelving and the "PIERCING" arch. Use for piercing-studio and store-services emails. |
| `assets/product-dome-hoops-packshot.jpg` | Dôme hoops packshot on `#F8F8F8`, cropped from ref-3 at 380×255. This is the reference for packshot style; it is low-resolution, so use it only small (190px) or as a style guide. |
| `assets/product-curb-chain-bracelet-packshot.jpg` | Curb Chain Charm Bracelet packshot on `#F8F8F8`, cropped from ref-3 at 380×350. Same caveats as the hoops. |

Notes: the site capture gave no high-resolution packshots of individual products, so source real packshots from Mejuri's product library for any grid. The clay wordmark and the clay, crepe-paper and diner props from the "Get Lucky" email were campaign-specific and are not included as reusable graphics. The brand has no recurring icons, patterns or illustrations in email.
