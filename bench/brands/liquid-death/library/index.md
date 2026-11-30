# Liquid Death: email section library

Fifteen sections. Each section is one 640px-wide table that sits in `shell.html`. Assemble a campaign by stacking them in any order. Start with `header` and end with `footer`.

## House rules (read once)

- **Grounds:** only three. White (`#FFFFFF`), black (`#010101`, fading to `#1E1E1E` at the bottom), and the warm-grey utility band (`#EAE6E3`). Flood colours (violet, magenta, acid green, night blue) and gold appear **only inside images**. Never ask for a coloured HTML background.
- **How sections meet:** white sections carry 32px above and below, so two white sections sit 64px apart. Black blocks carry 52px inside their edges and meet neighbours with a hard edge. Each black block's gradient ends at `#1E1E1E` and the next starts at `#010101`, so two black blocks in a row show a clean seam. Full-bleed images butt straight onto whatever sits above them. There are no divider rules between sections, so don't add spacers. On mobile, white sections step down to 28px and black blocks to 40px.
- **Rhythm:** alternate grounds where you can (white → black → white). Don't stack more than two black blocks in a row, and don't put the same section twice in a row.
- **Type:** headlines, names, labels and buttons are Barlow Condensed 700 in caps. Gmail and other clients without web fonts fall back to Arial Narrow. Body copy is Barlow Semi Condensed in sentence case. The library sets the caps itself, so write slots in sentence or title case and they will display in caps where the design calls for it.
- **Voice:** deadpan metal and horror vocabulary applied to wholesome drinks. Headlines are short, often two clipped sentences with full stops ("Deadly mountains. Delicious water."). Use no exclamation marks and no emoji. Use asterisks for claims and terms. Buttons are 1–3 words: Shop now, Hell yes, Add to cart, Learn more, Join the club.
- **Line breaks:** use `<br>` inside a headline slot to stack it into 1–3-word lines. Only text and inline tags (`<br>`, `<strong>`, `<em>`, `&middot;`) are allowed in slots.
- **Personalisation:** `{{first_name|friend}}` is fine in body slots. Don't put it in headlines.
- **Images:** use `brand/assets/…` for supplied art and `images/…` for campaign art. Every image needs `<slot>_alt`. Write alt text that says what the reader would miss, and for lettered graphics, repeat the lettering in full.

---

## 1. `header`
**For:** every email, first. It shows the black wordmark on white, centred at 190px, above a four-item nav (Beverages · Merch · Store Locator · Country Club) framed by 1px black rules.
**Slots:** none. Content is fixed.
**Note:** the wordmark appears only on white. A white PNG of the logo does not exist yet (see "Gaps").

## 2. `hero-lettered`: designed banner with lettering baked in
**For:** launches and product-line pushes, where the brand's signature flood-colour banner carries the headline. It is the loudest opener. It also works mid-email as a banner. Leave out `button` and it becomes a flush, image-only band.
| Slot | Guidance |
|---|---|
| `image` | **Required.** 3:2 (1200×800 or larger), full-bleed at 640px. Art direction: a flat, saturated product-line flood (violet energy `#570098`, magenta soda `#FF01FA`, green tea `#01B701`, or the night-blue forest for water) with two condensation-beaded cans tumbling 15–25° in the right half. The headline is **lettered into the left half** in white extra-condensed bold caps, 2–4 stacked lines filling about 70% of the height, so that it stays legible at 390px wide. Use one flood per banner. Put footnote claims in the `dek`, not in the image. |
| `image_alt` | **Required.** The full lettered headline plus what is pictured. |
| `url` | **Required.** Links the image and the button. |
| `button` | Optional. 1–3 words. Without it, the white strip below is removed. |
| `dek` | Optional, and only shown with `button`. One sentence of no more than 20 words, centred: the product facts the image can't carry. |

## 3. `hero-statement`: black type-only opener
**For:** announcements, sale days, stunts and apologies. It has no photo, only a small gold melting skull, a huge white stacked headline, one line of copy and a white ghost button. Use it when the words are the idea.
| Slot | Guidance |
|---|---|
| `eyebrow` | Optional. 1–3 words, such as the occasion ("Cyber Monday", "New flavour"). |
| `headline` | **Required.** 4–9 words in two short clipped sentences, broken with `<br>`. Displays at 64px (44px on mobile). |
| `body` | Optional. No more than 25 words, two lines at most, because it is centred. |
| `button` + `url` | Optional together. Ghost button. "Shop the sale", "Hell yes". |

## 4. `hero-photo`: lifestyle photo with left-aligned type
**For:** editorial or lifestyle openers, and mid-email chapter breaks. It is the only opener with left-aligned type, as on the site's heroes.
| Slot | Guidance |
|---|---|
| `image` | **Required.** 3:2, full-bleed. Art direction: gritty editorial or music photography. Use first-person framing (a tattooed hand with a gold watch holding the product into frame), golden-hour back-light or night neon and light trails, visible grain, and a mood that is cool and slightly menacing. Don't use smiling stock, wellness clichés or plastic bottles. Keep the product in the right third. |
| `image_alt`, `url` | **Required.** |
| `eyebrow` | Optional. The product line or occasion. |
| `headline` | **Required.** 2–6 words over 1–2 lines, `<br>` between sentences. |
| `body` | **Required.** 20–40 words. |
| `button` | Optional. Solid black button. |

## 5. `statement`: deadpan connective line
**For:** a pause between busy blocks. It is one enormous centred line (64px, 42px on mobile) with no button. Use it no more than once per email.
| Slot | Guidance |
|---|---|
| `line` | **Required.** 2–6 words, stacked 1–2 words per line with `<br>`. For example "Stock up.<br>Shut up.<br>Hydrate." or "Murder your thirst." |
| `eyebrow` | Optional. |
| `kicker` | Optional. One sentence of no more than 18 words, with the joke or the deadline. |

## 6. `product-feature`: one product in depth
**For:** a launch can, a hero SKU or the flagship of a sale. It has two columns, with the can floating on white on the left and the details on the right. On mobile they stack, can first.
| Slot | Guidance |
|---|---|
| `image` | **Required.** A transparent PNG can, straight-on, about 3:4 (the supplied `product-can-*.png`). Shown up to 220px wide, with no shadow and no plinth. |
| `image_alt`, `url` | **Required.** |
| `eyebrow` | Optional. "Limited edition", "New". |
| `name` | **Required.** The product name, 1–3 words. |
| `category` | **Required.** Line and flavour, such as "Sparkling Energy · Raspberry/Cream". |
| `calories` | Optional. The grey pill, such as "10 Calories". |
| `body` | **Required.** 20–35 words, in the brand voice. |
| `price` | Optional. "$29.99 / 12-pack". |
| `was` | Optional, and only with `price`. The struck-through former price. |
| `button` | **Required.** "Add to cart", "Shop now". |

## 7. `product-grid`: drinks row
**For:** several drinks at once, centred as on the site's "Murder your thirst" rows. **Use 3 items** (2 or 4 also work, but 4 gets tight on mobile, where the grid stays side by side).
| Slot | Guidance |
|---|---|
| `heading` | Optional. A caps section heading of 2–4 words. |
| `intro` | Optional, and only with `heading`. One line. |
| `products[]` | **Required.** For each item: `image` (transparent can PNG, about 3:4, shown 120px wide), `image_alt`, `name` (1–2 words, kept short so the names line up on mobile), `category` (1–2 words), `calories` (the pill text, **required** per item) and `url`. "Add to cart" is fixed. |

## 8. `product-pair`: two big pictures
**For:** merch, bundles, gift sets, or any two things that need a photograph rather than a floating can. It uses left-aligned names and prices, and stacks on mobile.
| Slot | Guidance |
|---|---|
| `heading` | Optional. Left-aligned, such as "Killer merch". |
| `items[]` | **Required, exactly 2.** For each item: `image` (**square 1:1**, either a studio cut-out on pure white or a lifestyle crop; mixing the two is fine), `image_alt`, `name`, `detail` (optional, one short line), `price`, `was` (optional, struck through) and `url`. |

## 9. `offer`: the deal, on black
**For:** sales, promo codes and gift-with-purchase. It has a huge white offer line, an optional dashed code box and a ghost button.
| Slot | Guidance |
|---|---|
| `image` | Optional. **This is a designed-graphic slot.** Use 3:2 gold-foil tattoo-flash illustration on flat black `#010101` (melting skulls, scythes, chainsaws, ribbon banners), at 360px wide. Leave generous black margins so it melts into the block. Lettering may be baked in (an offer lockup or ribbon text); if it is, put the full words in `image_alt`. |
| `image_alt` | **Required** if `image` is used. |
| `eyebrow` | Optional. "Today only", "Ends Sunday". |
| `offer` | **Required.** 2–5 words over 1–2 lines, such as "25% off<br>everything*" or "Get a free<br>chainsaw*". Displays at 76px (56px on mobile). |
| `body` | Optional. No more than 30 words. Use `<strong>` for the thing they get. |
| `code` | Optional. A promo code of no more than 14 characters. |
| `button` + `url` | **Required.** |
| `terms` | Optional. One line pointing to the full terms. Put the full terms in the footer's `terms` slot. |

## 10. `tiles-pair`: two black badge tiles with bar CTAs
**For:** programmes and parallel destinations, such as Country Club and Death Peddlers (wholesale), or Store Locator and Subscribe. This is the site's own tile pattern: a black tile with a gold badge, one line, and a full-width black bar with a chevron. The tiles stack on mobile.
| Slot | Guidance |
|---|---|
| `heading` | Optional. |
| `tiles[]` | **Required, exactly 2.** For each tile: `image`, `image_alt`, `line`, `cta` and `url`. |
| `image` | **This is a designed-graphic slot.** Use 16:9 (the 648×363 badge crops `graphic-country-club-badge.jpg` and `graphic-death-peddlers-badge.jpg`): gold illustrated badge on black, fading to `#1F1F1F` along the bottom edge so it runs seamlessly into the tile body. New badge art should follow the same fade. |
| `line` | No more than 12 words. Keep both lines a similar length so the bars align. |
| `cta` | 2–3 words. The chevron is added automatically. |

## 11. `story-split`: picture and story side by side
**For:** campaign stories, behind-the-scenes content, collaborations and "watch the ad". It has a portrait image beside left-aligned copy, ends with a text link, and stacks on mobile with the image first.
| Slot | Guidance |
|---|---|
| `image` | **Required.** **Portrait 4:5.** Art direction: a deadpan comedy still, shot like a straight-faced commercial with one absurd detail (fake blood, a coffin, a chainsaw) and cartoonish rather than gory. Gritty editorial lighting is also fine. |
| `image_alt`, `url` | **Required.** |
| `eyebrow` | Optional. |
| `headline` | **Required.** 4–8 words. |
| `body` | **Required.** 15–35 words. |
| `body2` | Optional. A second paragraph of no more than 30 words: the twist. |
| `link` | **Required.** A 2–4-word text link. The chevron is added automatically. |

## 12. `manifesto`: activism as a list, on black
**For:** "Death to plastic", sustainability, and reasons-why. It carries the fixed gold "Death to Plastic Bottles" lockup, a heading, then flat caps facts separated by thin rules. Use **2–4 facts**, with 3 ideal.
| Slot | Guidance |
|---|---|
| `eyebrow` | Optional. |
| `heading` | **Required.** 2–5 words. |
| `facts[]` | **Required.** For each fact: `fact` (a flat statement of no more than 6 words, such as "Plastic recycling is a myth.") and `note` (one grey line of no more than 16 words, with the evidence or the joke). |
| `link` + `url` | Optional together. A text link. |

## 13. `review`: hate mail or praise
**For:** social proof, played straight. It has a short black bar, a big caps quote with an attribution, and an optional reply from the brand in a black-ruled aside. It is left-aligned.
| Slot | Guidance |
|---|---|
| `eyebrow` | Optional. "Hate mail", "Fan mail". |
| `quote` | **Required.** 6–16 words, with no quote marks (the section adds them). |
| `attribution` | **Required.** Start it with "&mdash; ", such as "— One-star review, Facebook". |
| `reply` | Optional. The brand's deadpan comeback, no more than 25 words. |

## 14. `utility-band`: quiet grey strip
**For:** connective utility such as shipping thresholds, deadlines, store locator or "reply to this email". It is a single centred caps line. Use it between two loud sections, or straight under the hero. Use no more than one per email.
| Slot | Guidance |
|---|---|
| `text` | **Required.** No more than 8 words. |
| `link` + `url` | Optional together. 2–4 words, underlined. |

## 15. `footer`
**For:** every email, last. It has a 1px rule, "For a good time call:", the Instagram and TikTok handles, the Information and Company link columns, a brainwashing joke with the unsubscribe and view-in-browser links, the copyright, the postal address, the email address and the phone number.
| Slot | Guidance |
|---|---|
| `terms` | Optional. Full offer terms, starting with the asterisk. Keep them funny but true ("Chainsaw not included."). |

---

## Suggested running orders
- **Launch:** header → hero-lettered → product-feature → story-split → product-grid → utility-band → footer.
- **Sale:** header → hero-statement → offer → utility-band → product-grid → product-pair → footer (with `terms`).
- **Story or activism:** header → hero-photo → statement → manifesto → review → tiles-pair → footer.
- **Round-up:** header → hero-photo → product-grid → hero-lettered (image only) → product-pair → tiles-pair → footer.

## Gaps and things to confirm
- **White logo:** only `logo-dark.svg` exists, and SVG doesn't render in most email clients. Until a white PNG is exported, the wordmark can't appear on black or photo grounds, so there is no black header variant.
- **Postal address:** the footer uses 1447 2nd Street, Suite 200, Santa Monica, CA 90401. The kit says the real mailing address was not captured, so **confirm it with the client before any send.** Social follower counts are hard-coded (7.5M and 7.2M) and need updating occasionally.
- **No countdown, video thumbnail, or 4+ item merch grid** (see the reply summary).
