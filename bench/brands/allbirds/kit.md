# Allbirds — Email Brand Kit

All measurements are in CSS pixels on a 600px-wide email unless I say otherwise. I took them from the three reference emails. The tiles are rendered at 2×, so I halved every number I read off them. Colours were measured with `athanic palette` on flat crops. Treat a figure marked "≈" as accurate to within a few pixels.

---

## Essence

Allbirds makes sneakers and everyday shoes from natural materials: wool, eucalyptus "tree" fibre and sugarcane. It presents itself as relaxed, outdoorsy and quietly clever. The emails feel calm: an oatmeal-cream ground, big friendly geometric headlines, soft rounded product cards and real sunlit photography. A small dose of play comes from handwritten notes and arrows scribbled onto the photos. The brand is confident without being loud. It sells comfort and colour, never discounts shouted in red, and it lets the shoe do the talking. Picture a well-designed outdoor shop rather than a sportswear giant.

---

## Colour

### Grounds
| Hex | Name | Role | Coverage |
|---|---|---|---|
| `#E1DBCF` | Oat | The main email ground in all three references, behind intro copy, product cards and inset photos. It is the brand's signature colour field. | 35–50% of every email |
| `#EDEAE1` | Cream card | Fill for product cards sitting on Oat. The website body ground `#ECE9E2` is effectively the same colour. | 20–25% |
| `#FFFFFF` | White | Used **only** for the footer band. The main body is never white. | ≈ 15% (footer) |
| `#66A785` | Fern green | A flat hero ground (ref-2, "And Nearly Gone"), keyed to the green suede on the featured shoe. This is a **campaign** colour, not a fixed brand colour: pick the hero's flat colour from the product being sold. | one hero, ≈ 30% of that email |

### Text and buttons
| Hex | Role |
|---|---|
| `#000000` (measured `#060301`) | Live body copy on Oat, and all footer text |
| `#1C1713` – `#212121` | Warm near-black for labels and product names inside cards. `#212121` is also the logo colour and the site's text and footer colour. |
| `#3B4163` | Ink navy. Display headline and pill buttons in ref-3 ("Your Daily MVPs") on Oat |
| `#413026` | Bark brown. Square HTML buttons in ref-2, white label |
| `#D4E8DD` | Mint. Pill button on a dark photo hero (ref-1) with a dark green-black label, `#15251A` |
| `#EBFEF5` | Mint-white. Headline set over a photo in ref-1, a faintly green-tinted white |
| `#FFFFFF` | Logo, headlines and handwritten notes laid over photos or the flat green hero |

### Seasonal colour fields (from the site's product art)
The site shows single shoes on flat grounds tinted to match each shoe. Use these when you need a coloured panel and want it to sit within the family. Each one is muted and greyed, never saturated:
`#98A095` sage · `#A57E79` dusty rose · `#6D869A` slate blue · `#645957` cocoa.

### Combinations the brand actually uses
- Oat ground + black live text + Cream cards with near-black labels. This is the default for every email.
- Photo hero + white logo + mint-white headline + Mint pill with dark label.
- Flat campaign colour hero (green) + white logo, eyebrow and headline, then Bark-brown square buttons on Oat directly below.
- Oat hero + black logo + Ink-navy headline + Ink-navy pills with white labels.
- Footer: white ground, black everything.

Accent colours change from email to email: one email takes one accent (mint, brown or navy), drawn from the product or photo. Two accents never appear together. There are no gradients, no tints over photos, and no red "sale" colour.

---

## Typography

### Faces
| Role | Real face | Google Fonts stand-in | Fallback stack |
|---|---|---|---|
| Logo | Custom monoline script wordmark (supplied as an asset, never typeset) | — | — |
| Display / headlines | **Geograph** (Klim), Bold 700. Confirmed loaded on allbirds.com. | **Jost** 600–700 (closest geometric match). **Figtree** 700 is the second choice. | `'Geograph', 'Jost', 'Helvetica Neue', Arial, sans-serif` |
| Card labels, eyebrows, pill-button labels | Geograph Medium 500, uppercase | Jost 500 | same |
| Product names in cards | Geograph Regular 400 | Jost 400 | same |
| Live body copy (email) | **Helvetica / Arial**, the system sans | Arimo, if you must load one. Normally just use the system stack. | `Helvetica, Arial, sans-serif` |
| Live footer nav, square HTML buttons | Helvetica / Arial | — | `Helvetica, Arial, sans-serif` |
| Handwritten notes on photos | A hand-drawn marker script (unidentified, almost certainly custom lettering or a hand font) | **Caveat Brush**, or **Gochi Hand** | always baked into the image |

The site also loads Self Modern (a serif) and Akkurat Mono. Akkurat Mono appears as small tracked caps in a site eyebrow ("SELECT STYLES UP TO 70% OFF"). Neither font appears in the emails, so don't introduce them.

### Live text vs baked into images
- **Baked (Geograph):** the hero logo, headline, eyebrow and pill button; every product card (label, shoe and name are one image); the handwritten notes and arrows.
- **Live HTML (Helvetica/Arial):** the intro paragraph, the square brown buttons in ref-2, and the whole footer (nav links, shipping line, legal, unsubscribe).

Geograph never appears as live text in the emails. If you need live headings, set them in the fallback stack, or bake them in.

### Habits by role
- **Display headline:** Geograph Bold, Title Case, ≈ 56–60px (cap height ≈ 44px), with tight default tracking. It fits on one line across ≈ 460px, so headlines are 2–4 words. It is centred and sits ≈ 30–40px below the logo.
- **Eyebrow** (ref-2 "JUST IN…"): Geograph Bold caps, ≈ 17px, tracked ≈ +0.08em, centred, ≈ 20px above the headline.
- **Body:** Helvetica/Arial Regular ≈ 19px with a very open line height of ≈ 36px (≈ 1.9). Centred in a measure of ≈ 460px, which leaves ≈ 70px side padding. In black. Paragraphs are separated by a full blank line (≈ 36px). Usually 2–4 lines, never longer than about 60 words.
- **Card label** ("WOMEN'S", "MEN'S"): Geograph Medium caps, ≈ 14px, tracked ≈ +0.08em, `#1C1713`, top-left of the card.
- **Product name** ("Dasher NZ"): Geograph Regular, sentence/Title case, ≈ 16px, `#1C1713`, bottom-left of the card. No price.
- **Footer nav:** Arial Bold ≈ 15px, tracked wide (≈ +0.12em), Title Case, separated by thin vertical bars with ≈ 14px either side.
- **Legal:** Arial Regular ≈ 13px, line height ≈ 21px, centred, black.

---

## Composition

**Width and margins.** 600px. Heroes and some lifestyle photos run full-bleed (600px). The product zone uses a **14px outer margin and 15px gutters**: two cards of ≈ 278px side by side, with inset feature photos ≈ 572px wide.

**How sections meet.** Sections meet by flat colour changes and nothing else: photo/green hero to Oat, Oat to white footer. There are no rules, dividers, borders or shadows anywhere. Inside the Oat zone the elements are separated by a consistent **15px** of Oat between feature photo and card row, card row and the next photo, and so on. This tight, even gap is a defining habit. It makes the product zone read as one tiled wall of rounded panels.

**Density and rhythm.** The top of the email is airy, and the product zone below it is tight and tiled. Typical vertical spacing:
- hero bottom to first line of intro copy: ≈ 45px;
- last line of copy to the product zone: ≈ 60px;
- tiles: 15px apart;
- Oat band below the last card row before the footer: 15px.

Within the zone the brand repeats a two-beat unit: **one big lifestyle or close-up image, then a row of two product cards** showing the shoes in that image. Each reference email runs this unit twice.

**Alignment.** Everything above the product zone is centre-aligned: logo, eyebrow, headline, buttons and body. Inside cards, everything is left-aligned at ≈ 20px padding, with the label at the top and the name at the bottom. The shoe floats centred in the space between them.

**Product cards.** These are square, ≈ 278 × 278, filled with Cream `#EDEAE1` on Oat, with corner radius ≈ 12px. The shoe is shown in left-facing side profile on a cut-out with a faint contact shadow. It fills ≈ 85% of the card width. A card has no button, no price and no border.

**Feature images.** These come in three treatments, all seen in the references:
1. Inset ≈ 572px with ≈ 12px rounded corners. The product is a huge close-up that **breaks out of the frame**: the shoe runs past the panel's rounded edges to the email edge on both sides (ref-1, "Just the thing" / "Touch grass"). This is the most distinctive move in the set.
2. Inset ≈ 572px with square corners (ref-3 street and bike shots).
3. Full-bleed 600px (ref-2 bike-basket shot).

**Heroes.** Three patterns appear:
- A full-bleed photo (≈ 655px tall) with the white logo, headline and pill button stacked in the calm upper third, and the product in the lower half.
- A flat campaign-colour field (≈ 575px tall) with logo, eyebrow and headline at the top, and an oversized side-profile shoe cropped off the left edge, sitting at the bottom.
- An Oat ground with black logo, navy headline and two pills, followed by a two-up of lifestyle photos (each ≈ 294 × 396, 12px gutter, full-bleed to the email edges).

**Handwritten notes.** One per feature image. Two to five words in white marker script, ≈ 22–26px, with a loose hand-drawn arrow pointing at the shoe. The note sits in empty photo space, upper-left or right, and is sometimes rotated ≈ 45° along a diagonal (ref-2 "Catch me while you can"). See `assets/reference-handwritten-note-touch-grass.jpg`.

**Graphics vs HTML.** By area, roughly 80–85% of each email is images (hero, photos, cards). Live HTML is limited to the intro paragraph, occasional square buttons and the footer.

**Never:**
- a white body ground;
- divider rules, drop shadows or gradients;
- more than two columns;
- prices or star ratings in cards;
- left-aligned intro copy;
- headlines longer than one line;
- two accent colours in one email;
- dark or black section bands (the site's footer is `#212121`, but the email footer is white).

---

## Buttons and links

The references show three styles. Choose one per email, matched to the hero.

| Style | Shape and size | Colours | Label |
|---|---|---|---|
| Pill on photo | ≈ 192 × 51, fully rounded | Mint `#D4E8DD`, label `#15251A` | Geograph Regular caps ≈ 15px, tracked ≈ +0.1em ("SHOP NOW"). Baked. |
| Pill pair on Oat | ≈ 157 × 42 each, fully rounded, 12px apart, centred | Ink navy `#3B4163`, white label | Geograph Medium caps ≈ 12px, tracked ≈ +0.08em ("SHOP WOMEN" / "SHOP MEN"). Baked. |
| Square pair (HTML) | ≈ 255 × 64 each, square corners, 14px apart, ≈ 38px side inset | Bark `#413026`, white label | Arial Regular caps ≈ 16px, tracked ≈ +0.1em. Live. |

The site uses white, fully rounded pills with 12px Geograph Medium caps, so the pill is the more on-brand default. Square buttons work as a bulletproof live-HTML alternative. Labels are always "SHOP ___" in caps. Paired buttons always split Women and Men, with Women first.

Links: footer links are black, unstyled and bold-tracked. "Unsubscribe" is the only underlined link. Product cards and feature images are the click targets themselves.

---

## Imagery

**Product cut-outs.** Every product is shot in strict left-facing side profile (toe pointing left), lit evenly with a soft grey contact shadow, and isolated so it can sit on Cream or on a matched colour field. On the site the same shots appear on flat grounds tinted to the shoe (sage shoe on sage, rose on rose). Product shots never appear three-quarter, top-down or in pairs in cards.

**Macro close-ups.** One shoe is cropped so large that only the knit, the laces and the midsole curve show. It is set against a soft, out-of-focus botanical backdrop in the shoe's own colour: a pink palm leaf behind a pink shoe, eucalyptus leaves behind a sage shoe. The texture of wool and knit must be visible.

**Lifestyle.**
- *Subjects:* real-looking adults aged roughly 25–45, smiling and mid-stride or relaxed, often seen only from the knee down. Shoes are always clearly visible and usually lit.
- *Settings:* sun-warmed outdoor places (grasses, gravel gardens, a bike basket, brick walls, city streets with mid-century buildings) or warm wood-and-textile interiors.
- *Light:* natural, low and golden, with real shadows. Occasionally the light is the flat overcast of a city.
- *Colour:* warm and earthy (terracotta brick, denim blue, olive grass, oatmeal knitwear, wood), with slightly lifted blacks and a gentle film-like grain.
- *Wardrobe:* denim, chinos, chunky ribbed socks, neutral knitwear and chore jackets.
- *Framing:* shots are low-angle or at ground level for feet. Full-figure shots leave headroom of sky or buildings. Props are tactile and nostalgic, like a vintage bike or a stack of paper files.
- *Mood:* unhurried, good-humoured, quietly nostalgic.

**Would look wrong:** gym or performance-sport contexts, sweaty action, studio seamless backgrounds with models, neon or saturated colour, cold blue grading, heavy retouching, glossy "luxury" lighting, stock-looking groups, and flat-lays of many products.

---

## Voice

The tone is warm, wry and plain-spoken, like a friend with good taste. Copy is short, ends with full stops and uses nature-tinged vocabulary (palette, grass, breathe, Earth-friendly, by nature). The brand happily uses colloquial phrases ("touch grass", "MVPs", "A+").

- **Headlines** are Title Case, 2–4 words, punchy and idiomatic: "Real Good Color", "Your Daily MVPs", "JUST IN… And Nearly Gone" (eyebrow plus headline making one sentence).
- **Body** uses short sentences and fragments, and often a rhythm of two or three: "Easy to wear, easy to pair. Real good color, straight to your favorites." / "You know how this goes. You wait a day. Your size disappears." / "Before it's gone for good." It names materials and colourways by their proper names (Burlwood, Dusty Pink, Seagrass, Soft Eucalyptus).
- **Handwritten notes** are casual asides in sentence case with a full stop or none: "Just the thing", "Touch grass", "Catch me while you can", "Built to breathe. Deeply.", "Earth-friendly materials. A+ comfort."
- **Buttons** are imperative caps: "SHOP NOW", "SHOP WOMEN", "SHOP MEN".
- **Punctuation:** curly apostrophes (’), unspaced em dashes (—), a true ellipsis (…). No exclamation marks in any reference. American spelling ("color", "favorites").
- On the site the brand calls its community "the flock" ("Follow the flock", code FLOCKFRIDAY) and says things like "wildly comfortable" and "win, win, win".

---

## Header and footer

**Header.** There is no preheader bar, nav or utility links. The only header element is the script wordmark, ≈ 100px wide, centred ≈ 45px from the top of the email. It is placed directly on the hero (white on photos or colour, black `#212121` on Oat), so the header and hero are one image.

**Footer.** The footer is a white band, everything centred, ≈ 330px tall:
1. Logo lockup: the wordmark ≈ 100px wide with "BY NATURE" set beneath in Geograph Medium caps, ≈ 10px, tracked. It sits ≈ 40px below the top of the band.
2. Nav row ≈ 55px below: **New Arrivals | Men’s Shoes | Women’s Shoes**, in Arial Bold ≈ 15px, tracked wide.
3. ≈ 35px below: a small outlined shopping-bag icon (≈ 16px) and "Free Shipping & Easy Returns*" in Arial Regular ≈ 15px, tracked.
4. ≈ 45px below, the legal block in Arial ≈ 13px: "*Valid on orders of $75 and up only. Select items final sale." / "© 2026 Allbirds, Inc. 530 Washington St, San Francisco, CA 94111".
5. "Unsubscribe", underlined, ≈ 20px below, with ≈ 40px of white beneath.

No social icons, app badges or "view in browser" link appear in any reference.

---

## Assets

| File | What it is / when to use it |
|---|---|
| `logo.png` | Wordmark in `#212121`, from the site's SVG (800px wide). Use on Oat, Cream or white. |
| `logo.svg` | The same wordmark as vector (fill `#212121`). Use it to export at any size. |
| `logo-dark.svg` | The wordmark recoloured to white `#FFFFFF`, for photos and colour fields. Export it to PNG at 2× (≈ 200px) for email. I couldn't rasterise it here, so there is no `logo-dark.png`. |
| `logo-dark-on-green.jpg` | A crop of the white wordmark on Fern green from ref-2. This is a reference for how the white logo sits on a campaign colour, not a production file. |
| `logo-by-nature-lockup.jpg` | A crop of the footer lockup (wordmark plus "BY NATURE") from a reference email, at 2×. Use it in the footer on white until a clean vector is supplied. |
| `icon-shopping-bag.jpg` | The outlined bag icon from the footer's free-shipping line, cropped at 2× (≈ 26px). It is small, so use it at ≈ 16px CSS only. |
| `reference-handwritten-note-touch-grass.jpg` | A crop of a handwritten note and arrow from ref-1. It shows the lettering style, weight and arrow gesture for new notes. Reference only, not for reuse. |
| `lifestyle-couple-holiday-sofa.jpg` | 2560×1440. A couple on a patterned sofa beside a Christmas tree, both in cream canvas sneakers with gum soles. Use for holiday and gifting heroes. |
| `lifestyle-man-garden-blue-cruiser.jpg` | 1024×1536, portrait. A man laughing on a woven lounger in a sunny gravel garden, wearing slate-blue knit sneakers. Use for men's and summer stories. |
| `lifestyle-wool-cruiser-feet-on-paper-stack.jpg` | 1024×1384, portrait. Feet in tan wool sneakers and ribbed socks, resting on a stack of old files against a canvas backdrop in raking golden light. Use for wool or material stories and a nostalgic mood. |
| `lifestyle-banner-varsity-feet-cafe.jpg` | 2048×577 panorama. Mid-stride feet in taupe Varsity sneakers on pavers, with coral café chairs. Use for women's banners or as a crop for a Varsity feature. |
| `lifestyle-banner-wool-runner-feet-steps.jpg` | 2048×577 panorama. Feet in grey wool runners climbing tiled steps in sunlight, against a sea-green glass wall. Use for men's banners. |
| `product-dasher-nz-sage-on-sage.jpg` | 696×920. A sage Dasher NZ on a matched sage ground `#98A095`. Use as a colour-field hero or tile. |
| `product-breezer-mary-jane-pink-on-rose.jpg` | 696×920. A pink Breezer Mary-Jane on dusty rose `#A57E79`. |
| `product-cruiser-blue-on-blue.jpg` | 696×920. A slate-blue Cruiser on slate blue `#6D869A`. |
| `product-varsity-grey-on-cocoa.jpg` | 696×920. A heather-grey Varsity with charcoal suede on cocoa `#645957`. |
| `product-varsity-airy-mid-yellow.png` | 1024×1024 transparent cut-out of a Varsity Airy in mustard with a gum sole. Use inside Cream cards. |
| `product-tree-runner-nz-shadow-blue.png` | 1024×1024 transparent cut-out of a Tree Runner NZ in navy-blue knit. Use for card tiles. |
| `product-tree-glider-burlwood.png` | 1024×1024 transparent cut-out of a Tree Glider in Burlwood (dusty rose-brown). Use for card tiles and colour stories. |

The product cut-outs are all left-facing side profiles, as the cards require. Place each one centred in a Cream card at ≈ 85% of the card width.
