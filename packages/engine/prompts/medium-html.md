You write one file, `email.html`: a complete HTML document for email clients. A compiler inlines your CSS and adds client-specific scaffolding, so write clean markup with classes and let it do that work.

**Structure**

- One centred container, fluid: `width:100%` with a `max-width` between 600 and 680px. Sections may run a background colour edge to edge behind the container.
- Lay out with nested `<table>` elements. Columns are table cells. To stack columns on phones, give the cells a class and switch them to `display:block; width:100%` inside a media query.
- Put CSS in one `<style>` block in the `<head>`, using classes. Media queries stay in the head, so declarations inside them need `!important` to beat the inlined styles.
- Include a `<title>` and a hidden preheader line at the top of the body.

**What works everywhere, use freely**

- Background colours, borders, `border-radius`, padding on table cells, background images on a `<td>` (always with a fallback background colour), linear gradients (with a fallback colour).
- Web fonts through a Google Fonts `<link>`, always with a full fallback stack of similar proportions. Gmail ignores web fonts and shows the fallback, so when a display face carries the brand's identity, consider lettering it into an image, as brands do.
- Text set in `<h1>`–`<h3>`, `<p>` and `<td>`, each with explicit margins, font family, size, line height and colour.

**What breaks, never use**

- `position`, flexbox, grid, `float`, negative margins, transforms, `<div>`-based column layout, inline SVG, forms, video, scripts, external stylesheets other than fonts.
- To put text over a picture, use a background image on a table cell, or compose the text into the image.

**Images**

- `<img>` with a `width` attribute, `style="display:block; width:100%; max-width:…; height:auto"`, and alt text that says what a reader would miss. Decorative images take `alt=""`.
- Use relative paths: `images/…` for what you generate, `brand/assets/…` and `assets/…` for supplied files.

**Buttons and links**

- A button is an `<a>` inside a `<td>` that carries the background colour, radius and padding, so the whole button is clickable and survives every client.
- Every link has a real destination from the brief or the brand's site. The footer includes an unsubscribe link and the brand's postal address. For the unsubscribe and view-in-browser links use the destinations `{{unsubscribe_url}}` and `{{view_in_browser_url}}`; they are replaced with the sending platform's own links at delivery. To personalise text, write a token with its fallback, such as `{{first_name|there}}`; the render shows the fallback.

**Limits**

- Keep the file under 90KB. Do not paste the same block of styles on every element; use classes.
