# Liquid Death — Email Brand Kit

All pixel values are **email CSS pixels on a 600px-wide email** unless stated. The reference tiles are rendered at 2×, so I halved what I measured on them. Colours were measured with `athanic palette`, not picked by eye.

---

## Essence

Liquid Death sells canned mountain water, flavoured sparkling water, iced tea and "easy-drinking" energy drinks. It markets them like a heavy-metal band or a horror film: blackletter logo, melting-skull illustrations, product names such as *Mango Chainsaw*, *Rest In Peach* and *Killer Cola*, and the taglines **"Murder your thirst"** and **"Death to plastic bottles."** The joke only works because the execution is deadpan and premium. The emails look like a luxury spirits brand (black ground, gold logo, gold buttons, white type) and read like a stand-up comedian wrote them. The design stays quiet so the copy and the commercials carry the comedy. A lot of the brand's work is celebrity and brand collaborations (Van Leeuwen, Bad Birdie, Feastables/MrBeast, Gears of War, Sixt), and the emails present them as co-branded "limited edition" events.

---

## Colour

The email palette is tiny and never changes from send to send. Black, white and one gold do all the work. Colour enters only through photography and can artwork.

| Hex | Role | Coverage in an email |
|---|---|---|
| `#000000` | **Ground.** Pure black is the background of the whole email, edge to edge, including the header and footer. No email I saw had a white or tinted section. | ~60–75% (everything that isn't a photo) |
| `#FFFFFF` (measured `#FEFEFE`) | **Text and rules.** Headlines, body copy, inline links, footer links and legal text, the heavy horizontal rules, and the social-icon discs. | ~5% (thin, but everywhere) |
| `#D2AC5B` | **Button gold.** Flat fill of every CTA button. It is the only flat accent colour used as HTML. | ~1–2% (one or two buttons) |
| `#F4D9A7` → `#F5C868` | **Logo gold gradient.** The wordmark is a metallic gradient from pale champagne at the top (`#F4D9A7`/`#EBD5A7`) to warm yellow-gold at the bottom (`#F5C868`/`#F8CB77`). It is always baked into an image; never reproduce it as a CSS colour. | logo only |
| `#D3BA79` | **Ornament gold.** The double rules and script lettering of the "Limited Edition" divider graphic. Slightly cooler and paler than the button. | divider graphics only |
| `#1B1A1A` | **Studio backdrop.** The near-black sweep behind product still-lifes (UroClub shots). It sits on the `#000` ground as a slightly lifted rectangle. | inside photos only |

**Combinations actually used:** white text on black; black text on the gold button; gold logo on black; white rules on black. Nothing else. You won't see gold body text, coloured headlines, grey text, tinted panels or gradients in HTML.

**Website colours (for reference, not for email grounds):** the site is the opposite of the emails. It uses a white ground, near-black text (`#151515` on h3), black-filled buttons, and full-bleed **saturated gradient banners** per product line: violet/purple for energy, hot magenta for soda, acid green for iced tea, electric blue for mountain water (see the `banner-*` assets). These loud colours appear in email only *inside* product imagery. Don't use them as section fills unless a campaign explicitly calls for a site-style banner image.

---

## Typography

### Faces

| Role | Real face (emails / site) | Google Fonts substitute | Fallback stack |
|---|---|---|---|
| Logo / display wordmark | Custom blackletter (the "Liquid Death" mark). **Always an image.** | *(do not substitute; use the asset)* | — |
| Collab script ("Limited Edition", partner marks) | Copperplate-style script lettering, baked into images | *(do not substitute)* | — |
| Headlines | **Acumin Pro Condensed** Bold/Semibold (site loads `acumin-pro-condensed` 400/700). Two of the three emails rendered the headline in a Roboto-Condensed-like fallback, so the live headline font does fall back in some clients. | **Roboto Condensed** 700 (alt: Barlow Semi Condensed 600) | `"acumin-pro-condensed", "Acumin Pro Condensed", "Roboto Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif` |
| Body | **Acumin Pro Condensed** Regular | **Roboto Condensed** 400 | same stack |
| Buttons | Acumin Pro Condensed Bold | Roboto Condensed 700 | same stack |
| Footer nav links | Acumin Pro Condensed Bold | Roboto Condensed 700 | same stack |
| Legal | Acumin Pro Condensed Regular | Roboto Condensed 400 | same stack |

The site's `page.json` reports `"Acumin Pro"` on body/h2/h3/p, with the condensed cuts loaded. The site also declares Barlow Condensed, Inter, Poppins and others; these belong to embeds and popups and are not brand faces.

### Habits (600px email)

- **Headline (the "dek" between rules):** ~21–22px, bold, **sentence case** (not caps), normal tracking, line-height ~1.35 (~29px). Left-aligned, full content width, one or two lines. It reads as a sentence and often ends with a full stop or "!". Examples: "We teamed up with Van Leeuwen Ice Cream so you could chug a sparkling hot fudge sundae." / "Spare yourself. Take our survey."
- **Body:** ~16–17px regular, white, line-height ~1.55 (~26px), left-aligned, ragged right. Paragraphs are separated by one blank line (~16–18px). The condensed face fits a lot of words per line (~95 characters on 580px).
- **Inline links:** same size and colour as body, plain underline ("buy it on Amazon right now.").
- **Button labels:** ~17–18px bold, **ALL CAPS**, black, tight/normal tracking (the site adds 1px tracking on buttons; emails look closer to 0–0.5px).
- **Footer nav (FAQ / PRIVACY POLICY / CONTACT):** ~20px bold ALL CAPS, white, stacked one per line ~38px apart, left-aligned.
- **Legal:** ~12–13px regular, white, sentence case, lines spaced ~40px apart (very airy).
- The emails don't use big display type in HTML. The largest live text is the ~22px headline. Anything bigger (product names, "URO club", partner logos, "Limited Edition") is baked into an image.
- The **site** sets headings in condensed bold ALL CAPS at large sizes (h2 60px, h3 32px uppercase): "MURDER YOUR THIRST", "KILLER MERCH". If a campaign needs a big shouty title in email, set it in that style (condensed bold caps, white on black, tight leading ~1.0), but note the three reference emails never do this as live text.

**Live vs baked:** live HTML covers the headline, body, links, buttons, footer links and legal. Baked images cover the logo and partner lockups, "Limited Edition" divider, product cans, campaign titles over photos ("URO club / Bad Birdie × Liquid Death"), and the video play triangle.

---

## Composition

- **Width & margins:** 600px email, black to the edges. Content sits in a **580px column with ~10px side gutters**. That gutter is unusually tight, and it gives the brand its slightly raw, newsletter-ish edge. Photos also sit in this 580px column (inset 10px), not truly full-bleed.
- **Header block:** ~48px black above the logo. The logo (or co-brand lockup) is centred, ~120px wide for the stacked mark and ~170px for the horizontal wordmark. ~45px of black follows before the first rule.
- **The signature rule sandwich:** the headline always sits **between two heavy white horizontal rules** (~2–3px, full 580px width), with ~12px padding above and below the text. This is the most recognisable move in the system. The same heavy white rules also divide the footer into bands (above the social icons, below them, below the footer nav).
- **Sections meet by black space and rules,** never by colour changes. Typical gaps: rule → hero image ~22px; image → body copy ~24px; body → button ~35px; button → next section ~70px; last button → footer rule ~40px.
- **Hero:** a commercial still or GIF in the 580px column, roughly square to 4:5 portrait, with a **semi-transparent white play triangle** (no circle, no shadow) laid over the centre when it links to a video.
- **Product moments:** a single can, large (~300px wide, centred), cropped by the frame at the bottom or top so it feels monumental. Sometimes a baked gold ornamental divider sits above it ("—— *Limited Edition* ——").
- **Grids:** when there are several images, use a two-up row (two ~285px tiles, ~10px gutter) followed by a full-width 580px image ~10px below. Tight gutters and no captions.
- **Rhythm:** short emails, one idea each. The pattern is headline → hero → 1–2 short paragraphs → button, optionally a second beat (product + one-liner + button), then the footer. One email (survey) is text only: greeting, four one-sentence paragraphs, button.
- **Alignment:** text is **left-aligned**; logo, images, buttons and social icons are **centred**. Footer links and legal are left-aligned.
- **Designed graphics vs HTML:** roughly half and half. Photography and baked lockups take most of the height, but every word of copy is live HTML.
- **Never:** white or coloured section grounds, rounded cards, drop shadows, gradients in HTML, centred body copy, emoji, multiple button colours, outlined or ghost buttons (the site popup uses one; the emails don't), product grids with prices, discount badges or countdown timers.

---

## Buttons and links

- **Shape:** sharp rectangle, **0 border-radius**, no border, no shadow.
- **Fill:** `#D2AC5B` flat gold. **Label:** black (`#000`), bold condensed, ALL CAPS, ~17–18px, centred.
- **Size:** 48px tall. Width hugs the label with ~48–50px horizontal padding: "HELL YES" ≈ 160px wide, "WATCH COMMERCIAL" ≈ 236px, "WATCH THE COMMERCIAL" ≈ 264px. Always centred in the column.
- **Usually one button per beat** and at most two per email.
- **Labels:** either a deadpan enthusiastic shout ("HELL YES", the brand's default CTA, also used for the site's signup) or a plain literal action ("WATCH THE COMMERCIAL", "WATCH COMMERCIAL"). Avoid generic "SHOP NOW" in email. "HELL YES" is the house style.
- **Inline links:** white, underlined, same size as body.

---

## Imagery

**Commercial stills (email heroes):** frames from the brand's comedic TV spots. Real people mid-action doing something absurd with the product: chugging a can while foam pours down their face and shirt, a gloved golfer unscrewing a golf-club urinal. Warm, slightly underexposed indoor light, or bright hazy daylight with shallow depth of field. Tight, cinematic framing, often an extreme close-up of hands or a face, with visible film grain. The mood is a straight-faced performance of a ridiculous premise.

**Comedic stills / key art:** a posed, flat-on group photo in harsh midday sun, deep saturated colour (vivid green golf course, blue sky). Subjects are often older men or unexpected casting, looking skyward with blank expressions, holding cans. Campaign title lettering is baked into the lower third in white.

**Product renders:** hero cans with gold rims and lids and **condensation droplets**, either on pure black or transparent cutouts. On the site they float tilted at ~10–15° in pairs over saturated gradient fields. The can art always shows the blackletter logo plus the melting-skull illustration in gold, white or silver line work.

**Product still-life (merch/collabs):** single object on a near-black studio sweep (`#1B1A1A`), raking hard side light, crisp specular highlights, generous negative space, the object often cropped dramatically.

**Illustration:** hand-drawn, heavy-metal / tattoo-flash line work. Skulls dissolve into dripping, melting strands, reapers' scythes and pickaxes, banner ribbons. It is rendered in metallic gold on black (Country Club badge, popup skull) or single colour on the cans.

**What looks wrong:** bright airy white-background lifestyle shots, smiling stock-photo wellness models, pastel palettes, cute or cartoony illustration, gore or real violence (the "death" is always comic, never graphic), plastic bottles (the brand is explicitly anti-plastic), and polished CGI without grain or humour.

---

## Voice

Deadpan, irreverent, self-aware. It sounds like a heavy-metal-loving copywriter who also knows marketing is ridiculous. The copy takes absurd ideas completely seriously, then undercuts them with a dark or childish punchline. It writes short sentences, asks itself a rhetorical question and answers it ("How? All you have to do is…", "Uroclub? Is that a golf club you urinate in? It sure is."), and speaks to the reader as "you".

- **Vocabulary:** death and violence puns used lightly (murder, killer, spare, scrap them for parts, conquer the human race), plus casual intensifiers ("literally", "massively", "extremely limited"). Mild profanity is fine ("suck", "hell"). Anything stronger is out.
- **Urgency is always a joke:** "Hurry because Hot Fudge Sundae will be gone faster than your childhood." / "Hurry because there are less than 100 of these special edition UroClubs in existence."
- **Self-mockery about marketing:** "Surveys suck. But this one is literally just three questions…" / "add more power to our marketing robots…or scrap them for parts." / (site) "agree to be brainwashed by Liquid Death marketing through rare (but hilarious) emails."
- **Headlines:** one plain declarative sentence, sentence case, often a pun or a twist. "Spare yourself. Take our survey." / "Introducing Liquid Death x Bad Birdie Edition Uroclub!"
- **Collabs** are written "Liquid Death x Partner" with a lowercase x in copy; in baked lockups a small × sits between the marks.
- **Punctuation:** full stops on headlines, occasional "!", ellipsis written as "…" with no spaces, "Yes." as a one-word opener. No emoji, no ALL-CAPS shouting in body copy.
- **Buttons:** "HELL YES" or a literal verb phrase.
- **Greeting:** first-name personalisation is used in plain-text-style sends ("Hello Andrew,").

---

## Header and footer

**Header (every email):** black ground and no navigation bar, pre-header link or "view in browser" line. Only the centred gold logo, with ~48px of space above it:
- Solo sends use the **stacked gold "Liquid / Death"** mark (`assets/logo.png`), ~120px wide.
- Collab sends use a stacked lockup: the **horizontal gold wordmark** (`assets/logo-horizontal-gold.png`, ~170px wide) above a small "×" and the partner's logo in the same gold gradient, all centred. Build the partner half as a baked image in matching gold.

The header is followed directly by the rule–headline–rule band.

**Footer (identical on all three emails), top to bottom:**
1. Heavy white rule (full 580px).
2. Five **white circular social icons** with black glyphs, ~31px discs ~21px apart, centred: Instagram, YouTube, TikTok, Facebook, Spotify (`assets/icons-social-row.png` shows the reference look; rebuild each as an individual linked image).
3. Heavy white rule.
4. Stacked bold caps links, left-aligned: **FAQ**, **PRIVACY POLICY**, **CONTACT**.
5. Heavy white rule.
6. Small white legal lines, each ~40px apart, left-aligned:
   - `Unsubscribe`
   - `© 2024 Liquid Death Mountain Water. All rights reserved.` (update the year)
   - `Supplying Demand Inc., 4077 Redwood Ave., Los Angeles, CA, 90066`
7. ~60–80px of black below.

---

## Assets

| File | What it is / when to use |
|---|---|
| `assets/logo.png` | Stacked gold-gradient "Liquid Death" wordmark on black, cropped from a reference email (290×225 at 2×; display ~120px wide). The default email header logo. |
| `assets/logo-dark.png` | Same gold-on-black stacked mark, saved as the dark-ground variant. In this brand the dark-ground logo *is* the email logo. |
| `assets/logo-horizontal-gold.png` | One-line gold wordmark on black, cropped from the Van Leeuwen email (380×82 at 2×; display ~170–190px). Use it as the top half of collab lockups or where a wider, shorter mark fits. |
| `assets/logo-black.svg` | Clean vector one-line wordmark in black, from the website. Use it on light grounds or as the master for recolouring (it can be filled white or gold for a crisp version). |
| `assets/logo-black-on-white.png` | High-res (2160×1278) black wordmark on white from the site. Only for light grounds, which emails don't use. |
| `assets/divider-limited-edition.png` | Baked gold "—— *Limited Edition* ——" ornament with double rules, full 600px width at 2×. Use it above a limited or collab product shot. |
| `assets/icons-social-row.png` | Reference crop of the footer social row (white discs, black glyphs). Match this look; ideally rebuild as five separate linked icons. |
| `assets/badge-country-club.png` | Gold Liquid Death Country Club skull-and-scythes badge on black (screenshot quality, ~650px). For loyalty/"Country Club" mentions at ≤300px display width. |
| `assets/product-can-mountain-water-sparkling.png` | Black can with gold skull, sparkling Mountain Water, transparent cutout. The flagship product; it sits naturally on the black ground. |
| `assets/product-can-mountain-water-still.png` | White and navy still Mountain Water can, cutout. |
| `assets/product-can-mango-chainsaw.png` | Gold Mango Chainsaw sparkling-water can, cutout. |
| `assets/product-can-doctor-death.png` | Purple Doctor Death soda-flavoured sparkling water can, cutout. |
| `assets/product-can-killer-cola.png` | Royal-blue Killer Cola can with condensation, cutout. |
| `assets/product-can-sweet-reaper-tea.png` | Gold and black Sweet Reaper iced tea can, cutout. |
| `assets/product-can-blood-zero-energy.png` | Tall red, purple and white Blood Zero sparkling energy can, cutout (limited edition). |
| `assets/lifestyle-mountain-water-cans-night-river.jpg` | Still and sparkling Mountain Water cans floating over a moody blue night forest river (1500×743). The most on-brand atmospheric hero for water. Keep any copy on the dark left side. |
| `assets/banner-soda-cans-magenta.jpg` | Doctor Death and Cherry Obituary cans on a hot-magenta gradient (site banner; includes a tiny legal line bottom right, so crop it off or keep the claim). |
| `assets/banner-iced-tea-cans-green.jpg` | Rest In Peach and Dead Billionaire tea cans on an acid-green gradient (site banner; contains a tiny legal line). |
| `assets/banner-energy-cans-purple.jpg` | Blood Zero and Subliminal Lime energy cans on a violet gradient (site banner). |
| `assets/lifestyle-collab-spill-bar-scene.jpg` | Feastables × Liquid Death key art: MrBeast in a dim bar, soaked in spilled drink, holding a can. A good example of the commercial-still style. It is collab-specific, so use it only for that partnership or as an art-direction reference. |

**Not obtained (crop or request if needed):** the gold skull illustration from the site's signup popup (only available as a low-res screenshot), clean transparent gold logos, partner logos, and the video play-triangle overlay (recreate it as a ~70px semi-transparent white triangle, roughly 60% opacity). I couldn't measure the site's gold link colour reliably from the screenshots.
