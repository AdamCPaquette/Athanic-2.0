# Liquid Death — Email Brand Kit

> **Read this first: none of the reference emails are from Liquid Death.**
> `refs/ref-1` and `refs/ref-2` are the same Herman Miller Gaming email, and `refs/ref-3` is a Fast Growing Trees email. I studied them and used nothing from them. Every observation below comes from liquiddeath.com, captured 30 Nov 2026: the home page, the merch collection and the all-products page (`site/`).
>
> As a result, colour, type, imagery and voice are on solid ground, because they come straight from the site's CSS, product art and copy. **Email-specific habits are my translation of the website to a 600px email, not something the brand has been seen doing.** Those habits include header structure, footer content, section rhythm and the share of live text versus images. Where that applies, I say so. If you get real Liquid Death sends, check this kit against them and correct it.

---

## Essence

Liquid Death sells canned mountain water, flavoured sparkling water, iced tea and sparkling energy drinks. It markets them like a heavy-metal band or a horror franchise. The joke is the whole brand: an ordinary, healthy product dressed in skulls, blackletter, gold foil and death puns, delivered with a completely straight face. Underneath sits a real purpose, "Death to plastic bottles" (aluminium cans are infinitely recyclable).

The brand carries itself with deadpan confidence. The typography is loud and condensed, the layouts are black and white, the gold is premium and the can colours are saturated. The irreverence belongs in the words and the illustration, never in sloppy design. The structure is clean and grid-based, like a premium streetwear shop.

## Colour

All values were measured with `athanic palette` from site screenshots, product art and banners.

**Grounds**
- **White `#FFFFFF`**: the main page ground. It covers about 60% of a typical page (63% of the footer tile, 38% of a mid-page tile). Product grids, section headlines and the footer all sit on white.
- **Black `#020202` to `#000000`**: the second ground, at about 15–20% of a page. Use it for promotional blocks, the club and wholesale tiles, the email signup modal and solid buttons. Blocks sometimes fade from `#010101` at the top to about `#222222` at the bottom (measured on the Country Club tile: 71% `#010101`, 11% `#171717`, 2% `#222222`). The gradient is subtle and runs top to bottom.
- **Warm light grey `#EAE6E3`**: an occasional secondary ground. It appears on the cart drawer's "But wait, there's more!" upsell panel. Use it sparingly for a quiet utility band.
- **Pale grey `#E9E9E9` / `#D7D7D7`**: small calorie "pills" under product names and thin dividers.

**Text**
- **Near-black `#151515`**: the logo and h3 headings (`rgb(21,21,21)` in the CSS). Body copy is `#000000`.
- **White `#FFFFFF`**: all text on black blocks and on photographic banners.

**Accents**
- **Gold**: the signature accent. On cans it is a metallic gradient from about `#B68C33` to `#F6C153` (mid tone `#E9B64B`). On the black-ground badges it is a paler champagne gold from about `#E9C778` to `#F9E6B8`. Gold appears only in illustration, foil and badges, at about 2–5% of a page. **Don't set gold as a flat fill behind text, and don't use it for body copy.** The one exception is text links in legal copy, which are a muted dark gold of roughly `#A89A70`. That value is approximate, because it was measured from anti-aliased text.
- **Navy `#444C6A`** (deep `#242B46`): from the Still Mountain Water can. Use it only when that product is the subject.

**Product-line flood colours.** Each line has a saturated, flat, slightly vignetted backdrop used behind floating cans:
- Sparkling Energy: violet `#570098` / `#3A0276`
- Soda-flavoured sparkling water: hot magenta `#FF01FA` / `#E900D7`
- Iced tea: acid green `#01B701` / `#009700`
- Mountain Water: night-blue forest photo, or black

Cross-retailer promos have used deep navy `#003B75` / `#01224C` (the Amazon banner). These floods appear only in full-bleed, baked image banners, where they fill 100% of the banner. Never use them as HTML section backgrounds behind live text, and never pair two of them in one block.

**Combinations the brand uses:** black on white, white on black, and gold illustration on black. Cans also pair their flood colour with gold, white and black. The site never uses a third chrome colour.

## Typography

The CSS declares one working family, **Acumin Pro** (Adobe Fonts), in weights 400, 600 and 700. It renders very narrow, the Condensed / Extra Condensed cut. The site's fallback stack is `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …`. The page also loads SuperClarendon (on can typography), Barlow / Barlow Condensed, Inter and two script faces. I could not confirm where those are used on the pages I captured.

**Email substitute for Acumin Pro Condensed:** **Barlow Condensed** (Google Fonts), which the site itself loads. Stack:
`"Barlow Condensed", "Acumin Pro Condensed", "Arial Narrow", "Roboto Condensed", Arial, sans-serif`. Oswald is a second choice, but it is taller and more rounded.

| Role | Real face | Email set-up |
|---|---|---|
| **Logotype** | Custom blackletter wordmark ("Liquid Death"). It is not a font. | Use only the logo files. Never type it, and never imitate it with UnifrakturCook or similar. |
| **Display / hero** | Acumin Pro Condensed Bold, all caps | Barlow Condensed 700, uppercase. On the site: 60px at 1440 wide. In a 600px email: about 40–48px desktop, 32px mobile, line-height about 1.0–1.05, tracking 0. Lines are short and stacked, 1–3 words each ("DEADLY MOUNTAINS. / DELICIOUS WATER."). |
| **Section heading** | Same, bold caps | Barlow Condensed 700 uppercase. Site h3 is 32px, colour `#151515`. In email: about 28–32px, line-height 1.1, centred above product rows ("MURDER YOUR THIRST", "KILLER MERCH"). |
| **Product name** | Acumin Pro Condensed Bold caps | 20–24px uppercase, centred under the can, with a regular-weight 13–14px category line beneath ("Energy", "Iced Tea"). Below that, a grey pill reads "5 Calories". |
| **Body** | Acumin Pro Condensed Regular, 16px | Barlow Condensed 400, or Barlow Semi Condensed 400 if long copy needs it, at 16–17px, line-height about 1.4. Colour `#000000` on white or `#FFFFFF` on black. Bold (600–700) is used inline to pick out the offer ("**2 FREE Liquid Death Can Coolers**"). Body copy is sentence case and kept to 1–3 lines. |
| **Labels / nav / buttons** | Acumin Pro Condensed, 600–700, caps | Barlow Condensed 600–700, uppercase, 14–16px, **letter-spacing 1px** (CSS value). Nav items are 13–14px caps. |
| **Legal / fine print** | Acumin Pro Condensed Regular | 11–13px, `#000` or white, tight line-height about 1.25; links in muted gold, underlined. |
| **Can typography** | SuperClarendon (slab serif) plus wide-tracked caps ("MURDER YOUR THIRST") | This is packaging art. Don't use it for email chrome. If you need it in a graphic, bake it into the image. Google has no close Clarendon; Zilla Slab Bold is only a rough stand-in. |

**Live text versus images.** On the site, every headline, button and product name is live HTML, apart from the hero banners. Hero banners are images, each in desktop (2624×1300) and mobile (1200×1500) versions. Most hero headlines are live text overlaid on the banner photo. Some campaign banners have type baked in: the Amazon banner uses a heavy geometric sans with a gold-to-white two-line lockup. For email, my inferred approach is to keep headlines, body, product names and buttons live in Barlow Condensed, and bake only the logo, badges, can art and partner lockups.

## Composition

*This section is translated from the website. Treat the measurements as starting points.*

- **Width and margins:** the site uses a 64px gutter on a 1440 canvas, about 4.5%. On a 600px email, use a 600px body with 24–32px side padding for text and product grids. Hero banners and black feature blocks run full-bleed to 600px.
- **How sections meet:** flat, hard colour changes, from white to a black block and back to white. The site has no rules between major sections, no rounded cards and no overlaps. A single 1px `#000` or light-grey rule frames the merch category nav, and that is the only divider style. Black tiles are hard-edged rectangles. Two sit side by side with a 16px gap (Country Club / Death Peddlers), each with a full-width black button bar attached below it.
- **Rhythm:** about 64–80px of white space above each section headline at 1440, or about 40–48px in email. Headlines sit about 24–32px above their content. Product rows have about 32px between image and name, then about 4px to the category line.
- **Alignment:** section headlines, product cards, buttons and promo copy are centred. Hero copy is left-aligned on desktop, sitting in the lower left third over the image. Footer columns are left-aligned.
- **Product display:** cans float on pure white (transparent PNGs, no shadow, no plinth), three or four across, the centre can sometimes larger. Merch sits on white as studio cut-outs with name, price and a bold "ADD TO CART" text link.
- **Signature moves:**
  - A full-bleed flood-colour hero with two cans tumbling at an angle in the right half. The left half is empty for a stacked condensed caps headline.
  - A huge, deadpan, all-caps statement as a section headline.
  - A black block carrying a gold illustrated badge (skull, scythes, ribbon banner) above a white condensed caps call to action.
  - A black panel with a gold melting skull above the headline (the signup modal).
- **Things it never does:** rounded corners, pastel or soft gradients, script or friendly rounded fonts, emoji, drop shadows on cards, stock-photo smiles, busy multi-colour layouts in the HTML chrome, or centred long paragraphs.

## Buttons and links

- **Shape:** sharp rectangles, `border-radius: 0` everywhere.
- **Primary (on white):** solid black `#000` fill with white Barlow Condensed 700 caps at 15–16px, letter-spacing 1px. On site it measures about 152×50px with roughly 40px horizontal padding. Labels include "SHOP NOW" and "ADD TO CART".
- **On black or on a photo:** a ghost button with a 1–2px white border, transparent fill and white caps label. On site these are about 124–166×48–56px ("HELL YES", "LEARN MORE"). On the dimmed merch hero there is a mid-grey filled variant ("WATCH VIDEO"). Treat it as a rare option.
- **Bar CTA:** a full-width black bar under a black tile with a 28–32px white caps label and a thin chevron ">" ("JOIN THE CLUB >", "SELL LIQUID DEATH >").
- **Text links:** "ADD TO CART" is set as bold caps without an underline. Links in legal copy are muted gold and underlined.
- **Labels** are 1–3 words in caps: SHOP NOW, LEARN MORE, LEARN HOW, WATCH VIDEO, HELL YES, JOIN THE CLUB, ADD TO CART.

## Imagery

**Product (the workhorse):** photoreal 3D renders of cans, straight-on and centred, on transparent or pure white grounds. They are crisp and evenly lit, with no environment. In hero banners the same renders tilt about 15–25° and float in pairs, slightly overlapping, beaded with condensation droplets, over a flat saturated flood colour with a soft central glow. The cans always show the blackletter wordmark and the gold "melting skull" illustration. The ring of gold foil at the top is part of the look.

**Lifestyle:** shot like gritty editorial or music photography.
- Light: golden-hour or sunset back-light with a warm haze, or night shots with neon and light streaks and visible grain.
- Framing: often first person, a tattooed hand with a gold watch holding the product into the frame against a shallow-focus scene (a horse at a fence, light trails).
- People: casual, tattooed, unpolished.
- Mood: cool, unbothered, slightly menacing, funny on a second look.

**Comedy stills:** deadpan horror gags, such as a model in a gym with fake blood running from her mouth, holding a Blood Zero can. The tone is a straight-faced commercial with one absurd detail. Gore is cartoonish and minimal, never shocking.

**Landscape:** monochrome night-blue mountain forests and rivers with a painterly or sharpened finish (the Mountain Water banner).

**Illustration:** hand-inked, melting, dripping skulls, scythes, snakes, coffins and ribbon banners in a tattoo-flash and metal-merch style. It is usually rendered in gold foil on black, sometimes white on colour.

**What looks wrong:** bright airy lifestyle stock, wellness or yoga clichés, smiling families, flat-lay pastel props, plastic bottles anywhere except as a villain, realistic violence, and cute or cartoon-mascot illustration.

## Voice

Deadpan, metal and horror vocabulary applied to wholesome drinks. It reads as a confident heckle rather than a hard sell, with self-aware jokes about marketing itself.

- **Vocabulary:** murder, death, killer, slaughter, grave, reaper, chainsaw, obituary, guillotine, brainwashed, vampires, plus puns on product names ("Rest In Peach", "Mango Chainsaw", "Killer Merch", "Death's A Beach Chair").
- **Headlines:** short, all caps, often two clipped parallel sentences with full stops.
  - "DEADLY MOUNTAINS. DELICIOUS WATER."
  - "LESS SUGAR.* HUGE FLAVOR."
  - "EASY-DRINKING ENERGY FOR PEOPLE-DRINKING VAMPIRES"
  - "MURDER YOUR THIRST" (the tagline)
- **Punchy questions and invitations:** "WANNA CHEAT ON YOUR OTHER BEVERAGE COMPANY?", "FOR A GOOD TIME CALL:"
- **Body:** plain, conversational sentence case with a twist: "Let us hit you up sometime to make you laugh and shower you with special deals." Even legal copy gets a joke: "agree to be brainwashed by Liquid Death marketing through rare (but hilarious) emails."
- **Activism:** stated flatly as fact: "PLASTIC RECYCLING IS A MYTH. MOST PLASTIC IS SENT TO LANDFILLS. ALUMINUM IS INFINITELY RECYCLABLE."
- **Punctuation:** asterisks for claims and terms ("GET A FREE CHAINSAW*"). It uses full stops in headlines but almost no exclamation marks and no emoji. The brand gets its emphasis from caps, not punctuation.
- **Button labels:** enthusiastic but terse: "HELL YES", "SHOP NOW", "LEARN HOW".

## Header and footer

*Inferred from the site. No Liquid Death email header or footer was available.*

- **Header:** the wordmark is small and left-aligned on the site (about 95px wide at 1440). In email, centre it or set it left at about 140–180px wide, on white (`logo.png`) or black (`logo-dark`). The site nav reads BEVERAGES · MERCH · STORE LOCATOR · COUNTRY CLUB · ABOUT (plus TIMEWASTER 5000) in 13–14px condensed caps. If you add a nav row, use 3–4 of these. The site uses no pre-header promo bar.
- **Footer (site pattern):** white ground.
  - "FOR A GOOD TIME CALL:" as a bold condensed caps heading over large black Instagram and TikTok icons. Each icon carries a follower count (7.5M / 7.2M) and "@liquiddeath".
  - Link columns headed INFORMATION (Where To Buy, Earn Skulls, Gift Card Balance, Contact Us) and COMPANY (Country Club, Death To Plastic Bottles, FAQ, About).
  - Small legal line: "© 2026 Liquid Death Mountain Water", with info@liquiddeath.com and the accessibility phone number (888) 980-5384.
  - Terms copy in 11–13px with gold underlined links.
- **Postal address:** not shown on the pages I captured. Get the correct mailing address from the client before sending; email law requires one. Add unsubscribe and preference links in the legal line.

## Assets

| File | What it is / when to use |
|---|---|
| `assets/logo.png` | Blackletter "Liquid Death" wordmark, `#151515` on transparent, 800×204. Use on white or light grounds. |
| `assets/logo.svg` | Vector source of the same wordmark (fill `#151515`). |
| `assets/logo-dark.svg` | The same wordmark recoloured white (`#FFFFFF`) for black grounds. **It is SVG only.** Export a PNG at about 2× display width before use, because most email clients won't render SVG. |
| `assets/product-can-mountain-water-still.png` | White and navy Still Mountain Water can, transparent, 1550×2006. Hero or grid product shot for water. |
| `assets/product-can-mountain-water-sparkling.png` | Black and gold Sparkling Mountain Water can, transparent. The flagship can, and the best "brand" can for generic sends. |
| `assets/product-can-doctor-death.png` | Purple and gold Doctor Death soda-flavoured sparkling water can, transparent. |
| `assets/product-can-mango-chainsaw.png` | Gold and black Mango Chainsaw flavoured sparkling water can, transparent. |
| `assets/product-can-blood-zero-energy.png` | Tall red, purple and white Blood Zero Sparkling Energy can, transparent. Use for energy-line sends. |
| `assets/banner-four-cans-colour-blocks.jpg` | 1500×743 banner of four cans on purple, magenta, green and forest panels over a navy band. It includes baked Amazon promo text, so use it only as a reference for the multi-line look or for a cropped top half. |
| `assets/banner-energy-cans-purple.jpg` | Two tilted energy cans on violet flood, empty left half for a headline. Energy hero. |
| `assets/banner-soda-cans-magenta.jpg` | Doctor Death and Cherry Obituary cans on hot magenta. Soda hero. It has small baked footnote text at the bottom right, so crop it off or keep the claim. |
| `assets/banner-tea-cans-green.jpg` | Rest In Peach and Dead Billionaire tea cans on acid green. Iced tea hero. It has a baked footnote at the bottom right. |
| `assets/banner-mountain-water-forest-night.jpg` | Still and sparkling water cans over a night-blue mountain river. Water hero. |
| `assets/lifestyle-slaughter-bottle-horse.png` | First-person hand holding the black Slaughter Bottle by a horse at sunset. Merch or sustainability lifestyle image. |
| `assets/lifestyle-flasket-neon.jpg` | Hand holding the silver coffin Flasket against orange neon light trails. Merch or nightlife mood. |
| `assets/graphic-country-club-badge.jpg` | Gold skull, scythes and "Country Club" ribbon on black, 648×363, cropped from a site screenshot. Use for loyalty-club sections at no more than about 320px wide. |
| `assets/graphic-death-peddlers-badge.jpg` | Gold circular "Death Peddlers United" seal on black, 648×363, screenshot crop. Use for wholesale or "sell Liquid Death" content at no more than about 320px wide. |
| `assets/graphic-death-to-plastic-bottles.jpg` | Gold blackletter "Death to Plastic Bottles" lockup on black, 150×140. It is a screenshot crop at low resolution, so use it at no more than about 75px wide or ask the client for the vector. |
| `assets/graphic-melting-skull-gold.jpg` | Gold melting-skull icon on black, 125×100, cropped from the signup modal. **This is a thumbnail only.** Use it at no more than about 60px wide, or ask the client for the source art. A larger version of the same skull appears on every can. |
