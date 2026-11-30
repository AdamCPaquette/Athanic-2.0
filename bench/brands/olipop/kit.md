# OLIPOP — Email Brand Kit

> **Read this first: there are no OLIPOP reference emails here.** The three files in `refs/` belong to other brands. `ref-1` and `ref-2` are the same Herman Miller Gaming email, byte for byte. `ref-3` is a Spanish-language email from Alpine, the car maker. None of their colours, type, layout or voice went into this kit. Everything below comes from drinkolipop.com, captured 30 Nov 2026: the home page, the `/collections/all` shop page and the Vintage Cola product page, during the brand's Black Friday "50% off sitewide" sale.
>
> Where I translate website habits into email sizes, I say so. Where I could not see something, such as the email header, the email footer's postal address, or a cream version of the logo, I say that too. Before you lock a design system, ask the client for two or three real OLIPOP sends and check this kit against them.

---

## Essence

OLIPOP sells prebiotic "healthy soda": 2–5g of sugar, 6g or 9g of plant fibre, and about 20 flavours named after soda-fountain classics (Vintage Cola, Classic Root Beer, Shirley Temple, Cream Soda). It dresses like a 1950s soda shop drawn by a modern illustrator. Heavy, friendly vintage serif headlines, flat sticker-style fruit illustrations, saturated candy colours on a warm cream ground, and a deep bottle-green that anchors everything. The tone is cheerful, a little cheeky and never clinical. The science (OLISMART®, prebiotics, digestive health) always arrives wrapped in nostalgia and fun. Think fizzy, sunny and generous, not wellness-minimal and not sporty.

---

## Colour

All values were measured with `athanic palette` from flat areas of the site screenshots and images. Body-text colours come from `page.json`.

### Core (on every page)

| Role | Hex | Where it appears | Share of a typical layout |
|---|---|---|---|
| **Cream ground** | `#FEF6E9` | Default page background behind product grids, section heads and the "Available in stores" block. Headline cream on dark grounds is almost identical: `#FFF6EA`. | **~45–55%.** This is the canvas. Not white. |
| **Bottle green, text and primary buttons** | `#14433C` | All headings and body copy on light grounds (`page.json` body is `rgb(20,67,61)`), every primary pill button, icons. | Most text, plus about 5% as button fills. |
| **Logo green** | `#034738` | The logo artwork. Treat it as the same green as above; the difference is not visible at email sizes. | Logo only. |
| **Brand green, a ground** | `#008067` | Footer ground, the confetti testimonial band, "Sale" starburst badges (`#057C65` measured, the same colour after JPEG). | **~15–20%.** Usually one full-width band plus the footer. |

### Accents (used one or two at a time, never all at once)

| Hex | Role seen on site |
|---|---|
| `#B5F175` lime | Announcement bar ground. Button fill when the button sits on a red or dark ground (hero "Shop 50% Off"). Dark-green text on top. |
| `#FDFE7C` lemon yellow | Footer "Subscribe" button. `#FEFF7D` is the starburst "9g fiber" / "6g fiber" badges baked into lifestyle photos. Dark-green text on top. |
| `#E0003C` cherry red | Campaign hero panel ground (Black Friday). Cream headline and lime button on top. |
| `#FFB8B4` soft pink | Full-width "Made with real ingredients" band. Dark-green headline on top. |
| `#FFDCDA` blush | Product-page ground for Vintage Cola, tinted to the flavour. |
| `#FF928F` salmon | Product-page lower band, with a wavy top edge. |
| `#093128` deep pine | Night-sky ground of the seasonal hero illustration. |
| `#85D5C8` mint | Snow and hills in the seasonal illustration. |
| `#5AB2FF` sky blue | Not a flat UI colour. It is the clear-sky backdrop in nearly all lifestyle photography. |

### Combinations the site actually uses

- Bottle-green text on cream. This is the default for almost everything.
- Cream Windsor headline on cherry red, with a lime pill button that has dark-green text.
- Cream Windsor headline on brand green `#008067`, with confetti dots.
- Dark-green headline on soft pink, with a bottle-green pill button that has cream text.
- Footer: cream text and white icons on brand green, with a yellow subscribe pill.
- Flavour tinting: a product's section takes a pale tint of that can's colour (Vintage Cola → blush and salmon). I only captured one product page, so treat the pairing as a pattern rather than a fixed table. If you need it, pick the pale tint from the can artwork.

**Never** use pure black text or a pure white page ground. Never use grey UI, gradients on flat panels, or neon or metallic effects. Black appears only as the thin outline on confetti and illustration strokes.

---

## Typography

The site loads two brand families: **Windsor** (served as `WindsorEF`, weights 800/900) and **Ano** (regular, bold, 900). `page.json` also lists Inter, Instrument Serif and Maison Neue Extended, but none of them loaded on the pages I captured. They are probably third-party widgets. Do not use them.

| Role | Real face | Google Fonts substitute + stack | Habits seen on site |
|---|---|---|---|
| **Display / hero headline** | Windsor, heaviest weight (WindsorEF 900) | **Fraunces** 900, with `SOFT 100` and `opsz 144` if you can set axes. Second choice: **Caprasimo**. Stack: `'Windsor', 'Fraunces', 'Cooper Black', Georgia, serif` | Sentence case ("Last call for 50% off"). Very tight leading, about 1.0–1.05. Normal tracking. Centred. On a 1440px page the hero headline is about 64px, roughly 4.5% of page width. **On a 600px email that is about 40–48px.** Cream on colour grounds, bottle green on light grounds. |
| **Section headings** | Windsor 800 (`h3` = 48px on desktop) | Same as above | Sentence case ("Shop by fiber line", "Available in stores", "Made with real ingredients"). Usually centred, left-aligned only inside split layouts. **On an email, about 28–34px.** Line height about 1.1. Product names under images are also Windsor, at about 26px on desktop (**about 20–22px in email**). |
| **Body** | Ano Regular, which renders light and airy | **Outfit** 300/400. Alternatives: **Lexend**, **Urbanist**. Stack: `'Ano', 'Outfit', 'Helvetica Neue', Arial, sans-serif` | 16–18px on desktop with line height about 1.6, which is generous. Sentence case, centred under centred heads. Key facts go in **bold** inline ("**50% off sitewide**"). **In email: 16px, line height 24–26px**, never below 14px. |
| **Labels / meta** | Ano Regular | Outfit 400 | Small, about 14px, plain, sentence or title case: "9g Fiber" above the product name, "Keep refrigerated ❄". No all-caps eyebrow habit on site. The only tracked caps are on baked-in graphics ("FIBER", "SUGAR", "KEEP REFRIGERATED" pill). |
| **Buttons** | Ano Bold, 16px (`page.json` button weight 700) | Outfit 600 | Title Case ("Shop 50% Off", "Find Your Flavor", "Shop 9g Fiber"). No tracking, never all caps. |
| **Nav / footer links** | Ano Regular | Outfit 400 | 16px, sentence/title case, no underline in footer columns. Underlined inline links ("Shop Now", "Find in Store"). |

**Live text vs. baked images on the site.** Headings, body, buttons, product names and prices are all live HTML text. Text baked into images includes:
- the seasonal hero illustration ("50% off sitewide" in Windsor with a lime fill and dark outline, plus a "BLACK FRIDAY SALE" red starburst);
- the "9g fiber" / "6g fiber" yellow starbursts on lifestyle photos;
- product-page infographic cards ("A feel good soda that supports digestive health.", "Science backed:");
- can artwork.

For email, set Windsor headlines as live text with the Fraunces fallback where you can. Bake them into images only for the hero or a key promo, where the exact Windsor shapes matter. Expect about 30–40% of an email's area to be image (photography plus illustrated promo panels) and the rest live text on flat colour. This is an estimate taken from the site, not measured from emails.

---

## Composition

Proportions here are taken from the site (1440px viewport) and halved for a 600px email.

- **Width and margins.** Build at 600px. The site keeps content inside about 50–70px side gutters on 1440px. On email that is a **24–32px inner margin**, with full-bleed colour bands and photos running edge to edge.
- **How sections meet.** Mostly **flat colour changes**: cream → sky photo → brand green → cream → pink → cream → green footer. There are no hairline rules between sections. The signature exception is the **wavy edge**: a soft, low-amplitude wave where cream meets the green footer, and where blush meets salmon on the product page. Build it as an image strip, about 600×24px, in the two colours.
- **Rhythm and density.** Airy. Section padding is about 100px top and bottom on desktop, so **about 48–56px in email**. Headings sit about 24px above body copy in email (about 50px on desktop). Buttons sit about 24px below body. One idea per band.
- **Alignment.** Centre-aligned by default: headline, short paragraph, single button stacked down the middle. Left alignment is reserved for split blocks (ingredients band, footer).
- **Split hero.** The campaign hero is a 50/50 split. One side is a flat colour panel with a centred headline, a 2–3-line paragraph and a button. The other side is a full-bleed illustration or photo. On email, stack it: image first, then the colour panel, or keep it side by side only on desktop.
- **Product grids.** Can cut-outs float on cream with no card or border. The label "9g Fiber" (small) sits over the product name (Windsor-adjacent bold Ano on the grid, Windsor on feature cards). A green 12-point starburst "Sale" badge overlaps the can's upper-right shoulder. The site uses 4 across on desktop; **use 2 across in email** (3 at most).
- **Feature cards.** Square lifestyle photos with **rounded corners, about 16px desktop / 8–12px email**. Below each: a centred Windsor title, 2 lines of light body and a pill button. Often in pairs (9g line / 6g line).
- **Signature moves:**
  - starburst badges: the green "Sale" badge and the yellow fibre-count badge;
  - die-cut sticker fruit illustrations with a white keyline, scattered around a centred message;
  - outlined confetti dots and stars on brand green;
  - the arched OLIPOP wordmark;
  - big sentence-case Windsor quotes from customers on green ("It's gently sweet and creamy, and almost drinks like a dessert.");
  - cans photographed sweating with condensation.
- **Never:** dark or black email grounds, thin hairline grids, all-caps headlines, condensed or techy fonts, sharp square image corners on feature photos, dense multi-column text, or stock photos of people looking at phones.

---

## Buttons and links

- **Shape:** full pill (`border-radius: 100px`). No outline or ghost buttons in marketing sections. Outlined pills appear only in UI (cookie "Customize", pack selector).
- **Size on site:** about 48px tall, with about 30–40px horizontal padding, so 180–230px wide. **Email:** 44–48px tall, min 180px wide, 16px label.
- **Primary:** bottle-green fill `#14433C`, cream/white label `#FEF6E9`, Ano Bold / Outfit 600.
- **On red or dark grounds:** lime fill `#B5F175` with a bottle-green label.
- **Signup / secondary on green:** lemon fill `#FDFE7C` with a bottle-green label.
- **Labels:** Title Case and short, usually verb + object: "Shop 50% Off", "Find Your Flavor", "Shop 9g Fiber", "What's in OLIPOP?", "Find In Store", "Subscribe".
- **Text links:** same colour as the surrounding text, underlined ("Shop Now", "Find in Store", "6g fiber"). No separate link blue.

---

## Imagery

**Product cut-outs.** Front-on 12oz cans on transparent ground. They are cold and beaded with condensation, top lid slightly visible, with a soft contact shadow. Each flavour has its own colour field and a flat, retro illustration: clinking bottles, an apple, root-beer mugs, a cocktail umbrella. The cans carry the colour, so let them sit on cream.

**Lifestyle / hero photography.**
- *Subject and setting:* one can beside a tall ribbed glass of the poured drink, packed with ice, with a candy-striped paper straw. The setting is a surreal oversized-ingredient set: giant glistening blackberries, a strawberry "surface" with seeds, giant leaves, or a red-and-white striped awning.
- *Background:* almost always a **clear cerulean sky with soft white clouds** (`#5AB2FF` area).
- *Light:* bright, hard daylight from front-left, crisp highlights, wet surfaces.
- *Colour:* fully saturated primaries (red, purple and blue), no filter, no grain.
- *Framing:* square or 4:5, product centred at mid-height and shot from slightly below so it feels heroic. Generous sky above for a headline.
- *Mood:* sunny, playful, a bit pop-surreal.

A row of cans on giant ice cubes against sky is another hero format.

**Illustration.**
- *Flat vector, sticker style:* bold shapes, 2–3 tones per object, a small white highlight and a thick white die-cut outline. Subjects are fruit (cherries, grapes, lemon and lime, apple, strawberry), fountain drinks and seasonal scenes (snowy basket of cans).
- *Hand-inked botanical spot illustrations* for ingredients (chicory, cassava, calendula, nopal), with black line and flat colour fill.
- *Confetti:* small circles and five-point stars with a black outline in yellow, pink, sky, orange, lilac and mint.

**What looks wrong:**
- moody or dark-lit drinks;
- cocktail-bar or nightlife settings;
- muted Scandinavian palettes and beige-on-beige;
- gym or fitness imagery;
- clinical lab or "gut-health diagram" visuals;
- 3D-rendered or glossy gradient illustration;
- people as the main subject (the site shows no people at all);
- glass bottles (OLIPOP is cans).

---

## Voice

Warm, chatty and a little wink-y. It is confident about the health story without lecturing. It speaks to "you" and uses contractions and everyday idioms.

- **Headlines:** short, sentence case, often a playful hook. *"Last call for 50% off"*, *"Why OLIPOP?"*, *"Shop by fiber line"*, *"Made with real ingredients"*, *"Where'd all the OLIPOP go?"*
- **Body:** one or two sentences, usually ending with a joke or kicker. *"It's your last chance to save on our biggest sale ever: 50% off sitewide on 2 or more cases ends soon. That fridge won't fill itself..."* Or: *"Looks like your cart is empty—time to fill it up with your go-to flavors to keep things fizzy and fun!"*
- **Product copy:** sensory and nostalgic. *"A remix on the classic with bright citrus & warm caramel."* *"Made for the part of you that loves tradition but craves something new…"*
- **Health claims:** concrete numbers, never vague. *"2–5g of sugar"*, *"9g Fiber"*, *"Up to 30% of your daily fiber\*"*, *"you never have to choose between feeling good and great taste."* Claims carry asterisked footnotes.
- **Mechanics:**
  - **OLIPOP** is always all caps in copy; OLISMART® keeps the ®.
  - The tagline is *"A New Kind of Soda™"*.
  - Use ampersands in names ("Peaches & Cream"), en dashes for ranges ("2–5g"), and "g" attached to the number ("9g").
  - Spelling is American ("flavor", "fiber").
  - Exclamation marks are rare: about one per screen at most. Ellipses are used for comic trailing-off.
- **Buttons:** imperative, Title Case, 2–4 words.

---

## Header and footer

*Seen on the website only. The email versions are unconfirmed.*

- **Announcement bar:** full-width lime `#B5F175` strip about 40px tall on desktop. Centred bold Ano in bottle green, for example "Last chance to save big! 50% off sitewide ends soon. **Shop Now**" (underlined), sometimes with a countdown. In email, a 32–36px lime strip with 13–14px bold text is a faithful translation.
- **Header:** cream ground. The **arched OLIPOP wordmark is centred**, about 105px wide on a 1440px page; **use about 110–130px wide in email**. On site the nav sits on either side: Shop, Learn, Subscribe on the left and Find a store, account and cart on the right. For email, a centred logo plus an optional single row of 3–4 text links (Shop · Learn · Find a Store) in 14px Ano is consistent with the site. I have not seen whether OLIPOP emails carry a nav row.
- **Footer:**
  - brand-green `#008067` ground entered via a **wavy top edge** from cream;
  - cream Windsor line "Sign up to get 15% off your first order" with an email field and lemon "Subscribe" pill;
  - white single-line social icons in this order: Instagram, TikTok, Facebook, LinkedIn, Pinterest, X, YouTube;
  - two link columns headed in Windsor ("Help": FAQ, Fiber Education, Manage Subscriptions, Track Your Order, Contact Us… / "Company": Earn Rewards, Sustainability, OLIPOP Blog…);
  - white **Certified B Corporation** mark;
  - legal line "© 2026 Olipop, Inc. All Rights Reserved" with Terms of Service • Privacy Policy • Do Not Sell My Information, separated by bullets.
- **Postal address:** none is shown on the website. Get the mailing address the brand uses in emails from the client. It is required for CAN-SPAM, so do not invent one. The unsubscribe and preferences wording is also unknown.

---

## Assets

| File | What it shows | When to use |
|---|---|---|
| `assets/logo.png` | Arched OLIPOP® wordmark, bottle green `#034738` on transparent, 560×218 | Email header on cream or any light ground. **No light/cream version exists on the site.** For dark or green grounds, request one from the brand, or recolour this single-colour mark flat to `#FEF6E9`. |
| `assets/lifestyle-vintage-cola-glass-sky.jpg` | Vintage Cola can and iced glass against blue sky on a red-and-white striped surface, 1536² | Hero or feature image; the cleanest lifestyle shot, with no baked badge. |
| `assets/lifestyle-blackberry-vanilla-9g-fiber.jpg` | Blackberry Vanilla can and glass on giant blackberries, sky and leaf behind; yellow "9g fiber" starburst baked in, rounded corners, 1280² | Promoting the 9g (refrigerated) fibre line. |
| `assets/lifestyle-strawberry-vanilla-6g-fiber.jpg` | Strawberry Vanilla can and glass on a giant strawberry surface; "6g fiber" starburst baked in, rounded corners, 1278² | Promoting the 6g (shelf-stable) line; pairs with the image above. |
| `assets/product-can-vintage-cola.png` | Vintage Cola can cut-out, transparent, 1333×1754 | Product grids, hero can on a colour panel. |
| `assets/product-can-crisp-apple.png` | Crisp Apple can cut-out, transparent | Product grids; yellow/red accent. |
| `assets/product-can-classic-root-beer.png` | Classic Root Beer can cut-out, transparent | Product grids, nostalgia stories. |
| `assets/product-can-cherry-cola.png` | Cherry Cola can cut-out, transparent | Product grids; strong red accent. |
| `assets/product-can-shirley-temple-6g.png` | Shirley Temple can (new 6g design, magenta with script name), transparent | 6g line and new-design stories. |
| `assets/product-can-pomegranate-sparkle-limited.png` | Pomegranate Sparkle Limited Edition can with yeti character, transparent | Seasonal / winter / limited-edition sends. |
| `assets/product-vintage-cola-12-pack.png` | Single can plus a 12-pack case with "9g Fiber / 12 Pack" band, transparent, 2000² | Bundle, pack or price messaging. |
| `assets/graphic-ingredients-botanicals-card.png` | "Science backed" infographic: green header, cream body, hand-drawn fibre and botanical illustrations | Education or ingredient sections. Use whole, or crop single botanicals as spot art. |
| `assets/graphic-confetti-on-green.jpg` | Brand-green `#008067` field with outlined confetti dots and stars at the edges, 1944×775 | Background for a quote, testimonial or offer band with centred cream Windsor text. |
| `assets/graphic-sticker-apple.jpg` | Die-cut apple sticker illustration on cream, 160×195 (cropped from a screen capture, so small) | Small decorative scatter on cream sections only. Ask the brand for vector originals for anything larger. |
| `assets/graphic-sticker-lemon-lime.jpg` | Die-cut lemon and lime sticker on cream, 200×208 (screen-capture crop) | Same as above. |

*Not obtained:* cream/white logo; vector fruit sticker set; the wave-divider artwork; the starburst badge shapes as standalone files; the B Corp mark and social icons. Rebuild the wave, starbursts and icons from the specs above, or request them from the brand.
