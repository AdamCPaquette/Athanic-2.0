# Huel — Email Brand Kit

Sources: three sent emails (`refs/ref-1` "The Digest" editorial newsletter, dark; `refs/ref-2` sign-up welcome offer, dark; `refs/ref-3` new-product teaser, light) and huel.com (home page and the Bestsellers collection, captured Nov 2026). The tiles are 1200px wide for a 600px email, so every pixel figure below has been halved to CSS pixels.

---

## Essence

Huel sells "nutritionally complete food": powdered meals, ready-to-drink shakes, hot instant meals, bars and greens. Everything is 100% vegan and the brand pitches it as fuel for busy, ambitious people. It carries itself like a confident sports and tech brand rather than a health-food brand. The look is monochrome, with black and white packaging and a bold, slightly squashed grotesque wordmark that is often set vertically on the pack. The work leans on punchy photography and very big, tightly set sans-serif headlines. The tone is direct and a little cheeky ("No Bullshit", "on us. Yum.", fans called "Hueligans"). Colour comes from the photography and from flavours (strawberry red, energy blue, greens green). The brand system itself stays black, charcoal and white.

---

## Colour

All values were measured with `athanic palette` on flat areas of the email tiles, or taken from the site's `page.json`.

### The core: charcoal, black, white

Most Huel emails are **dark-mode by default** (2 of 3 references), built from two close charcoals:

| Hex | Role | Coverage |
|---|---|---|
| `#282828` | **Outer ground.** The email background behind everything: the 20px side gutters, the gaps between cards, and the footer area (social row, address, unsubscribe). | ~25–30% of a dark email |
| `#1d1d1d` | **Card ground.** Every content block sits on a slightly darker card in this colour, so cards read as panels against `#282828`. The same colour fills the dark button in light emails. | ~35–40% |
| `#343434` | **Divider rule** on dark emails: a 2px line between cards, a shade lighter than the outer ground. | hairline |
| `#ffffff` | **All text on dark**: headlines, body, footer, plus the **button fill**. | ~5% |
| `#080f15` | Blue-black ground of the baked editorial banner (the Steven Bartlett cut-out portrait). Use it for "studio black" image backgrounds. It is never an HTML fill. | inside images |

The **light variant** (ref-3) swaps the grounds:

| Hex | Role |
|---|---|
| `#ffffff` | Email ground, edge to edge. There are no cards and no grey panels. |
| `#000000` / near-black | Headlines, nav labels, icons. |
| `#1d1d1d` | Button fill (with white label). |
| ~`#333333`–`#515151` | 2px divider rules. These measured `#515151` at the line's centre, and anti-aliasing lightens a 2px line, so the intended value is probably darker, around `#333`. |
| mid grey, ~`#666666` | Body copy and the legal line. Glyphs are too thin to measure cleanly: the darkest measured pixels were `#868686`–`#898989`, and the visual impression is around `#555–#666`. Treat this as an estimate. |

### Accent colours (from photography, not from the system)

The accents arrive through the hero photograph, never as HTML fills behind live text. Each campaign takes **one** saturated hue from the product or flavour:

- **Strawberry red `#cc222b`**: seamless studio backdrop for the Strawberry Shortcake hero (ref-2). Headlines baked onto it are white plus a deep maroon-black (~`#281819`).
- **Energy blue `#174788` / `#143977`, deep `#0a2776`**: the backdrop for the new-drink teaser hero and banner (ref-3). It has a mottled, light-streaked texture, not a flat fill.
- **Greens green**: on the site, the sparkling greens cans sit on a flat mid-green backdrop. See `assets/product-sparkling-greens-cans-on-green.png`.
- **Sky blue and sun-bleached stone**: in editorial lifestyle photography (ref-1).

### Site palette (seen on huel.com, not yet in the reference emails)

- `#0c0c0d`: site text black and black section grounds (`#0c0c0c` measured).
- `#f5f2eb`: warm cream for site card and section grounds (the "Why Huel works" cards and the testimonials band).
- `#c7f0c4`: pale mint for promo tags ("20% off using code BF26") and the site's promo button.
- `#6e6e6e`: mono label grey.

These are legitimate brand colours. The emails seen so far do not use cream or mint, though, so introduce them sparingly, for example a mint promo-code strip. Do not re-skin an email in cream.

### Combinations actually used

- White text and white buttons on `#1d1d1d` cards, inside a `#282828` frame. This is the house default.
- Black text and black (`#1d1d1d`) buttons on white, with black rules.
- White and near-black headline type baked onto a single saturated photographic colour (red, blue).
- White headline type baked over full-colour lifestyle photography.

**Never seen:** coloured HTML panels, gradients, coloured text, coloured buttons, or more than one accent hue per email.

---

## Typography

### What the brand really uses

- **Site:** **Suisse Intl** (400/500/600) for everything. **Suisse Works Italic** (a serif italic) is used for single emphasis words in headings ("Shop *your* way", "Why Huel *works*", "*Benefits* of Huel"). **Suisse Intl Mono** is used for small uppercase labels (12px, uppercase, grey `#6e6e6e`, e.g. "BESTSELLER").
- **Emails, live text:** a system **Helvetica / Helvetica Neue → Arial** stack. All live copy in the references renders in Helvetica.
- **Emails, baked headlines:** a heavy neo-grotesque, Helvetica Neue Bold or Neue Haas Grotesk Display Bold in feel. It is set very tight, in sentence case, sometimes mixing sizes inside one lockup. The serif italic from the site has not appeared in any email.

### Roles

| Role | Real face | Google Fonts stand-in | Fallback stack | Habits |
|---|---|---|---|---|
| **Display** (hero lockups, baked into images) | Helvetica Neue Bold / Neue Haas Grotesk Display (emails); Suisse Intl Semibold (site) | **Inter Tight** 700 (or Inter 700) | `"Helvetica Neue", Helvetica, Arial, sans-serif` | Huge and tight. "The Digest" fills ~80% of a 560px hero, about 120px cap-to-cap per line. Tracking is negative (about −2% to −4%) and leading is about 0.9–1.0. Always **sentence case**, never all caps. The signature move is the **size-jump lockup**: three lines at ~32px, then one key word at 2–3× that size ("Habits to follow from The Diary of a CEO **guests**", "How to create your own **motivational mantra**", "Healthy eating habits to teach **your children**"). White over photos; black or white on flat colour. Left-aligned or right-aligned to the image edge, or centred for a single word mark. |
| **Section headings** (live HTML) | Helvetica Bold | Inter 700 | `Helvetica, Arial, sans-serif` | Bold 700, sentence case or Title Case. ~20px for in-card headings ("How to claim:", "Ask a Nutritionist", "Something Exciting is Brewing at Huel") and ~26–28px for a primary heading ("Thanks for signing up", "What are you waiting for?"). Centred, with normal tracking. An emoji often ends the line after two spaces (🙌, 👀). |
| **Body** | Helvetica Regular | Inter 400 | `Helvetica, Arial, sans-serif` | About **16px on 24px** (1.5). Centred, in measures of roughly 470px (about 45px inset from each side of a card). White on dark; mid grey on white. Paragraphs are separated by a full blank line (about 24px). Bold is used inline for product names, dates and the code ("**Strawberry Shortcake Black Edition**", "**August 13th**"). |
| **Promo code / key line** | Helvetica Bold | Inter 700 | as above | About 20px bold. The code itself is set in ALL CAPS because codes are caps ("STRAWBERRY-Q8UI7H"), with money-face emoji either side of the "Your exclusive code" line. |
| **Fine print** | Helvetica Regular | Inter 400 | as above | About 12px on 18px, centred under the button inside the card, starting with an asterisk ("*Offer is only valid on a minimum spend of $66…"). |
| **Labels / small caps** | Suisse Intl Mono (site only) | **IBM Plex Mono** 400 or DM Mono | `"IBM Plex Mono", "Courier New", monospace` | 12px, uppercase, grey. It is a site device. It is fine for an eyebrow label in email, but it has not been seen in the references. |
| **Buttons** | Helvetica Bold | Inter 700 | as above | ~15px bold, sentence case, no tracking. |
| **Emphasis italic** (site) | Suisse Works Italic | **Newsreader Italic** or Source Serif 4 Italic | `Georgia, "Times New Roman", serif` | One word per heading, in the same size and weight as the sans around it. It is site-only so far. If you use it in email, bake it into an image and use it once. |

### Live versus baked

- **Baked into images:** every hero headline (the logo plus the headline over the photo), every editorial article banner headline, and the ref-3 "NEW Product Loading… / August 13th / Set reminder" banner, including its button.
- **Live HTML:** everything after the hero: card headings, body, promo codes, step lists, fine print, all CTA buttons below the hero, product card names ("Powder v3.0", "Black Edition"), nav tiles ("Shop Huel", "Account Login"), the social row, the address and the unsubscribe links.

A typical email is about 40–55% image area by height, but **all of the big type is inside images**, and all of the reading copy is live.

---

## Composition

### Frame

- **600px email.** Content blocks are **560px wide with 20px gutters** on each side. Hero images are inset the same way, not full-bleed to 600.
- On dark emails, each content block is a `#1d1d1d` card on the `#282828` ground. There are no rounded corners: everything is square.
- **How sections meet:** card → ~12px gap → **480px-wide, 2px rule** (`#343434`, centred, so it is inset 40px from the card edges) → ~12px gap → next card. The rule-in-the-gap is the house signature. It appears between nearly every pair of blocks, including above the nav tiles, above the social row and above the address. Occasionally two cards meet with just a ~12px gap and no rule (ref-2, the hero into the "Thanks for signing up" card).
- On light emails the cards disappear and only the **480px, 2px black rules** separate sections on white.

### Inside a card

- Image cards: the image fills the card's full 560px width at the top. Below it sits text in a centred column with **~48px top padding**, body copy, **~40px** to the button, and **~40px** bottom padding. The rhythm is generous and even, and it repeats identically for every article.
- Text-only cards: ~48px top and bottom padding, the heading at ~20–28px, **~20px** heading-to-body, and **~40px** body-to-button.
- Split card ("Ask a Nutritionist"): a ~197px square image is flush left inside the card, and the text column on the right is centred (heading, 4 lines of body, button). This is the only asymmetric layout seen.
- Two-up grids: two cards of **268px with a 24px gutter**. Used for product tiles (a cut-out pack on a `#1d1d1d` studio ground, with the bold white name below) and for the closing nav tiles.

### Alignment and density

- **Live text is centred, almost without exception.** The legal/address line is the one left-aligned element (it starts at the rule's left edge).
- Each block carries one idea: a hero, then one card per message, each with one button. The Digest stacks four editorial cards with the same image → blurb → "Read more" rhythm. The welcome email stacks offer → how to claim → "what are you waiting for" → products.
- Emails run long and narrow (~3,000px tall) and never cram. There are no side-by-side text columns apart from the split card.

### Signature moves

1. A **hero photograph with the white Huel® wordmark baked at top-centre** (~70px wide) and a giant tight sans headline over or beside the subject.
2. **Size-jump headline lockups**: small lines, then one huge word.
3. The **charcoal card stack separated by inset 2px rules**.
4. **Square white buttons** on dark (square black on light).
5. The **closing nav pair** of tiles ("Shop Huel" with a house icon, "Account Login" with a search icon), then the **social row**.

### Never

Rounded cards, drop shadows, gradients, coloured panels behind live copy, left-aligned body paragraphs, all-caps headlines, serif body text, decorative dividers or ornaments, crowded multi-column product grids (the maximum seen is 2-up), and pill buttons in email (pills are a site-only habit).

---

## Buttons and links

- **Shape:** a square-cornered rectangle with **0 radius** and no border or shadow.
- **Size:** about **138 × 54px** for short labels ("Read more", "Shop now", "Claim now"). The button grows with the label: "Ask us a question" is ~183 × 54px. Horizontal padding is ~30px or more, and height is always ~54px.
- **Colour:** on dark grounds, a `#ffffff` fill with a black (`#000`/`#1d1d1d`) label. On white grounds, a `#1d1d1d` fill with a white label.
- **Label:** Helvetica Bold, ~15px, **sentence case**, 2–3 words, no arrows or icons. Examples: "Read more", "Shop now", "Claim now", "Ask us a question", "Shop Huel", "Set reminder".
- **Placement:** centred below the copy, one per card. The same label can repeat down an email ("Read more" ×3, "Shop now" ×2).
- **Exception:** the white "Set reminder" button baked into the ref-3 banner has a slight radius (~6px) and is left-aligned. Inside a designed banner image a softer button is acceptable, but live HTML buttons stay square.
- **Text links:** "Open in browser", "Unsubscribe" and "Manage my preferences" are **underlined**, in the text colour of their ground (white on dark, black on light), with no colour change. "Unsubscribe | Manage my preferences" are separated by a pipe with spaces.
- The site uses pill buttons (9999px radius, 13px/500 label, 0.48px tracking) in black or mint `#c7f0c4`. Do not carry this into email unless deliberately echoing the site.

---

## Imagery

### Lifestyle and editorial photography

- **Subjects:** real, diverse, fit-but-not-bodybuilder adults. One person is the subject, or a small group in silhouette. They are mid-life and mid-activity: wiping sweat with a bottle against the forehead, hiking along a ridge, standing in a bright hallway holding a shaker. Faces show genuine expressions (eyes closed, a laugh, a side glance), not a posed stock smile.
- **Settings:** outdoors under big skies (chalky white rock, scrub, cumulus cloud) or modern pale interiors (white walls, light wood floor).
- **Light and colour:** **hard daylight with crisp shadows**, high contrast, and slightly desaturated earth tones under a vivid blue sky. Skin is glossy with sweat. The grade is clean and contemporary, not warm or vintage.
- **Framing:** a close crop, often from a low angle looking up against the sky. Subjects sit off-centre to leave space for a headline. The Huel shaker or bottle appears naturally in the hand or in the frame, logo visible but not staged.
- **Texture:** real grain and sharp detail. A wide-angle tilt is acceptable (the children's-habits image is shot at a playful Dutch angle).

### Product photography

- **Saturated seamless studio sets:** the product (black pouch, white-and-black shaker) stands on a single bold colour backdrop with real flavour ingredients scattered at its feet (fresh strawberries on red). The light is a soft key from the front left, with short grounded shadows. Product is centre-right and the headline is top-left.
- **Black studio:** packs and bottles on pure black with rim lighting and a glossy reflection (site: the Black Edition duo and the sachets fan).
- **Cut-outs:** packs on white or transparent, used for product tiles. In email, these packs sit on the `#1d1d1d` card ground with a soft floor shadow.
- **Warm food still life (site):** pasta, a bar and a pour shot against amber or terracotta with dramatic raking window-light shadows and visible steam. Use it for Hot & Savory Meals and bars.
- **Teaser:** a deliberately blurred product held up in a hand against a saturated textured backdrop (blue), for "coming soon" moments.

### Portraits (editorial)

Guest or expert portraits are cut out on a near-black ground (`#080f15`), with the person's name in giant, very low-contrast type behind them. They are serious and direct-to-camera, dressed in black.

### Illustration

There is one illustration style, used for the "Ask a Nutritionist" feature. It is a **chunky black-outline cartoon** with flat fills: off-white `#edefe7`, salmon pink `#fe9899`, charcoal `#36353d`, putty `#cbc8b6`, and a spot of red-orange. A **Huel bottle character** (black cap, white body, vertical "Huel") with a gold halo stands smugly next to a sweating, worried rival jar. It is playful and slightly irreverent, in an editorial comic register. Use it only for community, Q&A or myth-busting content.

### What would look wrong

Soft pastel "wellness" styling, beige-on-beige flat lays, rustic wood-and-linen kitchens, wheatgrass and leaf illustrations, glowing-fruit splash composites, stock gym-bro flexing, heavy vignettes or filters, collage clutter, multiple products jumbled in one shot, and any image where the brand colour is a tint or wash instead of a real backdrop.

---

## Voice

- **Tone:** confident, friendly and plain-spoken. It talks like a well-informed mate, not a clinic. It is light on exclamation marks, and they appear only in short asides ("Explore what we've got in store for you!").
- **Vocabulary:** "Hueligans" for customers, "Huel family", "kickstart your journey", "fuel", "complete nutrition", "on us". The site adds "No Bullshit" and "Love it or your money back".
- **Habits:**
  - Short, dry sign-offs after a sales line: "…a bag of **Strawberry Shortcake Black Edition**, on us. Yum."
  - Parenthetical asides: "(patience is a virtue, after all)".
  - Trailing ellipses for teasing: "give you a sneak peek…", "NEW Product Loading…".
  - **Emoji as punctuation** at the end of headings and lines, placed after two spaces: 🙌 👀 🤑 👇. Use one per heading at most.
  - Bold for the thing you must remember (the product, the date, the code).
  - US spelling for the US list ("favorite"), with curly apostrophes.
- **Headlines:** questions and invitations in sentence case. "What are you waiting for?", "Can't wait to get your hands on Huel?", "Thanks for signing up", "Prepare for next level energy", "How to create your own motivational mantra". Editorial titles read as article titles.
- **Buttons:** imperative and 2–3 words: "Shop now", "Read more", "Claim now", "Ask us a question", "Set reminder".
- **Body:** usually 1–3 sentences per card. Editorial blurbs credit the writer or expert ("Writer Chloe Gray explains how.", "Nutritionist Jess looks at…").

---

## Header and footer

### Header (every email)

- The ground colour runs to the top. The first line is **"Open in browser"**: centred, ~12px, underlined, white on dark or black on light, with ~12–20px of space above and below it.
- **There is no separate logo bar or navigation.** The **Huel® wordmark is baked into the top-centre of the hero image**, in white, ~70px wide (~140px in the 2× tile), with ~25px clear space above it. The hero follows immediately. If a hero ever cannot carry a logo, place `assets/logo-dark.png` (on dark) or `assets/logo.png` (on light), centred at ~70–90px wide.

### Footer (identical structure in all three)

Each block below is separated by the same 480px, 2px rule:

1. **Nav tiles:** two 268 × ~118px tiles. "Shop Huel" has a house outline icon; "Account Login" (or "Account login") has a magnifier icon. The icon is ~22px above a ~17px bold label, both centred. On dark they are `#1d1d1d` cards; on light they are just text on white between rules.
2. **Social row:** five ~24px solid or outline icons, evenly spaced across ~380px and centred. In order: Community/forum (speech bubble with dots), Instagram, TikTok, YouTube, Reddit. They are white on dark and black on light.
3. **Legal line:** ~12px, **left-aligned** to the rule's left edge.
   - US list: "Huel Inc, 45 Main Street, Suite 604, Brooklyn, NY 11201, United States"
   - UK list: "HUEL LTD is a limited company registered in England and Wales with registered number 07907551 with its registered office at Unit 6 Icknield Way Industrial Estate, Icknield Way, Tring, United Kingdom, HP23 4RN"
4. **Unsubscribe | Manage my preferences:** ~15px, underlined, centred, with ~40px of space above and below.

Product tiles ("Powder v3.0", "Black Edition") can sit just above the nav tiles in commerce emails.

---

## Assets

| File | What it shows | When to use |
|---|---|---|
| `assets/logo.png` | Huel® wordmark, black (`#010102`) on a transparent ground, 3537 × 1346. A clean master from huel.com. | Light grounds. For a white version, recolour this file to `#ffffff` in your design tool. It is a single flat colour, so it recolours cleanly. |
| `assets/logo-dark.png` | Huel® wordmark in white on `#0c0c0c`, cropped from the site footer. **Only 122 × 58px** and not transparent. | Quick reference or small use on near-black only. For anything larger than ~60px wide, recolour `logo.png` instead. |
| `assets/illustration-ask-a-nutritionist.jpg` | The cartoon of the haloed Huel bottle next to a sweating rival jar, cropped from ref-1 (394 × 393). | Ask a Nutritionist, Q&A, myth-busting and community blocks. Use it at ≤197px wide in a split card. It is low-res, so do not enlarge it. |
| `assets/icon-home-black.png` | House outline icon from the footer nav tile (small crop). | The "Shop Huel" nav tile on light emails. Redraw or source a matching 2px-stroke outline icon for retina. |
| `assets/icon-search-black.png` | Magnifier outline icon from the footer nav tile (small crop). | The "Account Login" nav tile on light emails. |
| `assets/icons-social-row-black-on-white.png` | Strip of the 5 footer social icons in black: forum, Instagram, TikTok, YouTube, Reddit. | A reference for the order, size and style of the light footer. Rebuild it with individual icons for links. |
| `assets/icons-social-row-white-on-dark.png` | The same strip in white on `#282828`. | A reference for the dark footer. |
| `assets/product-black-edition-rtd-and-bag-on-black.jpg` | Black Edition chocolate ready-to-drink bottle beside a matte black Black Edition pouch on pure black, rim-lit (1080 × 720). | Black Edition heroes and dark product cards. It sits seamlessly on `#1d1d1d`/black. |
| `assets/product-black-edition-rtd-vanilla-cutout.png` | Close cut-out of a Vanilla Black Edition bottle, cropped at the bottom (700 × 800). | Ready-to-drink feature blocks and flavour callouts. Let it bleed off the bottom edge of a card. |
| `assets/product-powder-bags-black-and-white.png` | Black Edition and Powder v3.0 pouches side by side on white (640²). | "Powdered meals" range tiles and light emails. |
| `assets/product-hot-savory-meal-pot-pouch-bowl.png` | Hot & Savory pot, pouch and a black bowl of pasta on white (640²). | Hot Instant Meals range tiles. |
| `assets/product-daily-greens-pouch-and-can.png` | Daily Greens pouch (green leaf print) and a Sparkling Greens can on white (640²). | Greens & Superfoods range tiles. |
| `assets/product-sparkling-greens-cans-on-green.png` | Two Sparkling Greens cans (Strawberry Lemon, Pink Grapefruit) on a flat green seamless backdrop (850 × 1200). | Greens launches. It is the model for the single-colour-backdrop hero style. |
| `assets/product-black-edition-sachets-on-black.jpg` | A fan of Black Edition single-serve sachets in multiple flavours on a charcoal gradient (690²). | Variety box, sampler and trial offers. |
| `assets/product-bar-peanut-caramel.jpg` | A bitten Peanut Caramel Complete Nutrition Bar floating against warm tan with window-light shadows (640²). | Bars and on-the-go content. |
| `assets/lifestyle-chocolate-shake-pour.jpg` | Chocolate shake pouring from a black shaker into a glass on a brown gradient (640²). | Taste and flavour stories, and protein messaging. |
| `assets/lifestyle-hot-pasta-bowl-steam.jpg` | A steaming bowl of pasta in a black bowl, amber light and raking shadows (640²). | Hot meals and comfort-food stories. |
| `assets/lifestyle-man-with-shaker-kitchen.jpg` | Torso of a man in a black Huel® tee holding the white Huel shaker in a modern kitchen (976 × 1303). | Routine, merch and free-t-shirt offers, and subscription stories. |
| `assets/graphic-ingredients-circles.png` | Overlapping circles of the raw ingredients (flaxseed, coconut and powder, oats, peas) on transparent (476 × 406). | "What's inside", ingredients and science blocks. It works best on white or cream. |

**Not provided (couldn't obtain clean copies):** a transparent white logo (recolour `logo.png` instead), the reference-email hero photographs (they carry baked headlines), and full-resolution icons.

**Housekeeping:** a stray copy of the illustration crop is at `/tmp/kit-huel-5XjAOt/assets-illus-tmp.jpg`, and scratch crops are in `/tmp/kit-huel-5XjAOt/work/`. Both can be deleted. They are not part of the kit.
