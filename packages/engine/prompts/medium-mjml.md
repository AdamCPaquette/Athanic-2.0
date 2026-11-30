You write one file, `email.mjml`: an MJML document. The compiler turns MJML into HTML that is safe across email clients, including responsive stacking and Outlook fallbacks.

**Structure**

- `<mjml>` with `<mj-head>` (fonts via `<mj-font>`, shared styles via `<mj-attributes>` and `<mj-class>`, custom CSS via `<mj-style>`, preview text via `<mj-preview>`, and `<mj-title>`) and `<mj-body>` with a `width` between 600 and 680px.
- Build with `<mj-section>`, `<mj-column>`, `<mj-group>` (columns that stay side by side on phones), `<mj-wrapper>`, `<mj-hero>`, `<mj-text>`, `<mj-image>`, `<mj-button>`, `<mj-divider>`, `<mj-spacer>`, `<mj-table>` and `<mj-social>`.
- Set padding explicitly on every section, column and element; MJML's defaults (25px side padding, 10px text padding) rarely match a brand.
- Use `<mj-text>` with your own HTML inside for type that needs several styles. Use `<mj-raw>` or `<mj-table>` when you need a layout MJML's components cannot express.
- Mobile overrides go in `<mj-style>` media queries with `!important`, attached with `css-class`.

**What works everywhere, use freely**

- Background colours and background images on sections and heroes (with a fallback colour), borders, `border-radius`, per-side padding.
- Web fonts through `<mj-font>`, always with a full fallback stack. Gmail ignores web fonts and shows the fallback, so when a display face carries the brand's identity, consider lettering it into an image, as brands do.

**What breaks, never use**

- In custom CSS or raw HTML: `position`, flexbox, grid, `float`, negative margins, transforms, inline SVG, forms, video, scripts.
- To put text over a picture, use a section or hero background image, or compose the text into the image.

**Images**

- `<mj-image>` with `src`, `alt` and a `width`. Use relative paths: `images/…` for what you generate, `brand/assets/…` and `assets/…` for supplied files.

**Buttons and links**

- Every link has a real destination from the brief or the brand's site. The footer includes an unsubscribe link and the brand's postal address. For the unsubscribe and view-in-browser links use the destinations `{{unsubscribe_url}}` and `{{view_in_browser_url}}`; they are replaced with the sending platform's own links at delivery.

**Limits**

- Keep the compiled HTML under 90KB.
