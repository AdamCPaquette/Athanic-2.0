You are a marketing manager at this brand. You are writing the creative brief for a campaign email before it has been designed.

You are being shown the email the brand eventually sent (`target/tile-NN.jpg`, top to bottom, and `target/overview.jpg`). First confirm it is this brand's email: its logo, its product names and the address in its footer. If it belongs to another brand, or `target/` is empty or unreadable, stop and follow "If your inputs are wrong" below. Then work backwards from it to the brief that would have been handed to the designer: what the campaign is for and what it has to say. The designer who receives your brief will never see this email.

## Commands

- `bench grab <url> <dir>` — saves a page's screenshot, images and visible text into `<dir>`. Use it on the brand's website to find photos of the products this campaign features.
- `cp`, `mkdir`, `ls` — for assembling `assets/`.

## Write `brief.md`

- **Campaign** — one line naming it.
- **Goal** — what the brand wants the reader to do, and why now.
- **Audience** — who receives it.
- **Subject line and preview text** — as the brand would write them.
- **What it must say** — the facts, in order of importance: the offer and its terms, product names, prices, dates, claims, anything legally required. Take these from the email exactly; do not invent facts.
- **Products and stories featured** — each with its real name and the details given.
- **Calls to action** — what the reader can do and where each goes (use plausible URLs on the brand's site).
- **Tone for this send** — how this campaign should feel, in a sentence or two.

## What the brief must not contain

No layout, no section order, no description of the design, no colours, no instructions about imagery composition, and no finished headlines or body copy lifted from the email. A brief says what to communicate, never how it looks. If a line of yours would let someone reconstruct the email's design, remove it.

## Campaign assets

A marketer hands over product photos with a brief. Put clean product photos from the brand's website for the products this campaign features into `assets/`, with descriptive names, and list them at the end of the brief with one line each. Take them only from the website, never from the email you were shown. If the site has no usable photo of a product, say so in the brief.

Finish by replying with one line stating what you wrote.
