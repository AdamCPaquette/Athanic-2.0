# Graza — Email Brand Kit

Sources: three Graza campaign emails (`refs/ref-1` subscription/gifting, `refs/ref-2` order-follow-up "We take olives very seriously", `refs/ref-3` review request + recipe inspo) and graza.co (home, /collections/all, /products/the-trio), captured November 2026. Reference tiles are 1200px wide and the emails are 600px, so every pixel figure below is already halved into email CSS pixels.

---

## Essence

Graza sells single-origin Spanish extra virgin olive oil in squeeze bottles: "Sizzle" (cooking), "Drizzle" (finishing) and "Frizzle" (high heat). It also sells glass bottles, refill cans, sprays and potato chips. The brand is a premium pantry staple that refuses to act precious. It pairs a serious, bookish visual base (condensed Garamond, typewriter text, cream paper) with loud chartreuse, goofy hand-drawn characters and a voice that tells jokes with too many exclamation marks. It feels like a Brooklyn friend who knows a lot about olives and wants you to laugh. Every email should feel warm and handmade. It should never look slick or corporate. It should not look like a "Mediterranean heritage" brand either: no terracotta, no gold foil, no script fonts.

---

## Colour

All values are measured with `athanic palette` on flat areas of the emails or the site.

| Hex | Name | Role | Share of a typical email |
|---|---|---|---|
| `#F6E6D9` | Paper cream | Main ground. Used for the body sections, the whole footer, and the fill of the cream buttons. Exactly matches the site `body` background (rgb 246,230,217). | 45–60% |
| `#D1E02F` | Graza chartreuse | Second ground. Used for full-width colour-block sections, usually the top or the middle feature. The site uses the same value (`#D1DF30`). | 25–45% |
| `#3C422E` | Olive ink | All text on cream and chartreuse, the logo, illustration linework, button outlines, dashed rules, photo frames and social icons. It is the site's text colour (rgb 60,66,46). It is never used as a section ground in email. | text/line only, ~5% |
| `#D1E048` | Button lime | Fill of lime buttons on cream. It is essentially the chartreuse. ref-3 uses a punchier `#CCE301` for its button on a chartreuse ground, so the button still reads against it. | small |
| `#D4DF56` | Highlighter lime | Rough brush-stroke swatch behind one word or phrase on cream ("rollllllll", "100% extra virgin"). | tiny accent |
| `#F6E6D7` | Highlighter cream | The same brush swatch in cream, behind a phrase on a chartreuse ground ("But what do you think??"). | tiny accent |
| `#B0EE8D` / `#9FEF80` | Drizzle mint | Light green. Matches the Drizzle label. Seen in email as the circular product badge (ref-1) and on the site as a full section ground ("Graza in Glass"). Use it as a rare secondary accent ground, not a main one. | rare |
| `#FFFFFF` / `#FFF4EC` | White / light cream | Only for type and logo laid over photography (hero in ref-1). `#FFF4EC` is the site's light logo colour. | rare |
| `#687719`, `#8A9822`, `#576916` | Oil greens (photographic) | The dominant tones of the oil-pour hero photo in ref-1. They are not flat brand colours, but they show the warm yellow-olive cast that Graza photography carries. | in imagery |
| ~`#564939` (approx.) | Legal grey | The small footer legal text reads as a lighter, warmer grey than the olive ink. Measuring 11px antialiased text is unreliable, so `#3C422E` at about 75% opacity, or `#5A5444`, is a safe match. | footer only |

**Combinations the brand actually uses**
- Olive ink on cream. This is the default for everything.
- Olive ink on chartreuse. Headlines, body text and the logo all stay olive on lime. Text on chartreuse is never white.
- White display type and a white/cream logo over a full-bleed green photo (ref-1 hero only).
- A lime button on cream, and a cream button on chartreuse. The button always takes the *other* ground colour, so it pops.
- Mint appears only inside illustrations, badges or the product labels.

**Never seen:** black (`#000`), pure white grounds, dark olive section grounds, gradients, red or orange as UI colour. Red-orange appears only as clothing in photos.

---

## Typography

The site's `page.json` confirms three licensed families: **ITC Garamond Condensed** (h1/display, 400 roman + italic), **GT Alpina Typewriter** (body, nav, buttons; 400 and 500), and **Apercu** (h2 labels, small caps). The emails use the first two. I found no Apercu in the emails.

### Display and headlines — ITC Garamond Condensed (roman + italic)
- **Google Fonts stand-in:** *Instrument Serif* is the closest condensed, high-contrast old-style serif and has an italic. Backups are *EB Garamond* (set it about 8% narrower using `font-stretch` or a tighter size) or *Cormorant Garamond*.
  Stack: `"ITC Garamond Condensed", "Instrument Serif", "EB Garamond", Garamond, Georgia, serif`.
- **Size:** hero lines run about 48–64px on the 600px email ("Keep Sizzlin' and Drizzlin'!" is roughly 60px with about 0.95 line height). Section headlines run about 32–44px ("You're on a rollllllll", "Mo EVOO."). Italic sub-heads sit one step smaller, about 30–36px ("Save when you stock up!!!", "a little inspo for dinner tonight!").
- **Weight:** always regular (400). Graza never uses bold Garamond.
- **Case:** sentence or title case. All caps only for shouting in italic ("GIFT GRAZA!!!").
- **Tracking:** tight. The site uses −0.03em (−2.16px on 72px). Copy that in images.
- **Line height:** 1.0–1.1. Lines stack tightly and are centred.
- **Signature habit:** switching roman and italic inside one headline ("We take olives / *very seriously.*", "And just for you, / *a little inspo for / dinner tonight!*"). Use the italic for the emotional or punchline half.
- One-off treatment: an outlined italic (white fill, olive stroke) for a giant exclamation ("GIFT GRAZA!!!"). This is a baked image.

### Body — GT Alpina Typewriter
- **Google Fonts stand-in:** *Courier Prime* (closest typewriter slab with matching warmth). *IBM Plex Mono* is an alternative.
  Stack: `"GT Alpina Typewriter", "Courier Prime", "Courier New", Courier, monospace`.
- In the emails the live body text actually renders as **Courier New**. That is the email-safe fallback, and it looks right on-brand, so it is fine to let clients fall back to it.
- **Size:** 15–16px, line height about 1.5 (23–25px). Centred. Weight 400, sentence case with a few ALL-CAPS words for emphasis ("VERY good person", "MORE Graza for LESS money???").
- **Measure:** narrow, about 360–380px wide (roughly 115px side margins on 600). That gives 3–4 short centred lines per block.

### Buttons — GT Alpina Typewriter Medium
- 16–18px, weight 500, slightly letter-spaced (~0.05em). Mostly Title Case ("Subscribe Now", "Get Cooking!", "Leave A Review"). Occasionally ALL CAPS ("GET MORE GRAZA").

### Labels and small text
- The product name in the dynamic product block is typewriter, 14–15px, underlined and wrapped in curly quotes: `“Duo Refill Cans”`. Price is 11–12px typewriter at lighter weight ("Total: $33.30").
- Footer legal is typewriter/Courier, about 11px, 15px line height, centred, links underlined.
- On the site, small uppercase labels ("HAPPY OLIVES, HAPPY OIL", "SO MANY WAYS TO GRAZA") use the typewriter at 500 weight in caps with wide tracking. You can borrow this for eyebrow labels. The emails themselves don't show it.

### What is live vs baked
- **Live HTML text:** body paragraphs, product name and price, footer legal and links.
- **Baked into images:** every Garamond headline, the footer tagline stack ("Squeezable / Single Origin / Extra Virgin / Olive Oil."), the logo, the buttons (their checkerboard shadow cannot be built in HTML), illustrations, highlighter swatches, and hero type over photos.
- When you rebuild, keep Garamond headlines as images (always with full alt text) or use live Instrument Serif with Georgia fallback. Keep body copy live.

---

## Composition

- **Width:** 600px, single column, no outer frame. The ground colours run edge to edge of the 600px.
- **Sections are full-width colour bands** that meet with a hard, flat edge: cream → chartreuse → cream. There are no gradients, no wave dividers and no gaps between bands. A typical email has 2–4 bands, alternating cream and chartreuse.
- **Illustrations straddle the seams.** This is the biggest signature move. A hand-drawn character (gift box, farmer with olive bowl, upside-down chef, olive couple) sits on the boundary between two bands, or bleeds off the left/right edge of the email. Characters are cropped by the 600px edge, and they tuck beside buttons and headlines in the outer margin (the left or right 80–120px). Use 1–3 per email, each roughly 80–160px.
- **Everything is centred.** Headline, body, button and footer all sit on the centre axis. The only asymmetry comes from the margin illustrations.
- **Margins:** body text column about 370px (≈115px sides). Photos and image grids are about 460px wide (≈70px sides). Dashed rules are about 500px wide (50px sides). Full-bleed is reserved for hero photography.
- **Vertical rhythm (CSS px):** about 60px from the top of a band to the logo or first element. About 30–35px from logo to hero headline. 10–20px between a headline and its italic sub-line. About 20–25px from headline to body. About 25–30px from body to button. 45–60px below the button before the band ends. Bands are generous but not empty. Each holds one idea: headline, 2–4 lines of copy, one button.
- **Photos:** framed as rounded rectangles, radius about 12px, with a 2px olive-ink (`#3C422E`) outline. They are never borderless inside a band. Multi-image layouts are a 2-column masonry with about 12px gutters (ref-3: two stacked squares beside one tall portrait). Product packshots in the order block sit unframed, square, about 200px.
- **Overlaps:** a circular mint badge with product art overlaps the bottom-left corner of a framed photo (ref-1). Stickers, badges and characters that overlap frames are on-brand.
- **Highlighter swatch:** a torn-edge brush-stroke rectangle behind one key word or phrase of a headline (lime on cream, cream on lime). Use at most one per section.
- **Rules:** dashed olive lines (≈1.5px thick, ≈6px dashes) appear only in the footer. They are not used between content sections.
- **Share of designed graphics:** high. Roughly 70–80% of each email's area is images (headlines, buttons, illustrations, photos, footer tagline). Live text is limited to body paragraphs and legal.
- **Never:** left-aligned editorial layouts, multi-column text, drop shadows (except the checker button shadow), sharp-cornered photos, stock icon sets, gradients, dark mode-style dark bands, centred photos without a frame.

---

## Buttons and links

- **Shape:** a full pill (fully rounded ends), about 330×50px CSS, centred. Width is fixed regardless of label length (ref-1 "Subscribe Now" and "Subscribe and Save $$$" are the same width).
- **Outline:** 1–1.5px olive ink `#3C422E`.
- **Shadow (signature):** a hard offset shadow, about 5px right and 8px down, filled with a **tiny olive/cream checkerboard** (about 4px squares) with an olive outline. It looks like a racing flag or a picnic-cloth echo. It is always present.
- **Fill:** chartreuse/lime (`#D1E048`; `#CCE301` on a chartreuse band) when the band is cream. Cream (`#F6E6D9`) when the band is chartreuse.
- **Label:** olive ink, GT Alpina Typewriter Medium (Courier fallback), 16–18px, centred. Title Case or all caps, playful, often with "!" or "$$$".
- **Build:** the brand ships buttons as images. For a bulletproof HTML version, use a pill `<a>` with the fill, a 1px `#3C422E` border and `border-radius:999px`, and accept that you lose the checker shadow. A wrapper with `box-shadow: 5px 6px 0 #3C422E` is a fair approximation where it is supported. See `assets/ref-button-*.jpg`.
- **Text links:** olive ink, underlined, typewriter. Product names are underlined and wrapped in curly quotes.
- One button per band. There are no secondary or ghost button styles.

---

## Imagery

**Product packshots (site):** squeeze bottles, glass bottles and refill cans standing on a pale grey-white marble ledge against a mottled grey plaster wall. Soft daylight comes from the left and casts one diagonal shadow to the right. The colour is neutral and slightly cool, which lets the chartreuse, yellow and mint labels pop. The bottle is centred with lots of headroom. Use these on cream, framed with the rounded olive outline.

**Lifestyle and food:** two strands.
1. **Bright, flash-y editorial.** Saturated, warm and playful sets: yellow tabletops, red-and-white woven chairs, pink gingham napkins, speckled ceramic plates, denim, a red mohair cardigan, chunky check rugs. Hands squeeze a stream of oil onto avocado toast, yogurt and granola, or vinaigrette. People are cropped at the torso or hands and faces are rarely shown. Light is hard and direct with crisp shadows.
2. **Casual phone-shot home cooking.** Overhead shots on rumpled linen or wood: tinned-fish boards, labneh swirled with oil and paprika, shrimp on a sheet pan, a Sizzle bottle in the frame. It feels real and slightly imperfect, with natural window light.

Also: macro shots of olive oil (a glossy yellow-green pour into a pool, used as a full-bleed hero with white type), and olives on the branch in soft golden light.

**Always:** the green bottle with its lime/yellow/mint label is visible or implied. Oil is shown moving (a drizzle, a squeeze stream, a pour). Colour is high and warm, with greens, yellows and reds.
**Looks wrong:** moody dark Mediterranean still lifes, rustic terracotta and villa scenery, white-seamless e-commerce cutouts, glossy restaurant plating, airbrushed models looking at camera, desaturated "minimal" grading, stock olive-grove panoramas.

**Illustration:** single-weight, slightly wobbly hand-inked line (olive ink), with flat olive fills on solid shapes (boots, hair, olive bodies). The characters are goofy and rubber-limbed: a shocked girl biting her nails, a chef doing a handstand with a pan, a farmer in overalls with a bowl of olives, a gift box with eyes, a piggy bank, olives with faces, sparkle and asterisk "zing" marks. Occasional flat lime or mint spot colour inside (gift ribbon, olive bodies). They are always olive ink and never full colour.

---

## Voice

Excitable, self-deprecating, chatty. Graza writes like a group text from a friend who sells olive oil.

- **Punctuation:** stacked marks are the house style: "!!!", "??", "???", "?!". Stretched letters ("rollllllll"), dropped g's ("Sizzlin' and Drizzlin'!"), emoticons in body copy (":-)").
- **Vocabulary:** casual and slangy: "lil", "Mo EVOO. Mo money", "inspo", "Get 'Em Graza", "a VERY good person". Uses EVOO, Sizzle, Drizzle, Frizzle as names. ALL CAPS for comic emphasis on single words.
- **Humour:** fake statistics and deadpan asides: "Studies show that gifting Graza increases your chances of being a VERY good person by 327%!", "We are not accountants but MORE Graza for LESS money??? That seems like responsible spending to us."
- **Headlines:** short, spoken, often two-part setup and payoff with roman/italic: "We take olives / very seriously." · "You can taste the difference, right?!" · "We Think We're 5 Olives / But what do you think??" · "Always fresh, never blended, 100% extra virgin".
- **Buttons:** 2–4 words, imperative, cheeky: "Subscribe Now", "Get 'Em Graza", "Subscribe and Save $$$", "GET MORE GRAZA", "Leave A Review", "Get Cooking!"
- **Sign-off feel:** affectionate: "We love you right back!!!", "We'll love you forever for it!!"
- Product facts stay accurate and plain: "Single Origin", "Extra Virgin", "100% extra virgin". The joke is in the framing, never in the product claims.

---

## Header and footer

**Header:** no navigation bar, preheader strip or menu. The email opens straight into the first band, with the **GRAZA wordmark centred** at about 130px wide, about 60px from the top. It is olive ink on chartreuse or cream, and white/cream over a photo hero. Characters may peek in from the corners beside the logo (ref-3).

**Footer (identical in all three emails, always on cream `#F6E6D9`):**
1. A dashed olive rule, about 500px wide.
2. A large centred GRAZA wordmark, about 210px wide.
3. The tagline stack in ITC Garamond Condensed, about 32px, 4 centred lines: "Squeezable / Single Origin / Extra Virgin / Olive Oil."
4. A dashed rule.
5. Social icons, centred, olive ink, about 30px, spaced about 60px apart: Instagram, Twitter/X (bird), Facebook, TikTok.
6. A dashed rule.
7. Legal in Courier about 11px, centred, 3 lines: "© GRAZA 2024" / "185 Wythe Ave 2nd Floor Brooklyn, New York 11249" / "Manage Preferences or Unsubscribe" (both links underlined). Update the year; the site now shows © GRAZA 2026.

---

## Assets

| File | What it is / when to use |
|---|---|
| `assets/logo.png` | GRAZA wordmark in olive ink `#3C422E`, transparent, 800px wide, from the site. Use on cream and chartreuse grounds (the header and footer of every email). |
| `assets/logo.svg` | Vector of the same olive wordmark. |
| `assets/logo-dark.png` | The wordmark in light cream `#FFF4EC`, transparent, for dark grounds and photo heroes (as in the ref-1 oil-pour hero). |
| `assets/logo-dark.svg` | Vector of the light wordmark. |
| `assets/product-trio-squeeze-bottles.png` | Sizzle, Frizzle and Drizzle squeeze bottles on marble against grey plaster, 1100px. Range and hero product shot. |
| `assets/product-duo-glass-bottles.jpg` | Sizzle + Drizzle glass bottles on marble, 1100px. For glass launches and the "Duo" set. |
| `assets/product-drizzle-squeeze.jpg` | Single Drizzle (finishing oil, mint label) packshot, 450px. Product cards only. |
| `assets/product-sizzle-squeeze.jpg` | Single Sizzle (cooking oil, lime label) packshot, 450px. Product cards only. |
| `assets/product-frizzle-squeeze.jpg` | Single Frizzle (high heat, yellow label) packshot, 450px. Product cards only. |
| `assets/product-potato-chips-basket.jpg` | Four flavours of Graza potato chips in a green shopping basket on a cream ground, 1100px. For chips or snack campaigns. |
| `assets/lifestyle-drizzle-yogurt-breakfast.jpg` | Drizzle squeezed over yogurt, granola and raspberries on a yellow table with a red chair and pink gingham, 720×1080. Bright editorial hero. |
| `assets/lifestyle-drizzle-vinaigrette-pour.png` | A man pours Drizzle into a terracotta bowl while whisking, with salad beside, 750px. Recipe and "how to use" sections. |
| `assets/lifestyle-sizzle-refill-can-red-cardigan.jpg` | A woman in a red cardigan opens a Sizzle refill can beside the squeeze bottle at the stove, 960×1200. Refill and subscription stories. |
| `assets/lifestyle-drizzle-labneh-overhead.jpg` | Overhead labneh swirled with oil and paprika, Drizzle bottle at the top, 900×1200. The casual home-cooking strand and recipe inspo. |
| `assets/lifestyle-olives-in-hand.jpg` | A hand holding ripe purple olives on the branch, 2161px. Harvest, sourcing and freshness messaging. |
| `assets/lifestyle-olive-branch-wide.jpg` | Wide soft-focus green olives on a branch in golden light, 1500×738. Full-bleed band background (put white/cream type on it). |
| `assets/illo-olive-tap.jpg` | Olive-with-a-tap icon (the Drizzle label mark), on cream `#F6E6D9`. A small section icon above headlines, as in ref-2. Cream ground only. |
| `assets/illo-olive-couple.jpg` | Two smiling olives on a sprig, line art on cream. Margin or seam decoration (ref-3). Cream ground only. |
| `assets/illo-olive-farmer.jpg` | Farmer in a sun hat and overalls carrying a bowl of olives, on cream. Seam or margin character (ref-3 uses it on chartreuse, so it would need re-cutting for that ground). |
| `assets/illo-upside-down-chef.jpg` | A chef doing a handstand holding a pan, cropped from ref-1 on cream. The pan at the far left is slightly clipped, so use it bleeding off the right edge of the email as the original does. |
| `assets/graphic-five-olive-rating.jpg` | Five hand-drawn olives in place of stars, on chartreuse `#D1E02F`. Review requests. Chartreuse ground only. |
| `assets/ref-button-lime-on-cream.jpg` | Reference crop of the lime pill button with its checkerboard shadow ("Subscribe and Save $$$"). Match this when you build buttons for cream bands. |
| `assets/ref-button-cream-on-lime.jpg` | Reference crop of the cream pill button on chartreuse ("Get 'Em Graza"). Match this when you build buttons for chartreuse bands. |
| `assets/ref-social-icons.jpg` | Reference crop of the footer icon row (Instagram, Twitter, Facebook, TikTok) in olive ink on cream. Rebuild the icons as individual linked images at about 30px. |

*Note on illustrations:* clean transparent files of the characters were not available from the site (it serves them as inline/background art). The `illo-*` files are crops from screenshots, so they carry their ground colour. Use each only on its matching ground, or request vector originals from the brand. Characters not captured: the shocked girl, gift-box character and piggy bank (ref-1), and the sparkle/asterisk marks.
