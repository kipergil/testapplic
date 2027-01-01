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
- The Archivo font is under the SIL Open Font License (`fonts/LICENSE.txt`).

## Photos and reviews

- Photos are in `img/work/`, two files each: `name.webp` (up to 1440 px) and `name-small.webp` (560 px). To add one, copy a `<figure>` in `portfolio.html`. Hide house numbers, number plates and faces first, and re-save the photo so its location data is removed.
- Reviews are in `reviews.html` and `index.html`, copied word for word from the firm's Google listing. Don't edit their wording. Update the "43 Google reviews, January 2027" line on both pages when it changes.
- Two reviews with identical wording under different names were left out on purpose.

## Logo

`img/logo.webp` is the firm's own logo, cropped from the full version on their old site (which also carries the phone number and email). It is gold on transparent, so only put it on a dark background.
