# JM Roofworks

Static website for JM Roofworks Ltd in plain HTML, CSS and JavaScript. No build step.

To preview it, run `npx serve` in this folder. Opening the files directly won't work, because links have no `.html` (Vercel's `cleanUrls`).
The `jmroofworks` Vercel project deploys this folder.

- Business facts (contact details, services, experience, guarantee, card payment) come from jmroofworks.co.uk. The company number was checked at Companies House.
- The wording, drawings and icon are original to this site. No photos, logo or text were taken from the existing one.
- Canonical links point to `https://www.jmroofworks.co.uk`. On `*.vercel.app`, `vercel.json` sends `noindex` so this copy doesn't compete with the live site. It stops applying once the real domain is connected.
- `/services`, `/portfolio`, `/reviews` and `/contact` match the old site's addresses on purpose, so their rankings carry over. Don't rename them.
- After editing pages, run `python3 scripts/build_sitemap.py`, then `python3 scripts/seo_crawl.py <address>`.
- Going live, outreach and the routine for each update are in `docs/seo-outreach.md`. Guide drafts are in `drafts/`.
- The 32-character `.txt` file is the IndexNow key. It is meant to be public; don't delete it.
- SEO decisions and measurements are in `docs/seo-audit.md`.
- `js/main.js`: set `FORM_ENDPOINT` to receive quote requests directly. While empty, the form opens the visitor's email app.
- `js/reviews.js`: add genuine reviews here to show them on the site.
- The Archivo font is under the SIL Open Font License (`fonts/LICENSE.txt`).
