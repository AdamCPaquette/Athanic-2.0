# Liquid Death section library

Fifteen sections for assembling Liquid Death emails. Each email should look like the brand's own sends: black to the edges, a gold logo, the headline between two heavy white rules, cinematic stills, monumental cans, one flat gold button per beat, and deadpan copy.

## House rules that every section already follows

- **Ground:** `#000` everywhere. No section has a coloured or white panel, so any order is safe. Colour comes only from photographs and cans.
- **Column:** 580px with 10px gutters (14px on phones). Images sit in the column; nothing bleeds to the edge.
- **How sections meet:** every section owns the space **below** itself, 56px (44px on phones), and nothing above. Two exceptions: `header` (48px above the logo, 44px below) and `headline-band` (24px below, because it introduces the next section). Never add spacer sections; if a gap looks wrong, the order is wrong.
- **Type:** Acumin Pro Condensed, rendered as Roboto Condensed with an Arial Narrow fallback. Headlines are sentence case and end with a full stop. Big caps appear only in `hero-shout` and `offer`.
- **Buttons:** flat `#D2AC5B`, black bold caps, sharp corners, centred. Use one per beat and at most two or three per email. The label is **"Hell yes"** by default, or a literal action ("Watch the commercial"). Never "Shop now". Write labels in sentence case in the slot; CSS sets them in caps.
- **Links in body copy:** pass simple inline HTML, for example `<a href="https://liquiddeath.com/...">buy it on Amazon right now.</a>`. Links render white and underlined.
- **Personalisation:** `{{first_name|there}}`.
- **Images:** export at 2× the display width as JPG (photos) or PNG (cutouts). Every content image needs `*_alt` text saying what a reader would miss. Purely decorative images take `""`.
- **Baked graphics:** the logo, partner marks, the "Limited Edition" script, campaign titles over photos and the video play triangle are always **baked into images**. Never set them as live text.

## Typical builds

- **Collab launch** (ref 1): `header` (partner) → `hero-commercial` → `limited-edition` → `footer`
- **Collab merch drop** (ref 2): `header` (partner) → `hero-commercial` → `image-grid` → `hero-keyart` → `footer`
- **Plain-text ask** (ref 3): `header` → `headline-band` → `text-block` (greeting) → `footer`
- **Sale:** `header` → `offer` → `headline-band` → `product-trio` → `quote` → `footer`
- **Product-line launch:** `header` → `hero-shout` → `product-feature` → `product-rows` → `footer`
- **Story / brand news:** `header` → `hero-keyart` → `text-block` → `quote` → `rule` → `text-block` → `footer`

Keep emails short, one idea per send, with two or three beats at most. The references average three sections between the header and footer.

---

## header

**For:** the top of every email. It shows the stacked gold "Liquid / Death" mark, centred, 120px, linked to the site. On collab sends it adds the partner lockup under the logo.

| Slot | Guidance |
|---|---|
| `partner` *(optional image)* | Collab lockup in the logo's metallic gold (`#F4D9A7` → `#F5C868`) on pure black: a small thin "×" on top, then the partner's mark. Shown at 240px wide. Source about 600×166 (roughly 3.6:1), with no extra black margin at the sides beyond about 10%. |
| `partner_alt` | "× Partner Name", e.g. "× Van Leeuwen Ice Cream". |

Leave `partner` out for solo sends.

## hero-commercial

**For:** the house opener, used for a new commercial, collab or launch: rule, headline, rule, then the commercial still, one or two short paragraphs and a button. Choose it whenever there is video. It can also open a second beat further down the email if you drop the headline.

| Slot | Guidance |
|---|---|
| `headline` *(optional)* | One sentence, sentence case, 8–18 words, ending with "." or "!". Plain and declarative with a twist: "We teamed up with Van Leeuwen so you could chug a sparkling hot fudge sundae." Leave it out when `headline-band` or another section already headed this beat. |
| `image` | Commercial still, 580 wide, **portrait 4:5 or square** (source 1160×1450 or 1160×1160). A frame from the spot: real person mid-absurd-action, tight framing, warm underexposed light or hazy daylight, film grain. **Bake in the play triangle**: flat white at about 60% opacity, about 70px at display size, centred, no circle and no shadow. |
| `image_alt` | Start with "Watch the commercial:", then describe the gag. |
| `video_url` | The video destination (YouTube). The whole image links there. |
| `body` | 1–3 sentences, 25–60 words. Often opens with "Yes." Deadpan, says "you", undercuts itself. |
| `body_2` *(optional)* | A second paragraph of the same length. It is the usual home for the inline "buy it" link or the joke about urgency. |
| `button_label` / `button_url` *(optional together)* | "Watch the commercial" (links to the video) or "Hell yes". |

## hero-keyart

**For:** when the picture is the headline: campaign key art with the title lettered into the photo, a one-line caption and a button. Use it as an opener for campaign moments (no rule band), or as the closing image of a collab story, as in ref 2's "URO club" image.

| Slot | Guidance |
|---|---|
| `image` | **Carries designed lettering.** 580 wide, **4:5 portrait** (source 1160×1450) or square. Comedic key art: a posed, flat-on group in harsh midday sun, deep saturated colour, unexpected casting with blank faces, cans in hand. The campaign title or partner lockups are baked into the lower third in white, in heavy condensed caps or the partners' scripts. Keep the lettering at least 8% inside the frame edges so it survives on phones. |
| `image_alt` | The scene plus the exact baked title text. |
| `image_url` | Where the image links. |
| `caption` *(optional)* | 1–2 sentences, at most 40 words. |
| `button_label` / `button_url` *(optional together)* | "Hell yes", "Watch commercial", or a literal action. |

## hero-shout

**For:** big claims and product-line launches, in the website's voice: a huge white condensed-caps title in live text, a bold sentence-case sub-line, a wide banner image, copy and a button. It is the loudest section, so use it **once per email at most** and never next to `offer`, the other big-type section.

| Slot | Guidance |
|---|---|
| `title` | 2–6 words, at most about 30 characters, ending with a full stop. It renders in caps at 54px (40px on phones), so it takes two lines at most. "Murder your thirst." / "Death to plastic stocking stuffers." Type it in sentence case; CSS sets the caps. |
| `subhead` *(optional)* | One bold sentence, at most 14 words, that turns the joke. |
| `image` | 580 wide, **landscape 2:1 to 7:4** (source 1160×580 to 1160×663). Use the site-style banners: cans tilted 10–15° over a saturated product-line gradient (violet for energy, magenta for soda, acid green for tea), or the night-river Mountain Water scene. Remove the banner's small legal line, or keep the claim it supports. |
| `image_alt` | What the cans and scene are. |
| `body` *(optional)* | 1–3 sentences, at most 50 words. |
| `button_label` / `button_url` | Required. |

## headline-band

**For:** the brand's signature rule sandwich on its own. Use it to open a text-only email (ref 3) or to head a new beat mid-email (above `product-feature`, `product-trio`, `image-grid` or `text-block`). It leaves only 24px below itself, so always follow it with content, never with `rule`, `offer` or `footer`.

| Slot | Guidance |
|---|---|
| `headline` | One or two lines (at most about 120 characters), sentence case, ending with "." or "?". "Spare yourself. Take our survey." |

## text-block

**For:** letters, stories, announcements and asks, and the plain-text-style send (ref 3). It is live copy only, left-aligned, with no image.

| Slot | Guidance |
|---|---|
| `greeting` *(optional)* | "Hello {{first_name|there}}," Use it only in letter-style sends. |
| `body` | A paragraph of 1–3 sentences. Short paragraphs are the house style. |
| `body_2`, `body_3`, `body_4` *(optional)* | More paragraphs. Four short ones are the most that still look like the brand. |
| `button_label` / `button_url` *(optional together)* | "Hell yes" for asks such as surveys or signups. |

## limited-edition

**For:** presenting one product as an event: a gold ornament divider, a monumental can cropped by the frame, one line of urgency and a button (ref 1, second beat). Use it for collabs, limited flavours and drops. It is centred and vertical, so put it **after** a hero, never as the opener.

| Slot | Guidance |
|---|---|
| `ornament` *(optional image)* | **Carries designed lettering.** Default: `brand/assets/divider-limited-edition.png` (gold double rules with "Limited Edition" in script, 580 wide, about 11:1). For other editions ("Holiday Edition", "Collector's Edition"), bake a new one in the same style with ornament gold `#D3BA79`. |
| `ornament_alt` | The lettering, e.g. "Limited Edition". |
| `image` | The can on pure black, shown 300px wide, **about 7:10 portrait** (source 600×860). **Crop the frame through the can**, usually just under the skull, so the can feels too big for the email. Use a gold rim, condensation and a straight front-on view. |
| `image_alt` | Product name and flavour. |
| `body` | One sentence of joke urgency, at most 20 words: "Hurry because Hot Fudge Sundae will be gone faster than your childhood." |
| `button_label` / `button_url` | "Hell yes". |

## product-feature

**For:** one product that needs explaining (a new flavour, an energy drink, a merch piece). The can sits on the left and the name, description and button on the right. On phones the can stacks above the text and the button centres. Choose it over `limited-edition` when you have more to say than one line, and when the product isn't an "event".

| Slot | Guidance |
|---|---|
| `image` | Transparent PNG cutout of the can or object, shown up to 250px wide (200px on phones), **portrait about 3:4**. Trim the transparent margins tightly, or the product looks small and drifts away from the text. |
| `image_alt` | Product name and what it looks like. |
| `eyebrow` *(optional)* | 2–4 words in tracked caps: product line or status ("Limited edition energy"). |
| `name` | Product name, 1–3 words (renders in 32px caps). |
| `body` | 1–2 sentences, 20–40 words. |
| `button_label` / `button_url` | "Hell yes" or a literal action. |

## product-trio

**For:** product round-ups such as flavour lineups, gift picks, or "if you liked X". Three cans sit side by side with name, one line and a text link. It stays three across on phones. There are no prices, badges or ratings.

| Slot | Guidance |
|---|---|
| `products` *(repeat)* | **Exactly 3 items.** Two leave a gap and four get cramped; for other counts use `product-rows`. |
| `products[].image` | Can cutout, transparent PNG. **All three must share the same canvas proportion (about 3:4) and can scale**, or the names won't line up. Shown up to 183px wide. |
| `products[].image_alt` | "Mango Chainsaw can". |
| `products[].name` | Product name, at most about 16 characters (it wraps to two lines on phones beyond that). |
| `products[].line` | One deadpan line, at most 8 words. |
| `products[].link_label` / `url` | Short: "Get it". |

Head it with `headline-band`.

## product-rows

**For:** lists of 2–5 products, such as a whole line, bundle contents or a restock. Each product is a band between heavy white rules (the footer's language): a small can on the left, then name, line and link. This is the section that scales, and it keeps its two-column form on phones.

| Slot | Guidance |
|---|---|
| `products` *(repeat)* | **2–5 items**; 3 looks best. |
| `products[].image` | Can cutout, transparent PNG, about 3:4. Shown 130px wide (96px on phones). |
| `products[].image_alt` | Product name. |
| `products[].name` | Product name, at most about 26 characters. |
| `products[].line` | One or two sentences, at most 20 words. |
| `products[].link_label` / `url` | "Shop 12-packs", "Get it", or similar. |

## image-grid

**For:** telling a story in pictures: merch, behind the scenes, or the details of a collab. It is a two-up row of studio stills with a 10px gutter, plus an optional full-width image below (ref 2). There are no captions; the copy belongs in the section before or after. It stays two-up on phones.

| Slot | Guidance |
|---|---|
| `image_left`, `image_right` | **Square** (source 570×570). Product still-life on a near-black `#1B1A1A` sweep with hard raking side light and crisp highlights. Crop the object dramatically and leave plenty of dark negative space. Shoot both as a matched pair. |
| `image_left_alt`, `image_right_alt` | What each object is. |
| `image_wide` *(optional)* | 580 wide, **square to 3:2** (source 1160×1160 to 1160×773). A contrasting full-colour photo, key art or a cropped site banner. Avoid anything taller than square; it swamps the pair. |
| `image_wide_alt` | What it shows. |
| `url` | One destination for all three images. |

## offer

**For:** stating a deal or deadline, such as free shipping, a bundle price, a sale or a ship-by date. It is pure type: an eyebrow, a huge caps offer line and a detail line, framed by rules, followed by a button and small terms. Even here, no badges, percentages-in-circles or countdowns. Make the offer itself the joke's straight line.

| Slot | Guidance |
|---|---|
| `eyebrow` *(optional)* | Deadline or condition, 2–5 words: "Until December 15". |
| `offer` | The offer, 2–6 words, ending with a full stop: "Free shipping on everything." / "20% off. No catch." It renders in caps at 64px (46px on phones). |
| `detail` *(optional)* | 1–2 sentences, at most 40 words, with the deadpan undercut. |
| `button_label` / `button_url` | "Hell yes". |
| `terms` *(optional)* | Legal small print in one to three plain lines. A dry joke at the end is allowed. |

Don't place it next to `hero-shout`.

## quote

**For:** a review, a piece of hate mail (the brand's "Greatest Hates"), a celebrity line or a fact worth pulling out big. It sits behind a white bar on the left. Use it as a breather between product sections, or as social proof before a button-led section.

| Slot | Guidance |
|---|---|
| `quote` | 8–25 words, including the curly quotation marks “…”. Sentence case. |
| `attribution` | Who said it and the punchline, at most 8 words: "Linda from Tampa, five stars". It renders in tracked caps. |
| `body` *(optional)* | A short follow-up paragraph under the quote. |

## rule

**For:** closing a beat with a single heavy white rule. It sits between a commercial section and a letter-style sign-off, or between two stories. It has no slots. Never put it directly before `headline-band`, `offer`, `product-rows` or `footer`, which already open with rules.

## footer

**For:** the end of every email. It is fixed and has no slots: rule, five linked social icons (Instagram, YouTube, TikTok, Facebook, Spotify), rule, FAQ / Privacy Policy / Contact, rule, then Unsubscribe and View in browser, the copyright line (2026) and the Supplying Demand Inc. postal address. Update the year each January in `footer.html`.

---

## Images the library depends on

- `brand/assets/logo.png`: the header logo, fixed.
- `images/social-*.png`: the footer icons, cut from `brand/assets/icons-social-row.png` and fixed. Keep the `images/` folder alongside any email built from the library.
- `brand/assets/divider-limited-edition.png`: the default `ornament`.
