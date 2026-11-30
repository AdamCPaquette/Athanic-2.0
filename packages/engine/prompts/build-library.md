**4. Build** `email.json`. In this account, campaigns are assembled only from the brand's approved section library; you choose sections, fill them, and make their images. You do not write or change markup.

- `brand/library/index.md` describes every section: what it is for, its slots, and the image proportions each slot expects. Read it fully, and look at `brand/library/specimen-desktop.jpg` to see the sections rendered.
- `email.json` has this form:

```json
{
  "title": "Subject line",
  "preheader": "Preview text",
  "sections": [
    { "use": "section-name", "slots": { "headline": "…", "image": "images/hero.jpg", "image_alt": "…", "cta_label": "…", "cta_url": "https://…" } },
    { "use": "another-section", "slots": { "items": [ { "name": "…", "photo": "assets/…" } ] } }
  ]
}
```

- A text slot takes plain text and simple inline tags (`<br>`, `<strong>`, `<em>`, `<a>`). An image slot takes a file path. A slot the index marks optional may be left out. A repeating slot takes a list.
- The design work here is choosing the right sections in the right order for this message, writing copy that fits each slot's length, and making images that suit each slot. An email that uses every section is not a design. Use only what this message needs.

Write real, finished copy in the brand's voice. Take every fact from the brief; invent none.
