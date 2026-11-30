# Patagonia — Email Brand Kit

Sources: three sent emails (`refs/ref-1` trail shorts and Web Specials; `refs/ref-2` Patagonia Books *Protest*; `refs/ref-3` rainwear, "Stay Out, Stay Dry"), plus patagonia.com captured 30 Nov 2026 (home, Gift Guide, Stories). On the day of capture, the shop, collection and product pages showed a maintenance screen. Because of that, the product imagery in `assets/` comes from editorial and campaign images, not from catalogue cutouts.

All sizes are in CSS pixels on a **600px email**. The reference tiles are 1200px wide, so I halved every measurement taken from them. Treat them as ±2px.

---

## Essence

Patagonia is an outdoor-clothing company that behaves like an environmental publisher. Its emails sell trail shorts and rain shells next to essays, activism and a standing reminder that "Earth is now our only shareholder." It is plain-spoken, confident and a little dry. There is never hype. Products are described by what they do in real weather, and photography shows real people working hard outside. The design is calm and editorial: big centred headlines, flat fields of muted colour, plenty of air, and one clear action per block. Sales get the same restraint as stories. A 50%-off offer is set as quietly as a book launch.

---

## Colour

Patagonia doesn't use one fixed email palette. Each campaign picks **one muted ground colour** and pairs it with **one ink colour**, then adds photography. Black and white stay constant around that pair: a black top bar and a white footer. Every hex below was measured from the emails or the site.

### Constants (every email)

| Hex | Role | Coverage |
|---|---|---|
| `#000000` | Top promo bar ground. Primary button fill in the Books/activism style. Headline ink on cream. | Top bar 35px. Up to ~10% in the activism style |
| `#FFFFFF` | Footer ground (always white, even when the body is coloured). Text and logo on photos and dark grounds. | Footer is ~12–20% of each email |
| `#999999` (measured `#989898`) | All footer text: photo captions, legal copy, address, preference links | Footer only |

### Campaign grounds, each with the ink it was paired with

| Ground | Ink on it | Seen in | Coverage |
|---|---|---|---|
| **Slate navy `#2B3C4E`** | White text; white buttons with navy labels | ref-1 product/performance email | ~55% (the whole body behind inset cards) |
| **Sage `#A7C0BC`** (cards fade slightly darker toward the bottom, to about `#8FA6A3`) | White product names and bullets. Story text in slate navy `#283A48`/`#2B3C4E` | ref-1 product cards and story panel, inset on the navy | ~15% |
| **Cream `#F6F0E0`** | Black `#000000` text, black buttons, 1px black hairline frames | ref-2 Books/activism | ~80% |
| **Warm stone `#E5E2D9`** | Patagonia blue `#0B589C` for headline, body, eyebrow and button outlines | ref-3 rainwear | ~55% |
| **Patagonia blue `#0B589C`** | White serif headline, white body, white outline pill | ref-3 story card | ~6% |
| **Cobalt `#1A2C78` + butter cream `#F4EBCE`** | Cream type on cobalt, cobalt label on a cream button | ref-1 "Web Specials" promo block, with the mountain-skyline graphic | ~10% |

### Site accents (seen on patagonia.com, not yet in these emails)

- Teal `#0096AF` (Gift Guide hero panel, white type)
- Coral orange `#ED7A55`, with a subtle paper texture (sale hero, black type)
- Pale product-tile ground `#F3F4EF`, and a cool grey band `#E5E9EA`

These are good candidates for a seasonal ground. Use them the same way as the email grounds: one per email, as a flat field.

### Combinations

- Use one ground per email. The only extra colour is an inset panel in a related tone: sage inside navy, a blue card on stone, a cobalt/cream promo inside navy.
- Pick type colour from the ground: white on dark grounds; navy, blue or black on light ones. Text stays one colour within a section. Don't pick out words in an accent colour.
- Pastel-on-pastel never appears. Neither do gradients as backgrounds (apart from the faint sage card fade), neon, or more than two non-photo colours in one view.
- Saturated colour comes from the **product and the photography**: orange, ochre and rust jackets, blue sky. The layout colours stay muted so the gear stands out.

---

## Typography

The site loads **Ridgeway Sans** (body and UI), **Copernicus** (serif) and **Founders Grotesk 500**. It also loads email-specific builds named **RidgewayEmail** (400, 500) and **CopernicusEmail** (400), which confirms these two are the email faces.

| Role | Real face | Google Fonts stand-in | Stack |
|---|---|---|---|
| Display / headlines / body / buttons | Ridgeway Sans (RidgewayEmail) | **Hanken Grotesk** (or Figtree) | `'RidgewayEmail','Ridgeway Sans','Hanken Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif` |
| Editorial / story headlines | Copernicus (CopernicusEmail) | **Newsreader** 400 (or Source Serif 4) | `'CopernicusEmail',Copernicus,'Newsreader',Georgia,'Times New Roman',serif` |
| Activism / Books "poster" headlines | Appears to be Founders Grotesk in a heavy weight. I'm not sure; it's always baked into images. | **Archivo** 800, tracking −0.03em | `'Founders Grotesk','Archivo','Helvetica Neue',Arial,sans-serif` |

Ridgeway is a clean, slightly geometric grotesk with a double-storey *a*, round *o*, and a straight-tailed *y*. Copernicus is a crisp transitional book serif. On the website, h2 is 48px/500 with −0.02em tracking, p is 16px/500 with −0.02em, and running body text is weight 300.

### Habits by role (600px email)

- **Display headline (sans).** Very large: ~56–80px. "Shorts for the pursuit." is about 78px with line-height about 0.95. Weight is regular to medium, never bold, in sentence case. Tracking is tight (≈ −0.02em). Centred. Ends with a full stop when it's a statement: "Shorts for the pursuit." Two or three lines spanning most of the width.
- **Display headline (serif).** Copernicus, ~48–56px, regular, line-height ~1.0, title or sentence case, centred. Use it for stories and essays ("Running Led Me Home", "A Strong Finish") and for the "Earth is now our only shareholder." sign-off. Serif marks **editorial**; sans marks **product**.
- **Product sub-headline.** Ridgeway medium, ~36–40px, line-height ~1.15, sentence case, ends in a full stop. Example: "Streamlined and low-profile protection for backcountry hikes or stalking trout."
- **Eyebrow / product-line label.** Ridgeway regular–medium, ~18px, ALL CAPS, normal tracking (not spaced out). Same colour as the headline below it, about 20px above it. Examples: "TORRENTSHELL 3L", "BOULDER FORK", "OUTDOOR EVERYDAY".
- **Body.** Ridgeway regular, **~20px on ~29px line-height**, which is unusually large. Centred, in a column about 420–490px wide, three to six lines. Italics only for titles (*Protest*).
- **Card product name.** Ridgeway semibold ~24px, preceded by a small size label ("8″", "10″", ~14px). Then two bullet points at ~16px.
- **Byline.** Ridgeway semibold ~20px ("By Vanessa Chavarriaga Posada"), about 24px under a serif headline.
- **Buttons.** Ridgeway medium/semibold, ~17–22px, title case.
- **Footer and legal.** Ridgeway regular ~13px on ~17px, grey `#999999`, centred. Section labels in the same size, semibold.
- **Activism poster type** (baked). Heavy grotesk, extremely tight tracking and leading (~1.0). "An invitation to act." runs the full 528px column at about 56px. Pull-quotes are about 40px with hanging curly quotes. Name captions are in caps ("ISRA HIRSI").

### Live text vs. baked

- **Live HTML:** headlines and body on flat grounds; the footer, caption and legal text. The footer's live status is proven by ref-3, which fell back to Helvetica/Arial when the web font didn't load. **Always include the full fallback stack.** A Helvetica fallback is acceptable to the brand.
- **Baked into images:** any text over a photo or texture (logo, the "Versatile, durable…" headline over wet fabric); the product cards with names and bullets on the sage gradient; the whole "Web Specials" block with its skyline; the activism posters, quote panels and archival-photo labels; and the "Earth is now our only shareholder / Read Yvon's Letter" module. Roughly 40–60% of an email is images.

---

## Composition

- **Width and margins.** 600px. Photos are full-bleed (600px) at the top of the email and as section breaks. Body content and inset images sit at **36px side margins (528px column)**. Story cards in ref-3 inset a little more, at ~46px (508px). Body text is narrower again, ~420–490px, centred.
- **Alignment.** Everything is centred: headlines, body, buttons, captions, footer. The only left-aligned text is inside the two-up product cards, and the activism quote panel, which is set like a poster.
- **How sections meet.** By **flat colour changes** with no rules or dividers. A coloured body (navy, cream, stone) runs straight into a white footer with a hard edge. Inside a coloured body, blocks are separated by **36px of ground** (ref-1) or ~64–100px (ref-3).
- **Signature moves:**
  1. **Black promo strip (35px) → full-bleed hero photo with the white wordmark centred near the top** (~230px wide, ~45px down). The type sits on the photo itself; there is no logo bar.
  2. **Button overlapping the photo's bottom edge.** In ref-1, a white pill sits ~40px above the bottom of the hero, half on the ground.
  3. **Product cutout breaking out of a texture band.** In ref-3, a jacket hangs from a full-bleed close-up of wet orange fabric down into the flat stone ground, with a soft drop shadow.
  4. **Photo-over-panel cards.** An inset photo sits directly on a solid colour panel of the same width, holding a serif headline, body and a button. Square corners in ref-1; ~12px radius in ref-3.
  5. **Two-up product cards.** 258px wide with a 12px gutter: a cutout on a sage gradient, then name and bullets. They are followed by one full-width lifestyle photo, then another two-up row.
  6. **Hairline frames** (1px black, inset 36px) around posters and archival photos in the Books/activism style. They work like a printed page.
  7. **The fixed sign-off:** photo credit, then "Earth is now our only shareholder.", then legal, then service and preferences, all on white.
- **Density and rhythm.** About 48–64px of ground above and below each headline group. Headline to body is ~32–40px. Body to button is ~40–48px. Button to the next block is ~64px. One idea per screen. The emails are long (6–9 tiles) but never crowded.
- **Never:** multi-column grids beyond two-up, sidebars, decorative rules, drop shadows on boxes, icons, emoji, starbursts or sale badges, price tags in body copy, social-media icon rows, left-aligned body columns, or text in bright accent colours.

---

## Buttons and links

The brand uses several button shapes but always follows one rule: **one colour, title-case label, no icons or arrows.** The button style matches the ground.

- **Square solid.** ~180–270 × 55px, 0 radius. Examples: black on cream with white label ("Purchase Book", "Take Action"); white on navy with navy label ("Performance Foundations"); cream on cobalt with cobalt label ("Explore").
- **Square outline.** Same size, ~3–4px border in the ink colour, transparent fill. Examples: "Read the Story" in navy on sage; a smaller 110×43px "Explore" in blue on stone.
- **Pill outline.** Fully rounded, ~5px border. Examples: "Men's"/"Women's" pairs at ~205 × 67px with a 12px gap, blue on stone; "Read the Story" at ~267 × 67px, white on Patagonia blue. The site also uses solid pills (black or white).
- **Pill solid white over a photo.** ~343 × 50px with a navy label, overlapping the hero's bottom edge.
- **Labels.** Ridgeway medium/semibold ~17–22px, title case, never all caps, never with an arrow. Usually a short verb or destination: "Explore", "Read the Story", "Take Action", "Purchase Book", "Men's / Women's", or the collection name ("Performance Foundations").
- **Text links.** Bold sans with a thick underline (~3px, offset below the baseline). Examples: "Read Yvon's Letter" at ~15px; "Patagonia Action Works" at ~28px as a feature link above its button. Footer links are plain grey, separated by " | ".

---

## Imagery

**Lifestyle photography.** Real people moving through real terrain: trail running on granite under deep blue desert sky, hikers in bright shells pushing through wet forest, ski-touring on a skintrack, climbing a big wall above alpine lakes, releasing a steelhead in clear water, surfing a huge dark-blue wave. Light is natural daylight, often hard midday sun or soft overcast. Colour is true-to-life and saturated without grading. Shots are often cropped tight on the body: legs and torso mid-stride, faces out of frame or turned away. Motion blur is allowed. The other approach is wide and epic, with people small in big landscapes. Subjects look worn, sweaty and dirty, with no posing and no smiles to camera. Diverse, everyday-looking athletes.

**Product photography.** Studio cutouts or flat-lays with a soft natural drop shadow, on a pale or flat-colour ground: a sage card, stone, light grey, or the textured coral of the site. Garments are shown full-front and slightly three-quarter, with the P-6 patch visible. Flat-lays arrange several pieces in a loose grid on light grey. Fabric close-ups (water beading on DWR shell) are used as texture bands.

**Archival and activism imagery** (Books, Action Works). Black-and-white or warm duotone photos with a visible halftone or grain, in hairline frames, with labels on cream tags ("FIRST EARTH DAY"). Includes cut-out portraits of activists on the cream ground.

**Illustration.** Used sparingly. The one example is a flat, two-colour mountain skyline (the Fitz Roy-style ridge from the logo heritage) in cobalt on cream.

**Captions.** Every lifestyle photo is credited in the footer: "Photo: [who, what, where]. PHOTOGRAPHER SURNAME IN CAPS."

**What would look wrong:** studio-lit models smiling at the camera, stock photography, heavy filters or teal-orange grading, lifestyle shots in city or gym settings, packshots on pure white with hard shadows, 3D renders, and decorative illustration or iconography.

---

## Voice

Plain, warm, practical and a little wry. The emails speak as "we" about what the gear does and why. They talk about real weather, real distances and real chemistry, and they give the reader credit. Sentences are short, with full stops on headlines. They use the serial comma rarely; "dry fast, hold your snacks and stay out of your way" has none. Sales language is minimal and factual.

- Headlines: "Shorts for the pursuit." · "Stay Out, Stay Dry" · "An invitation to act." · "What is your role in this moment?" · "A Strong Finish"
- Product lines describe use: "Versatile, durable and comfortable daily driver for all kinds of rainy weather." · "Streamlined and low-profile protection for backcountry hikes or stalking trout."
- Body copy has a light touch of humour: "We build them to dry fast, hold your snacks and stay out of your way, so you can get way out there." · "The right rain jacket can make a backcountry downpour feel like a walk in the park."
- Mission copy is direct and specific: "That's why we spent nearly 15 years finding a way to make our gear without them…"
- Offers are stated flatly: "Now Up to 50% Off. Online Only.**". Asterisks link to legal text in the footer.
- Buttons use a verb or a destination in title case: "Explore", "Read the Story", "Take Action", "Purchase Book".
- Avoid exclamation marks, urgency ("Hurry!", "Last chance"), superlatives, emoji and "gear up" clichés.

---

## Header and footer

**Header (commercial emails).** A 35px black strip with the centred white line "Free Shipping on Orders over $99*" (~14px medium). Directly below it is a full-bleed hero photo with the **white patagonia wordmark centred over the image** near the top, ~230px wide. There is no navigation bar, no "view in browser" link at the top, and no account or cart links.

**Header (Books/activism).** No promo strip. The **black wordmark** is centred on the cream ground, ~200px wide, ~40px from the top, with a small sub-brand label beneath it ("BOOKS®", ~11px bold caps, lightly tracked).

**Footer (identical in all three, always on white `#FFFFFF`, centred, grey `#999999`, ~13px):**

1. Photo credit caption(s): "Photo: … SURNAME" (~60px below the last coloured block).
2. The **"Earth is now our only shareholder."** module: black Copernicus ~38px over two lines, with "Read Yvon's Letter" as a bold underlined link beneath it.
3. Asterisked legal text, for free shipping (*) and offers (**).
4. **Patagonia Customer Service** (semibold), then "8550 White Fir St Reno, NV 89523 | Help Center".
5. **Email Preferences** (semibold), then "This email was sent to [email]", then "Update My Preferences | Unsubscribe".
6. "View on web | © 2026 Patagonia, Inc."

There are no social icons and no footer navigation. Leave about 40px between groups.

---

## Assets

| File | What it shows | When to use |
|---|---|---|
| `assets/logo.png` | Black patagonia® wordmark, 1086×203, clean, from the site | Light grounds (cream, stone, white). Set ~200–230px wide, centred. **No clean white version was available.** Emails use the same wordmark in solid white over photos, so production should make a white copy of this file. Don't recolour it to brand blue or navy. |
| `assets/product-gift-guide-laydown.jpg` | Flat-lay of a down parka, quilted snap pullover, beanies, fleece gloves, ochre pack, pants and a green down hoody on pale grey | Gift, holiday or multi-category hero; collection overview |
| `assets/product-down-hoody-on-orange.jpg` | Close crop of a pale-aqua down hoody on textured coral `#ED7A55`, with the left half empty for type | Sale or down-insulation hero. The left side takes black or white headline type |
| `assets/lifestyle-synchilla-dry-wash-camp.jpg` | Man in teal Synchilla fleece and blue hood drinking coffee at a sandy riverside camp, golden canyon light | Fleece, camp, cosy or holiday stories |
| `assets/lifestyle-ski-touring-skintrack.jpg` | Two ski-tourers on a winding skintrack below big snowy peaks | Snow, winter or backcountry; wide hero with sky space for the logo |
| `assets/lifestyle-climber-alpine-lakes.jpg` | Climber in an orange top on a granite face above alpine lakes, blue sky | Climbing, technical shells, adventure stories |
| `assets/lifestyle-fly-fishing-steelhead-release.jpg` | Overhead view of an angler releasing a steelhead in clear green water | Fly fishing, waders, conservation and rivers |
| `assets/lifestyle-big-wave-surfer.jpg` | Surfer dropping down a huge deep-blue wave | Surf, wetsuits, ocean activism |
| `assets/lifestyle-trail-runner-snowy-ridge.jpg` | Runner on a frosted ridge at golden hour above a valley city | Trail running, shoulder-season layers |
| `assets/lifestyle-mountain-bike-red-rock.jpg` | Mountain biker rolling off a red sandstone ridge under grey-blue sky | Bike, desert, active-wear stories |
| `assets/graphic-mountain-skyline-cream-cobalt.jpg` | Flat cobalt `#1A2C78` mountain ridge on butter cream `#F4EBCE` (cropped from ref-1) | Top of a promo or sale block; continue the cobalt below it as a flat field for cream type |
| `assets/module-earth-only-shareholder.jpg` | "Earth is now our only shareholder." in Copernicus, with the underlined "Read Yvon's Letter" link (cropped from ref-1, 600×280 at 2×, so set it 300px wide) | Standard footer sign-off on white, in every email. Rebuild it as live text if a sharper version is needed |

Gaps: the website didn't provide clean single-product cutouts (shop pages were down) or a white logo. For product shots, request catalogue cutouts from Patagonia's asset library. The reference emails show the expected style: front view with a soft shadow.
