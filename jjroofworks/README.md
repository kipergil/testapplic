# Hartridge Roofing

Deployed from this folder by the `jjroofworks` Vercel project.

A static roofing website in plain HTML, CSS and JavaScript. No build step: open `index.html` or serve the folder.

Hartridge Roofing is an invented business. Before launch, replace:

| What | Where |
| --- | --- |
| `https://jjroofworks.vercel.app` | all `.html` files, `sitemap.xml`, `robots.txt` |
| `01632 960 142` and `+441632960142` (a number reserved for fiction) | all `.html` files, `js/main.js` |
| `hello@hartridge-roofing.example` | all `.html` files, `js/main.js` |
| Opening hours | all `.html` files |
| Sample reviews and review profiles | `js/reviews.js` |
| Before and after illustrations | `our-work.html`, `index.html`, service pages |
| Privacy wording: company name and address, retention period, any form service you add | `privacy.html` |
| `FORM_ENDPOINT`, so enquiries arrive without the visitor's email app | `js/main.js` |

Add the company registration number and registered address to the footer; UK limited companies must show them.

`robots.txt` and `sitemap.xml` only work from the root of a domain, so host this folder as its own site when it goes live.
Review stars are deliberately left out of the structured data, because Google ignores them for a firm's own reviews.
The Archivo font is under the SIL Open Font License (`fonts/LICENSE.txt`).
