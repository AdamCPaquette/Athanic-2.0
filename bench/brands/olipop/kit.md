# OLIPOP — Email Brand Kit

All measurements are in CSS pixels on a 600px email. The reference tiles are 1200px wide (2×), so I halved every distance measured on them. Colours were measured with `athanic palette` on flat crops of the reference emails and the website.

---

## Essence

OLIPOP is a prebiotic soda: 2–5g sugar, 6–9g plant fiber, and "A new kind of soda.™" It looks like a 1970s soda fountain run by a friend with a good sense of humour. There is a heavy, curvy retro serif, a deep bottle-green that anchors everything, and a candy box of flavour colours taken straight from the cans. The tone is warm and a bit goofy, never clinical. The health message ("Supports Digestive Health", fiber stats) is there, but it always sits behind fun, summer, friends and flavour. Emails are bold, flat, saturated and cheerful. They behave like a run of colourful posters stacked one on top of the next.

---

## Colour

The system has one constant and many rotating colours. **Deep OLIPOP green carries the brand in every email.** It is used for the logo, headline type, the dark footer band and the most common dark button. Around it, each campaign picks two or three **flavour colours** taken from the cans being promoted, and uses them as full-width grounds, card fills and buttons.

### Core (every email)

| Hex | Name | Role | Coverage |
|---|---|---|---|
| `#034537` | OLIPOP Green | Logo, nav links, headlines on light grounds, the dark footer-link band, dark pill buttons, the darkest section ground. The site's text colour is the same family (`#14433D`, `#034638`). | 10–25% of every email: the footer band alone is ~200px tall |
| `#FFFFFF` | White | Header band (logo and nav) and footer lockup band. Header and footer are always on pure white, never cream. | ~15% |
| `#FFF6EA` / `#FCF5EF` | Cream | Headline text reversed out of colour or photography (measured `#FBFDED` on the sky photo; the site's h3 is `#FFF6EA`). Also used for stat cards on dark green (`#FCF5EF`). | Text plus occasional cards |

### Secondary greens

| Hex | Role |
|---|---|
| `#006953` | Mid green. A section ground one step lighter than OLIPOP Green; ref-3 stacks it directly above `#034537` for a tonal step. Carries cream headlines and white body. |
| `#018168` | The website's footer green. Fine as an alternative mid green; not seen in emails. |
| `#7FBD5A` | Leaf green. A full-bleed section ground and a pill-button fill. Text on it is OLIPOP Green. |
| `#E3EED0` | Pale lime. Card fill (for Watermelon Lime). |
| `#B5F175` | Electric lime. The website's announcement bar and promo button fill. Not seen in emails; use sparingly for sale moments. |

### Flavour palette (rotate per campaign)

Each of these was used either as a ground or as a button in the references.

| Hex | Measured from | Typical role |
|---|---|---|
| `#F19296` | Watermelon pink ground (ref-1) | Full-width section ground behind cards |
| `#CAE6E9` | Tropical Punch pale aqua card | Card fill |
| `#E64950` | Watermelon red button | Pill button; OLIPOP Green label |
| `#FFD0B6` | Orange peach card | Card fill |
| `#FF863D` | Orange button | Pill button; OLIPOP Green label |
| `#EF5B2D` | Red-orange button (ref-3) | Pill button; cream/white label, on dark green |
| `#3C93C7` | Summer sky (photo) | Comes from photography; not used as a flat fill |
| `#FFC2C9` | Bubblegum pink ground (ref-2) | Full-width section ground |
| `#E01483` | Hot magenta (ref-2) | Rounded panel fill, accent headline colour, sticker outline |
| `#FF8D6B` | Salmon button (ref-2) | Pill button on magenta, with a dark maroon label |
| `#E988AB` | Strawberry pink ground (ref-3) | Seamless product-photo ground |
| `#FFB8B4` | Site "real ingredients" pink | Section ground |
| `#E0003C`-ish | Site Black Friday red | Promo ground. Estimated from the site screenshot, not measured. |

### Text on flavour grounds

- On mid-tone pinks, peaches, limes and aquas, text is **OLIPOP Green `#034537`**.
- On bubblegum pink (ref-2) the body is a **deep maroon, roughly `#55180F`**. This is from antialiased text, so treat it as approximate. It pairs with magenta headlines. Use maroon only on pink grounds.
- On photography, saturated magenta or dark green, text is **cream `#FFF6EA` or white**.

### Utility

- `#B6B6B6`: social icons in the footer.
- Legal text is mid grey, about `#555`–`#666` (thin text, so approximate). The "Unsubscribe" link is underlined in a muted blue-teal, about `#2A7AA0` (estimated).

### Combinations the brand actually uses

- Sky-blue photo + cream headline + leaf-green button with green label.
- Watermelon-pink ground carrying aqua / pale-lime / peach cards, each with a matching red / green / orange button.
- Leaf green `#7FBD5A` + OLIPOP Green type + OLIPOP Green button with white label.
- Bubblegum pink + magenta headline + maroon body + magenta panel + salmon button.
- Strawberry pink + green headline → mid green + cream → OLIPOP Green + cream cards → orange button.

Never use more than one "temperature" family per email: summer, berry or holiday. Black and neutral greys never appear outside the legal line.

---

## Typography

### Faces

| Role | Real face (site `page.json`) | Closest Google Font | Fallback stack |
|---|---|---|---|
| Display / headlines | **WindsorEF** (Windsor, heavy weight 800–900) | **Fraunces** 900, optical size high, SOFT 100, WONK 0. **Caprasimo** is a second choice if you want it rounder. | `'Fraunces', 'Cooper Black', Georgia, 'Times New Roman', serif` |
| Body, nav, buttons, tagline | **Ano** (geometric sans, Regular 400 and Bold 700) | **Figtree** (400 / 600 / 700). It has the same friendly geometric skeleton and a double-storey *a*. | `'Figtree', 'Helvetica Neue', Helvetica, Arial, sans-serif` |
| Legal footer | Arial/Helvetica (live text) | none needed | `Helvetica, Arial, sans-serif` |

Windsor is the brand's voice: chunky bracketed serifs, a very large x-height, tight setting and bouncy curves. It also appears on every can as the flavour name. Do not substitute a thin or high-contrast serif such as Playfair or Didot; it reads wrong immediately.

### Habits by role

- **Hero headline (Windsor):** about 52–60px on a 600px email, line height about 1.0–1.05, tracking normal to slightly tight. Two lines, centred, filling about 80% of the width. Title Case in summer/promo sends ("Time for Some Summer Lovin'", "A Year to Remember"). Sentence case in story-led sends ("A sweet surprise"). Cream on photography; OLIPOP Green on light grounds.
- **Section headline (Windsor):** 30–36px, line height about 1.05, 2–3 short lines, centred. ("Keep It Chill", "Of course, the highlight of it all was you, OLIPOP fam.")
- **Card headline (Windsor):** about 30–32px, stacked 2–3 lines of 1–3 words each, centred inside its half of the card.
- **Stat numerals (Windsor):** about 55px, OLIPOP Green on cream cards ("12.8M", "3.4M", "~26K"), with a single line of body text underneath.
- **Accent subhead:** Windsor about 28–30px in the accent colour (magenta in ref-2: "But we've already said too much."). Used mid-email as a punchline.
- **Body (Ano):** about 19–20px with line height about 1.35 (26px). Regular weight, centred, measure about 380–400px (narrower than the headline). Paragraphs run 2–3 lines. Emphasis uses Ano Bold at the same size (e.g. "**SWEET** to **833-765-0935**").
- **Nav links (Ano Bold/Medium):** about 18px, OLIPOP Green, Title Case, three links spread across the width.
- **Button labels (Ano Medium/Bold):** about 19–20px, ALL CAPS, tracked wide (about +0.12em).
- **Footer tagline:** "A new kind of soda.™" in Ano Bold about 30px, OLIPOP Green.
- **Footer links:** Ano Regular about 20px, white on OLIPOP Green, Title Case followed by " >".

### Live text vs baked images

In the references, nearly everything above the legal footer renders in Windsor and Ano. Those are custom fonts that email clients rarely load, so these emails are almost certainly sliced images, including the body paragraphs, buttons and the footer link band. Only the unsubscribe line and postal address are clearly live HTML (they render in Arial). The product cards in ref-1 and the "A sweet surprise" sticker in ref-2 are certainly baked.

For new work, bake hero headlines, sticker-style display type and card modules. Set body copy, buttons and footer links as live text in Figtree with the fallback stack above, matching the sizes listed here. Live text that copies the look is better than an all-image email, but the headline must stay Windsor-style, so bake it if a live web font can't be guaranteed.

---

## Composition

- **Width:** 600px, single column, everything centred. There are no multi-column product grids in the references. The one two-column pattern is the side-by-side card (text half / can half).
- **How sections meet:** **always by a flat, hard colour change across the full width.** No rules, gradients, wavy dividers, drop shadows or overlaps between sections. The website uses a wavy edge above its footer; the emails do not. Hero photographs run **full bleed** edge to edge with no frame.
- **Rhythm:** a typical send is white header → full-bleed hero (photo or illustration, headline on top) → one or two coloured content bands → white logo/tagline band → OLIPOP Green link band → white legal block. Inside a band, vertical padding is about 40–50px top and bottom. Headline to body is about 16–20px; body to button is about 24px.
- **Rounded cards:** the signature module. On a coloured ground, cards are about 492px wide (about 54px side margins), corner radius about 20px, and about 45px apart. Each card has its own pale flavour fill, a Windsor headline and a pill button on one half, and a tilted can (about 10–15°) on the other half. **The can is cropped by the card's bottom edge, as if rising out of it.** Cards alternate text-left / text-right down the email. The same rounded-panel shape is reused for callouts: a magenta sign-up panel (ref-2) and cream stat cards on dark green (ref-3).
- **Density:** generous but not airy. Each band carries one idea (headline, 2–3 lines of copy, one button), and copy never exceeds about 3 lines per block.
- **Alignment:** centred, without exception, for headlines, body, buttons and footer.
- **Image/text interplay:** headlines sit directly on the hero photo's open sky or seamless coloured backdrop, top-centred, with no scrim or box behind them. The product sits in the lower half of the hero, often rising from the bottom edge.
- **Signature moves:** flavour-matched colour blocking; tilted, condensation-beaded cans; can photos cropped by a card edge; a chunky Windsor headline in cream or green; pill buttons in a flavour colour; occasional "sticker" type (white Windsor with a thick magenta outline, ref-2); playful illustration or mockup heroes (a phone lock screen with an OLIPOP text notification).
- **Never:** left-aligned editorial layouts, thin hairline rules, black or grey grounds, square-cornered buttons or cards, stock-photo people posing, dense product grids with prices, or more than about three lines of copy in a block.

---

## Buttons and links

- **Shape:** a full pill, radius equal to half the height.
- **Size:** hero/section CTA about 250×65px; in-card CTA about 187×52px; the ref-3 CTA is about 268×66px. Centred under the copy (or centred within the card's text half).
- **Fill/label pairs used:**
  - `#7FBD5A` leaf green / `#034537` label
  - `#034537` OLIPOP Green / white label
  - `#E64950` red / `#034537` label
  - `#FF863D` orange / `#034537` label
  - `#EF5B2D` red-orange / cream label
  - `#FF8D6B` salmon / maroon label (`#55180F`-ish)
- **Label:** ALL CAPS, Ano Medium/Bold about 19–20px, letter-spacing about 0.12em. Two or three words: SHOP NOW, STOCK UP, TEXT TO SIGN UP.
- **No borders, shadows, arrows or icons** inside email buttons.
- **The website differs:** sentence-case labels ("Shop 50% Off", "Find Your Flavor"), Ano Bold 16px, no tracking, about 48px tall, mostly OLIPOP Green. In email, stick to the caps style.
- **Text links:** footer links are white Title Case followed by " >". The only underlined link is "Unsubscribe".

---

## Imagery

**Product photography is the backbone.** The cans are always shown:

- **Ice-cold.** Heavy condensation beads cover every can and glass.
- **Tilted and dynamic.** Cans are held aloft, tilted 10–20°, clinking ("cheers") or rising into frame from the bottom.
- **Flavour-matched.** The background colour is taken from the can: pink for Strawberry Vanilla, aqua for Tropical Punch, pale lime for Watermelon Lime.

Two photographic modes appear:

1. **Studio seamless.** The can (sometimes with a glass of the soda over ice and a fizz of droplets above it) sits on a flat, saturated, flavour-coloured backdrop. Light is soft and even with crisp specular highlights on the can. There are no props beyond a glass or a splash. Ref-3's hero and the site's pour-and-splash shot are this mode.
2. **Sunny outdoor lifestyle.** Hands of diverse friends raise cans against a bright blue sky and palm trees, shot from below. The look is slightly warm and film-like with visible grain and a shallow depth of field (palms blurred). Ref-1's hero is this mode. Faces are rarely shown; hands and cans tell the story.

The site adds a third mode: **surreal scale play**, where a can sits on a giant strawberry against blue sky with oversized leaves (CGI-like, glossy). Use it for flavour launches.

**Illustration** is flat, chunky and sticker-like. Fruit (cherries, grapes, lemon and lime, apple, strawberry with blossom), soda-fountain glasses with striped straws and sparkles use flat fills, minimal shading and a white "die-cut" outline. The ref-2 hero shows the brand will also build playful mockups (a phone lock screen in pink with blurred stilettos, lips, peaches and clouds).

**What looks wrong:** dark, moody or low-key lighting; warm-wood "artisan" tables; cans without condensation; muted or desaturated grading; clinical health imagery (guts, pills, lab glassware); stock models smiling at camera; busy backgrounds that fight the flavour colour.

---

## Voice

Friendly, punny, summery, a little self-deprecating. It sounds like a friend texting you, not a wellness brand lecturing you. OLIPOP is always written in **ALL CAPS** in copy.

- **Headlines** are short, rhythmic and often borrow a song lyric or idiom: "Time for Some Summer Lovin'", "Stay Too Refreshed To Be Stressed", "Sip Some Vacation Vibes", "Sip Some Sunshine", "Keep It Chill", "A Year to Remember", "A sweet surprise". Promo headlines use Title Case; storytelling ones may use sentence case.
- **Body** is chatty, with em dashes (no spaces), parenthetical asides and winks: "Grab a friend, crack open a pop, and enjoy—because the best way to beat the heat is with OLIPOP and good company." "(hint, hint)", "whip out your giant flip phone (hint again!)", "(err hand and soda)", "that'd be kinda lonely."
- **Vocabulary:** pop, sip, stock up, fam, fave, cheersed, vibes, good times, flavor drops, first dibs. American spelling (flavor, fiber).
- **Stats** are proud but plain: "12.8M pounds of sugar removed from the American Diet".
- **Buttons** are imperative and 2–3 words: SHOP NOW, STOCK UP, TEXT TO SIGN UP.
- **Punctuation:** curly apostrophes, exclamation marks used sparingly (at most one per email), no emoji in body copy (one 😍 appears inside the mocked phone notification image).

---

## Header and footer

**Header (identical in all three references), on white:**
- The arched OLIPOP wordmark, centred, about 150px wide, with about 30–35px of white above it.
- About 25px below it, a single row of three nav links in Ano Bold about 18px, OLIPOP Green, evenly spread: **Shop Our Flavors · Store Locator · Subscribe & Save** (the ampersand is in the brand's style).
- About 30px of white below the nav, then the hero starts with a hard edge. Total header height is about 160–180px.

**Footer (identical in all three):**
1. **White band** (about 245px): the arched wordmark centred (about 150px wide), then "A new kind of soda.™" in Ano Bold about 30px, OLIPOP Green, about 30px below.
2. **OLIPOP Green `#034537` band** (about 200px): three centred stacked links in white Ano about 20px, about 56px apart: **Find Your Flavor > · Store Locator > · Ingredients >**.
3. **White band:** four grey (`#B6B6B6`) outline social icons about 20px, about 22px apart: Instagram, Twitter/X, Facebook, Pinterest. Below them, live Arial text about 11px grey, centred: "No longer want to receive these emails? Unsubscribe." (only "Unsubscribe" is underlined), then "OLIPOP 360 Grand Ave #259 Oakland, CA 94610". About 30px of white below.

The website's social set is larger (Instagram, TikTok, Facebook, LinkedIn, Pinterest, X, YouTube). The emails use only the four above. Confirm with the client whether to add TikTok.

---

## Assets

| File | What it shows | When to use |
|---|---|---|
| `assets/logo.png` | Arched OLIPOP wordmark with ®, OLIPOP Green `#034738`, transparent PNG, 560×218. Clean file from the website. | Header and footer logo on white or light flavour grounds. Display at about 150px wide. **No light/reversed version was available.** The emails never put the logo on a dark ground; if you need one, ask the client for a cream version rather than recolouring this file. |
| `assets/logo-lockup-tagline.png` | Wordmark above "A new kind of soda.™", cropped from a reference email footer (670×290, on white, 2× scale). | Footer sign-off band on white. Opaque white background, so use it only on white. |
| `assets/product-crisp-apple-can.png` | Crisp Apple can (pale yellow, red apple), front-on with condensation, transparent, 1156×1520. | Product cards, flavour features. |
| `assets/product-vintage-cola-can.png` | Vintage Cola can (white, red-orange bottles with striped straws), transparent, 1333×1754. | Cola / classics features. |
| `assets/product-classic-root-beer-can.png` | Classic Root Beer can (blush, orange mugs clinking), transparent, 1156×1520. | Classics, "cheers" moments. |
| `assets/product-classic-grape-can.png` | Classic Grape can (lilac, purple grapes), transparent, 1156×1520. | Flavour features; pairs with lilac/purple grounds. |
| `assets/product-shirley-temple-can.png` | Shirley Temple can (hot pink 6g-fiber line, cocktail umbrella and cherry, script name), transparent, 1156×1520. | 6g line / pink-themed sends; pairs with the `#E01483` magenta family. |
| `assets/product-pomegranate-sparkle-can.png` | Limited-edition Pomegranate Sparkle can (plum, yeti mascot holding a pomegranate), transparent, 1020×1350. | Winter/holiday and limited-edition sends. |
| `assets/product-tropical-punch-can.png` | Tropical Punch can (pale aqua, palms and sunset), transparent, 480×631 (lower resolution; keep at or under 240px wide). | Summer sends; matches the `#CAE6E9` card. |
| `assets/product-watermelon-lime-can.png` | Watermelon Lime can (pale green, watermelon slice and lime), transparent, 480×631 (keep at or under 240px wide). | Summer sends; matches the `#E3EED0` card. |
| `assets/product-strawberry-vanilla-12pack.png` | Strawberry Vanilla can beside a green "9g Fiber / 12 Pack" case, transparent, 1600×1600. | Stock-up / subscription / bundle offers. |
| `assets/product-classic-soda-variety-pack.png` | Four 6g-line cans in a 2×2 grid (cola, root beer, cream soda, ginger ale), transparent, 480×631. | Variety-pack promotions; small use only. |
| `assets/lifestyle-pour-splash-peach-ground.png` | Strawberry Vanilla can pouring into a glass with a big amber splash on a flat peach ground, 620×620. | Refreshment/taste moments; the ground is close to `#FFB8B4`, so it sits well in a peach or pink band. |
| `assets/lifestyle-strawberry-vanilla-giant-fruit.jpg` | Strawberry Vanilla can standing on a giant strawberry against blue sky with oversized leaves, 1200×736. | Full-bleed hero for flavour launches or "real fruit" messaging. |

**Not included:** the fruit sticker illustrations (cherries, grapes, lemon/lime, apple, strawberry, float glasses) and confetti dots on the website load as CSS backgrounds and could not be captured cleanly. Request them from the client if a send needs them. The ref-1 hero (hands raising cans against palms) and the ref-2 phone mockup are campaign-specific and were not available as clean files.
