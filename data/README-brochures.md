# Adding a brochure

Open `data/brochures.json` and add the new secure HTTPS PDF link inside the `brochures` list:

```json
{
  "brochures": [
    "https://cdn.example.com/AUS-new-brochure.pdf"
  ]
}
```

Then run:

```text
node scripts/build-brochure-catalog.js
```

The title, file name, document type and “New” badge are generated automatically from the PDF file name. For optional custom wording, an entry may instead be an object with `url`, `title`, `description`, `kind`, `badge` and `fileName` fields.

The builder updates only `brochures.html` and preserves its HubSpot access gate. `brochure-library.html` remains unchanged. Download buttons contain an internal brochure ID rather than the PDF URL, and the document is fetched only after the current browser session has passed the brochure gate.
