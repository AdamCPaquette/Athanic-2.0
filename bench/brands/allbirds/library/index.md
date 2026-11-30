# Allbirds section library

Sixteen sections for building Allbirds emails. Every section is a single full-width `<table>` that drops into `shell.html` at `<!-- sections -->`. They share the classes in the shell's `<style>` block. See `specimen-desktop.jpg` for all of them in one email.

## Read this first

**The ground is Oat (`#E1DBCF`) everywhere.** Cards and panels are Cream (`#EDEAE1`) with a 12px radius. The footer is the only white band. Sections meet through flat colour only, never rules, borders or shadows.

**Spacing contract. You never add spacers.** Each section brings its own padding, so any order works:

| Family | Sections | Above | Below |
|---|---|---|---|
| Tile (14px side inset) | photo-inset, product-grid, product-spotlight, story-tiles, offer, strip | 15 | 0 |
| Bleed (edge to edge) | photo-bleed, photo-duo, hero-split | 15 | 0 |
| Text | intro, quote | 45 | 45 |
| Buttons | cta-pair | 30 | 30 |
| Edges | header (40 / 15), hero-headline (15 / 15), hero-poster (0 / 0), footer (opens with a 15px Oat lip) | | |

The results: tile next to tile is 15px, the brand's signature tiled wall. Copy into tiles is 60px. Images into copy is 45px. The last tile into the footer is 15px. On phones the 15s become 12 and the text padding tightens.

**One accent per email.** Live headlines, pill buttons and text links are all Ink navy `#3B4163`, the library's single live accent. When you letter artwork (posters, notes), keep its buttons white or navy. Don't put a mint or bark-brown button in the art if the email also uses live navy pills.

**Type.** Live display type is Jost (the stand-in for Geograph), falling back to Helvetica Neue/Arial. Gmail shows the fallback, so headlines that must look exactly on-brand belong in a lettered image (`hero-poster`). Body copy is always Helvetica/Arial.

**Voice.** Title Case headlines of 2–4 words that fit on one line. Short sentences in twos and threes. Full stops, no exclamation marks. American spelling. Curly apostrophes (’), true ellipses (…), unspaced em dashes (—). Buttons are imperative caps, "SHOP ___". Paired buttons always run Women first, then Men.

**Cut-outs.** Product images for cards are transparent PNGs. The shoe is in strict left-facing side profile (toe left) with a faint contact shadow, cropped to **8:5** (e.g. 1024×640) so it fills about 90% of the width. Square 1:1 cut-outs make cards too tall; crop them to 8:5 first.

**A typical email.** `header` → an opener → `intro` → (`photo-inset` + `product-grid`) × 2 → `footer`. That is the two-beat unit every reference runs twice. Swap in story, spotlight and offer sections from there.

---

## 1. `header`
The black script wordmark, centred on Oat. It has no slots. Use it above every opener **except** a `hero-poster` whose art already carries the white wordmark. Never use two logos at the top.

## 2. `hero-poster`: opener, designed graphic
A single full-bleed image (600 wide) with everything lettered in. This is the brand's headline look (ref-1 "Real Good Color", ref-2 "And Nearly Gone"). Choose it for launches and big seasonal moments. Mid-email it also works as a chapter break; see the specimen.
- `image` (required). **Carries lettering.** Supply it at 1200px wide, about 1200×1310 (portrait, ≈ 600×655).
  Pick one of two compositions:
  - *Photo:* sun-warmed, low-angle photo with the shoe in the lower half. In the calm upper third, centred: the white wordmark (≈ 100px at 1×, only when no `header` sits above), a Geograph Bold Title Case headline at ≈ 56–60px on one line, and a fully rounded pill (white or mint, dark caps label "SHOP NOW").
  - *Campaign colour field:* a flat muted colour picked from the shoe (fern `#66A785`, sage `#98A095`, dusty rose `#A57E79`, slate `#6D869A`, cocoa `#645957`). Wordmark, tracked caps eyebrow (≈ 17px) and headline go at the top. Put one oversized side-profile shoe at the bottom, cropped off the left edge.
  - In both: no gradients, no tint overlays, no red.
- `image_alt` (required). Write out the lettered headline and button text, then describe the picture.
- `href` (required). The whole image is the link.

## 3. `hero-headline`: opener, type-led
A live navy headline with a pill pair on Oat (ref-3 "Your Daily MVPs"). Choose it when the photography should stay clean, without lettering, or when the headline must be editable. Follow it with `photo-duo` (the ref-3 pattern) or `hero-poster` art without type. Put `header` above it.
- `eyebrow` (optional). 2–4 words, set in tracked caps automatically. Write in Title Case ("The Gifting Edit", "Just In…").
- `headline` (required). 2–4 words, at most ~18 characters so it stays on one line.
- `button`, `button_href` (required). Normally "Shop Women".
- `button_2`, `button_2_href` (optional). Normally "Shop Men". Leave it out for a single pill.

## 4. `hero-split`: opener or chapter break, single product
Full-bleed halves. On the left, a product on its matched colour field. On the right, a Cream panel with the eyebrow, headline, a line of copy and a pill. Choose it for a single-product drop or a new colourway. On phones the image stacks on top.
- `image` (required). **3:4 portrait** (e.g. 696×920; the `product-*-on-*.jpg` assets are made for this). A left-facing shoe on a flat ground tinted to match it, shoe in the lower-middle. No lettering.
- `image_alt` (required). Product and colourway. `href` (required).
- `eyebrow` (optional). 1–3 words.
- `headline` (required). **At most ~12 characters** ("New In Sage", "Meet Dasher"), because the column is narrow.
- `body` (optional). One sentence, ≤ 15 words. Name the colourway.
- `button`, `button_href` (required). "Shop ___".

## 5. `intro`: the brand's voice block
Centred Helvetica paragraphs at 19/36 in a 460px measure, with lots of air. This is the paragraph under every reference hero. Use it once near the top. Use it again lower down only to turn the story.
- `eyebrow` (optional) and `headline` (optional, 36px navy, one line). Usually leave both out under a hero. Add them when the intro opens a new chapter mid-email.
- `paragraphs` (repeat, 1–3 items). Each item has `text`. Keep each to 1–3 sentences and the whole block to ≤ 60 words. A one-line closer works well as its own paragraph ("Before it’s gone for good."). Personalise with `{{first_name|there}}`.
- `button`, `button_href` (optional). One navy pill.

## 6. `photo-inset`: first beat of the two-beat unit
A 572px inset photo with 12px rounded corners. Follow it with a `product-grid` row showing the shoes in it.
- `image` (required). **Usually carries a handwritten note.** Supply it 1144px wide at about 4:3 (1144×850; the references run ≈ 572×425). Use a macro close-up of one shoe, so large it runs off both edges (knit, laces and midsole curve visible), against a soft out-of-focus botanical backdrop in the shoe's own colour. Or use a warm lifestyle shot (brick, bikes, city streets).
  - The note: 2–5 words in white marker script (≈ 22–26px at 1×), sentence case, with a loose hand-drawn arrow pointing at the shoe, set in empty space at the upper left or right ("Touch grass", "Built to breathe. Deeply."). One note per image. See `brand/assets/reference-handwritten-note-touch-grass.jpg`.
- `image_alt` (required). Include the note's words. `href` (required).

## 7. `photo-bleed`: full-width photo
Edge to edge with square corners (the ref-2 bike-basket shot). Choose it to vary the rhythm when two `photo-inset`s would feel repetitive, or for the panoramic banners.
- `image` (required). 1200px wide at any height from 3.5:1 banners (the `lifestyle-banner-*` assets) to 4:5 portraits. A handwritten note is optional; the same rules apply.
- `image_alt`, `href` (required).

## 8. `photo-duo`: two portraits side by side
Two 294px portrait photos running to the email edges with a 12px gutter. They stay side by side on phones. Choose it after `hero-headline` (women's shot left, men's right) or for two moods of one product.
- `image`, `image_2` (required). **3:4 portrait** (e.g. 900×1200), both the same ratio. Shoot knee-down or full figure with headroom. Shoes clearly visible.
- `image_alt`, `image_2_alt` (required). `href`, `href_2` (required). Normally the women's and men's collections.

## 9. `story-tiles`: a story inside the wall
A rounded photo tile next to a Cream text tile of equal height. Choose it for materials, sustainability or a "why" story that sits among the product tiles without breaking the wall. On phones the text tile stacks under the photo.
- `image` (required). **3:4 portrait** (e.g. 1024×1365). A lifestyle photo, no lettering.
- `image_alt`, `href` (required).
- `eyebrow` (optional). 1–3 words ("Our Materials").
- `headline` (required). 2–3 words, ≤ 16 characters ("Wool, Obviously").
- `body` (required). 25–40 words. Plain, a little wry, names the material.
- `link`, `link_href` (optional). A navy caps text link ("Meet the wool").

## 10. `quote`: a breather
A large navy quote with a tracked-caps attribution, and no image. Choose it between two image-heavy runs, for a review or a line from the flock. Use at most once per email.
- `quote` (required). ≤ 20 words, including the curly quote marks.
- `attribution` (required). Name and context ("Dana, in the flock since 2019").

## 11. `product-grid`: second beat of the two-beat unit
Rows of two square Cream cards. Each card has a label at the top left, the cut-out centred and the name at the bottom left. No price, no button, no rating. The image and name link. The grid stays two-up on phones.
- `rows` (repeat). **1 row after a feature photo. 2 rows for a round-up. Never more than 3.** Every row needs both cards. Each item has:
  - `label`, `label_2`: "Women’s" or "Men’s" (set in caps automatically).
  - `name`, `name_2`: product name only, no colourway ("Tree Runner NZ").
  - `image`, `image_2`: **transparent 8:5 cut-out**, as described in "Read this first".
  - `image_alt`, `image_2_alt`: product and colourway.
  - `href`, `href_2`: the product pages.

## 12. `product-spotlight`: one product, one reason
A single wide Cream card: label, a big cut-out, then the name, one line of copy and a text link. Choose it when one shoe deserves a sentence of its own: a restock, a bestseller, a gift pick.
- `label` (required). "Women’s" or "Men’s".
- `image` (required). Transparent 8:5 cut-out, at least 912px wide. `image_alt` and `href` (required).
- `name` (required). Product name.
- `body` (required). 15–25 words: what it’s made of and why it feels good.
- `link`, `link_href` (optional). "Shop ___".

## 13. `offer`: say the deal calmly
A Cream panel with an eyebrow, a navy headline, a line of copy, an optional code chip, a pill and optional fine print. No red, no countdown, no "!!!". Place it after the product story, not as the opener. For a sale-led email, open with `hero-poster` and put this second.
- `eyebrow` (optional). The event name ("Flock Friday, Extended").
- `headline` (required). The offer itself in ≤ 22 characters, Title Case ("Up To 30% Off Wool").
- `body` (optional). 1–2 short sentences. Wry urgency is fine ("Your size won’t wait.").
- `code` (optional). A single code in caps, shown on an Oat chip.
- `button`, `button_href` (required).
- `terms` (optional). One line of fine print.

## 14. `strip`: one-line notice
A slim Cream bar with one line in tracked caps, plus an optional navy link. Choose it for shipping cut-offs, free returns or store news, usually just above the footer or right under an offer. Use at most one per email.
- `text` (required). ≤ 40 characters, or it wraps on phones.
- `link`, `link_href` (optional). One word ("Details").

## 15. `cta-pair`: Shop Women / Shop Men
Two navy pills on Oat. Choose it directly under a `hero-poster` whose art has no button (the ref-2 pattern), or after an `intro` that needs a call to action.
- `button`, `button_href` (required). "Shop Women".
- `button_2`, `button_2_href` (optional). "Shop Men".

## 16. `footer`
A white band with the wordmark lockup, nav (New Arrivals | Men’s Shoes | Women’s Shoes), the free-shipping line, legal text with the postal address, and an underlined Unsubscribe link (`{{unsubscribe_url}}`). It has no slots and always comes last.
