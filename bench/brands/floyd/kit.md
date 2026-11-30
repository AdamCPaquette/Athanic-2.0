# Floyd — Email Brand Kit

Sources: three sent emails (`refs/ref-1` is a handwritten "product team" note, `ref-2` a Spring Sale promo and `ref-3` a launch for The Pop Bedside Table), plus floydhome.com (home page and `/collections/all`, captured Nov 2026). All measurements are in CSS pixels on a 600px email. The reference tiles are at 2×, so I halved every tile measurement.

---

## Essence

Floyd is a Detroit furniture company, founded in 2013, that makes modular furniture "for keeping": a bed-frame system with add-ons, modular sectionals, storage, a mattress and bedside tables. It presents itself like a quiet design studio rather than a mattress start-up. Nearly everything sits on a warm off-white paper ground. The text is near-black, light and tightly spaced, and set in a grotesk. Monospaced uppercase type does the labelling. Sun-washed photographs of real homes do most of the persuading. The tone is calm, factual and slightly dry, with occasional warm moments, such as the product team writing to customers in marker pen. Floyd never shouts. Even a 50%-off sale is set as one plain sentence in sentence case.

---

## Colour

Every hex below was measured with `athanic palette` on flat crops of the emails, unless I note that it comes from the site CSS.

| Role | Hex | Where and how much |
|---|---|---|
| **Paper (main ground)** | `#F9F6ED` | The background of every email, behind all text, between all images and under the footer. It covers about 55–70% of an email. The site body uses the same colour (`#F8F6ED`). The handwritten note in ref-1 sits on a scan of slightly greyer paper (`#F6F3EA`). Treat the two as one colour. |
| **Ink** | `#21201C` (site text `#231E1E`) | All body text, headlines and links. It is also the fill of the main button and of the one full-bleed dark band (the Member Program block). Text is set in Ink, never in pure `#000`. On a dark band, about 15–20% of the email is Ink. Otherwise Ink is only the text. |
| **Paper on Ink** | `#F9F6ED` | Text and button labels on Ink. The only reversed combination the brand uses. |
| **Rule** | 1px Ink, which reads as mid-grey `#8D8A83` on screen | Hairlines between sections and between footer links. Use `#231E1E` at 1px, or `#8D8A83` if your client renders hairlines heavy. |
| **Quiet grey** | ≈ `#A8A59F` (measured on anti-aliased glyphs, so ±10) | Only the legal line ("Unsubscribe \| View in Your Browser \| Contact"). |
| **Secondary text** (site) | `#706D63` | The site uses it for mono sub-labels and metadata (product colour names, step numbers). It suits small meta text in email. The emails I have never use it. |
| **Signal orange** | `#FF5436` | Used once, as the full button in the handwritten ref-1 email. It is a rare accent for special, personal sends, not the default CTA colour. Never use it for text on Paper or for large areas. |
| **Kraft** | `#A58C68` | Exists only inside the baked "tape" logo graphic in ref-1. It is not a UI colour. |
| **Product-render ground** | `#EAE7D8` | The warm putty backdrop of Floyd's studio product renders, when a render is shown with its background rather than as a cutout. |
| Site-only seasonal | ≈ `#57A3C4` | The site's announcement bar (Black Friday). I measured it under a modal overlay, so the true colour is probably slightly lighter. It does not appear in any email, so do not import it without a reason. |

**Combinations actually used:** Ink on Paper, Paper on Ink, white on Signal orange (once). Nothing else is used. There are no tints, gradients or coloured section grounds. All other colour comes from the photographs: walnut and oak woods, sage, rust, sky blue and bouclé cream.

---

## Typography

### The faces

| Face (real) | Where it appears | Closest Google Font | Fallback stack |
|---|---|---|---|
| **Floyd Gothic** (custom grotesk, 300 and 700; site body, h1, h2 and buttons) | All headlines, body copy, button labels and footer links in emails. A neutral, slightly condensed-feeling grotesk with a single-storey `g`, set tight. | **Inter Tight** (400 for email body, 300 for very large display) | `"Floyd Gothic", "Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif` |
| **GT America Mono** (400/500; site labels, nav, eyebrows) | The footer tagline in emails. On the site it sets every eyebrow, tag ("30% OFF", "NEW") and meta line. | **Roboto Mono** (the site's own fallback) or IBM Plex Mono | `"GT America Mono", "Roboto Mono", "Courier New", monospace` |
| **Helvetica / Arial** (system) | Only the legal line at the very bottom. | n/a | `Helvetica, Arial, sans-serif` |
| **Hand-lettering** (marker pen, all caps) | ref-1 only. Every word of the message is a scanned image. | No substitute. Use real handwriting or don't do it. | n/a |
| **Member Program wordmark** (stacked semicircle glyphs plus a grotesk; probably "Floyd Inktrap") | The Member Program block. | No substitute. Use `assets/member-program-lockup-on-dark.jpg`. | n/a |

The email body type appears to be live HTML text with Floyd Gothic loaded as a web font. It is crisp, it wraps like HTML, and links are real underlines, while the legal line falls back to system Helvetica. I can't confirm this from the screenshots alone. Build all copy as live text with the fallback stack above. It will degrade to Helvetica or Arial in Outlook, which is acceptable.

### Roles and habits (600px email)

- **Eyebrow / kicker:** Floyd Gothic medium (~500), **UPPERCASE**, about 14px, tracking tight to normal, in Ink. It sits directly above the headline with about 4px between them. Example: "THE SPRING SALE". On the site the same job is done by GT America Mono at 12px uppercase. Either is on-brand, and the mono version is the more "Floyd" choice for new work.
- **Headline:** Floyd Gothic regular or light, **sentence case, ending in a full stop**, about 26–28px, line height about 1.1, slight negative tracking (the site uses −0.04em on h2 and −0.05em on h1). Ink. Never bold, never all caps, never centred. Examples: "Members save up to 50%." and "A minimal bedside table that still does everything you need." (broken over two short lines).
- **Section headline (feature blocks):** the same style at about 21–22px. Examples: "Pop it on.", "Add discrete charging." and "Choose light."
- **Body:** Floyd Gothic regular, unusually large at **about 19–20px with a line height of about 29px (1.45)** in single-column copy. In the narrower two-column feature blocks it drops to about 17px with a line height of about 24px. Paragraphs are separated by one empty line (about 28px). Left-aligned, ragged right, Ink.
- **Inline emphasis:** in offer lines, the figure is set in medium or semibold and the rest in regular, on the same line. Example: "**Save 30%** on everything, sitewide." at about 16px.
- **Button label:** Floyd Gothic medium, about 17–18px, **Title Case and underlined**, centred, Paper on Ink.
- **Footer links:** Floyd Gothic regular, about 17px, underlined, Title Case, in Ink.
- **Footer tagline:** mono, **UPPERCASE**, about 13px, centred, Ink: "MODULAR SYSTEMS DESIGNED IN DETROIT & MADE FOR KEEPING."
- **Legal:** Helvetica or Arial, about 11–12px, Quiet grey, centred, with items separated by " | ".

**Baked into images:** the logo, the kraft-tape logo, the Member Program wordmark, the entire handwritten message in ref-1, and the "FLOYD / Designed in Detroit" label sewn onto the mattress in photos. **Live text:** everything else, including headlines, offers, buttons and footer. Floyd does not bake headlines or offers into photographs. No email has text overlaid on a photo.

---

## Composition

- **Width and margins.** The canvas is 600px. Text and buttons sit **25px** from the left and right edges in the opening section. Inset images and rules in the feature sections use **20px** margins (560px content width). The product-offer sections pull their labels to about 18–20px.
- **Header.** A Paper band about 83px tall. The black FLOYD wordmark, about 100px wide and 25px tall, sits **top-left** at 25px from the left edge, vertically centred. There is nothing else in the band: no nav, no preheader text and no rule.
- **Hero.** A **full-bleed photograph** (600px, no margins) placed directly under the header. It is near-square to slightly landscape, about 600×520. The photo simply butts up against Paper above and below, with no frame and no overlay.
- **Opening copy block.** About 35px after the hero comes the eyebrow, then the headline, then about 30px of space, then two or three paragraphs of large body copy. About 50px later comes a **full-width button** (550px wide), followed by about 60px of air before the next image.
- **How sections meet.** Sections are separated in two ways only:
  1. A **1px hairline rule**. In promo layouts it runs full-bleed across the full 600px. In editorial layouts it is inset 20px, with about 16px of space above and below. This is the signature divider. Floyd uses rules where other brands would use colour blocks.
  2. **A flat change to Ink** for a single full-bleed band (the Member Program). There is one dark band at most per email.

  There are no overlaps, no rounded image corners, no drop shadows, no angled edges and no decorative dividers.
- **Product grids.** Product cutouts sit **directly on Paper** (transparent PNG renders with their soft studio shadow) in a **2×2 grid**. Each cell is about 300px square and the furniture fills only about 60% of it, so the products float in a lot of empty space. There are no cards, no borders, no prices and no product names under each item. A single offer line at the top of the section does the talking ("**Save 35%** on modular Add-On Bundles with a Bed Frame or Sectional.").
- **Image pairs.** Two square images side by side, each about 275px, with a **12px gutter** and about 20px outer margins.
- **Editorial zig-zag (feature launch).** A text column of about 270px and an image column of about 272px alternate left and right, separated by inset rules. The text column holds a short section headline and 4–6 lines of body copy, aligned to the top third of the image. The images are portrait or square lifestyle shots, cropped tight to hands and product.
- **Density and rhythm.** The emails are long, calm and evenly paced. Big photographs alternate with short text blocks, and gaps between sections are about 30–60px. The text is large and there is little of it at a time: never more than about 80 words between images.
- **Alignment.** Everything is **left-aligned**: logo, eyebrows, headlines, body and footer links. The only centred elements are button labels, the mono tagline and the legal line.
- **Graphics versus HTML.** About 90% of an email is photography plus live HTML text. Designed graphics are limited to the logo and the Member Program lockup. The exception is the "personal note" format (ref-1), which is almost entirely one scanned image: tape logo, handwriting, then a single button.
- **Signature moves.** A top-left wordmark on Paper. A full-bleed hero photo. Large sentence-case copy ending in full stops. Full-width rectangular buttons with underlined labels. Hairline rules. Cutouts floating on Paper. A footer made of a stacked list of underlined links between full-bleed rules.
- **Never.** Text on photos. Centred headline stacks. Coloured section grounds other than Ink. Icons and social-icon rows. Badges or starbursts. Countdown timers. Exclamation-heavy all-caps headlines. Pill buttons. Gradients. Stock-looking photography.

---

## Buttons and links

- **Primary button:** a solid **Ink `#21201C`** rectangle, **full content width** (550px at 25px margins), **about 54px tall**, with a **3px corner radius** (the site uses 3px too). The label is centred, Paper `#F9F6ED`, Floyd Gothic medium at about 17–18px, **Title Case and underlined**: "Shop Now". Use one primary button per email, placed after the opening copy.
- **Special / personal variant:** Signal orange `#FF5436` with white text, the same 3px radius, about 500×65px, and an **UPPERCASE underlined** label: "SEE GOOGLE SLIDES". Keep this for the handwritten or "from the team" format.
- **Text links:** underlined Ink text in the body face, with no colour change. A secondary CTA on Ink is a Paper underlined link with a small north-east arrow: "Learn More ↗". On the site, collection links take a right arrow: "Shop The Bed System →".
- **Footer link list:** each link sits on its own full-width row about 55–60px tall, with 1px rules above and below, the label inset only about 4–8px from the left edge, about 17px and underlined.

---

## Imagery

**Lifestyle photography (the core of every email).**
- *Subject:* Floyd pieces in **real, lived-in homes**, including bedrooms, living rooms and the occasional kids' room or commercial lobby. Often there are hands or a partial figure assembling or adjusting something (attaching The Pop tabletop, kneeling to adjust a frame). People are relaxed and unposed, with no smiling-at-camera shots.
- *Setting:* older houses and mid-century rooms with wood floors, white or warm plaster walls, big windows with greenery outside, and sheer linen curtains. Styling is sparse but personal: a ceramic vase with billy-buttons, tortoiseshell glasses, a paperback, a stoneware cup, an Akari-style paper lamp, woven jute rugs, striped linen bedding.
- *Light:* **strong natural daylight**, often low sun casting crisp window shadows across beds and floors. Some shots are dusk interiors lit only by a glowing lamp.
- *Colour and texture:* warm and slightly faded, like film, with visible grain. Whites lean cream, woods are honey or walnut, and the accents are sage, rust, sky blue and tomato red. Colour is natural, never punchy-commercial.
- *Framing:* often **high-angle, looking down** into a corner (bed edge, side table, window). Crops are tight and off-centre and happily cut furniture off at the frame. Wider shots are straight-on and symmetrical (bed centred under a pitched ceiling).
- *Mood:* quiet, domestic and sunlit, like a Saturday morning.

**Product renders.** Clean 3D studio renders at a three-quarter angle from slightly above, with a soft contact shadow. They are supplied as transparent PNG cutouts (place them directly on Paper) or on a warm putty ground (`#EAE7D8`). Bedding in renders is always white sheets with a taupe throw.

**Room renders.** For The Mattress (2.0): a minimal render with pale oak floors, a cream rug, a floor-to-ceiling window onto hedges and pleated blinds.

**Illustration.** The site hero currently uses a risograph-style illustrated bedroom with grainy halftone texture, olive, rust and sky blue, and hand-drawn plants. None of the reference emails use illustration, so treat it as optional seasonal flavour.

**Would look wrong:** glossy, high-saturation catalogue shots; pure-white seamless backgrounds with hard shadows; grey or blue corporate offices; models posing toward the camera; heavy HDR; dramatic dark luxury moods; lifestyle photos with text or graphics laid on top.

---

## Voice

Plain, confident and understated. Sentences are complete and end in full stops, headlines included. The copy explains what a thing does and lets that be the selling point. It is lightly warm in places ("Hi!", "and more!") but never cute or pushy.

- **Headlines** are short declaratives in sentence case with a full stop: "Members save up to 50%." / "Pop it on." / "Choose light." / "A minimal bedside table that still does everything you need."
- **A recurring construction** uses an em dash with no spaces around it: "has everything you need—and nothing you don't." / "Members enjoy 20% off, always—and other exclusive member-only benefits…"
- **Offers** are stated flatly: "**Save 40%** on the redesigned Mattress (2.0)" / "Starting at an introductory price of $196."
- **Product names are capitalised like proper nouns**, often with "The": The Bed Frame, The Pop Bedside Table, The Mattress (2.0), Bed Frames, Add-Ons, Bundle Add-Ons, The Bed System. Keep these capitalisations.
- **The vocabulary** is modular, system, add-on, attach, swap, configure, designed in Detroit, made for keeping, member.
- **Button labels** are short Title Case verbs: "Shop Now", "Learn More ↗", "Shop New Arrivals", "Shop The Bed System". Use caps only in the special orange variant.
- **The personal register** (ref-1) is first-person plural, casual and handwritten: "HI! THE FLOYD PRODUCT TEAM HERE. WE'VE BEEN WORKING ON SOMETHING NEW… CHECK IT OUT!"
- **Avoid** exclamation marks in standard headlines, urgency gimmicks ("LAST CHANCE!!!"), emoji and superlative hype.

---

## Header and footer

**Header (every standard email):** a Paper band with the black FLOYD wordmark top-left (`assets/logo.png`, shown at about 100px wide). There is no navigation bar, no "view in browser" line at the top and no rule under the header. A full-bleed hero photo usually follows immediately. In the personal format (ref-1), the kraft-tape logo (`assets/logo-kraft-tape.jpg`) replaces the wordmark. It is shown large, about 385px wide, and slightly rotated.

**Footer (in this order, all on Paper):**
1. *(Optional, promo emails)* a full-bleed **Ink band** for the Member Program. It contains the Member Program lockup (about 130px wide, about 32px from the left), then about 20px Paper body copy ("Members enjoy 20% off, always—and other exclusive member-only benefits like free swatches, free shipping on all Add-Ons, and more!"), then a "Learn More ↗" underlined link. Padding is about 35–40px.
2. A **stacked link list** separated by full-bleed 1px rules. Typical rows: Shop New Arrivals · Shop Bedroom / Shop The Bed System · Shop Living Room · Contact Us · Instagram. Social media appears only as a text link. There are no icons.
3. The **mono tagline**, centred and uppercase: "MODULAR SYSTEMS DESIGNED IN DETROIT & MADE FOR KEEPING." (ref-2 contains a typo, "IN MADE". Use the ref-3 wording.)
4. The **legal line**, centred, in Helvetica at about 11–12px in Quiet grey: "Unsubscribe | View in Your Browser | Contact".

None of the reference emails shows a postal address. Your ESP will probably insert one for CAN-SPAM. If so, set it in the same style as the legal line. I can't tell you what Floyd's address line normally looks like.

---

## Assets

| File | What it is | When to use |
|---|---|---|
| `assets/logo.png` | The FLOYD wordmark, Ink `#231E1E` on a transparent background, 800×200 (from the site's inline SVG). | The header of every standard email, top-left at about 100px wide. Use it on Paper or light grounds only. |
| `assets/logo.svg` | Vector source of the same wordmark. | Use it to export other sizes or colours. For a Paper-coloured version on Ink, recolour the fill to `#F9F6ED`. No dark-ground logo appears in the emails. |
| `assets/logo-kraft-tape.jpg` | The FLOYD wordmark on a torn strip of kraft packing tape, slightly rotated, on Paper (cropped from ref-1). | Only for personal, "from the team" or behind-the-scenes sends, in place of the header logo. |
| `assets/member-program-lockup-on-dark.jpg` | The "Member Program" wordmark with stacked semicircle glyphs, Paper on Ink (cropped from ref-2, 320×145, so it is roughly 1× retina at its 130px display width). | The Ink Member Program band. If you need it sharper, ask Floyd for a vector version. |
| `assets/product-floyd-bed-original-walnut.png` | Render cutout of The Floyd Bed – Original in walnut with black V-legs, white sheets and a taupe throw (transparent, 700px). | Product grids on Paper, bed-system stories. |
| `assets/product-floyd-bed-lift-off-walnut.png` | Render cutout of The Floyd Bed – Lift Off in walnut and black (taller legs, storage height), transparent. | Product grids and bed comparisons. |
| `assets/product-floyd-bed-upholstered-grey.png` | Render cutout of The Floyd Bed – Upholstered in grey bouclé, transparent. | Upholstered-bed launches and product grids. |
| `assets/product-pop-bedside-table.png` | Render cutout of The Pop Bedside Table (round top, black bracket arm), transparent. | Add-on or accessory features. |
| `assets/product-soft-serve-lounge-chair.png` | Render cutout of the Soft Serve Lounge Chair in taupe, transparent. | Seating grids and living-room stories. |
| `assets/product-the-block-storage-blue.png` | Render cutout of The Block storage unit in powder-coated slate blue, transparent. | Storage and add-on grids. |
| `assets/product-mattress-2-0-in-room.jpg` | Room render of The Mattress (2.0) (green-grey cover, FLOYD label) on an oak frame beside a garden window, square 700px. | Mattress promos and image pairs. |
| `assets/lifestyle-bedroom-blue-bed-frame.png` | A sunny A-frame bedroom: sky-blue Floyd Bed centred, striped quilt, wood floor, trees outside, 1500×1000. | Full-bleed heroes and bed-system or colour stories. |
| `assets/lifestyle-upholstered-bed-bedroom.jpg` | A cream bouclé upholstered bed with a camel throw and plum rug in a period room, soft daylight, 1500×844. | Heroes for upholstered or bedroom campaigns. |
| `assets/lifestyle-soft-serve-sectional-quilts.jpg` | A rose Soft Serve Sectional with patchwork quilt cushions, a black Block side table and an oak coffee table, 1500×900. | Living-room or seating heroes. This is the most colourful image in the set. |
| `assets/lifestyle-woman-on-upholstered-bed.jpg` | A woman lounging on an upholstered Floyd Bed in a striped shirt and jeans, with a wooden stool, daylight, portrait 800×1096. | Portrait column in editorial zig-zag blocks, or a human-centred hero crop. |
| `assets/lifestyle-kids-bedroom-floyd-bed-color.jpg` | Two kids playing in a bedroom with a lavender-blue Floyd Bed in Color, a shaggy pink rug and linen curtains, 800×900. | Family or kids'-room stories and Floyd Bed in Color. |
