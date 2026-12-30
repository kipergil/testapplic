# JM Roofworks

Static website for JM Roofworks Ltd in plain HTML, CSS and JavaScript. No build step.
The `jmroofworks` Vercel project deploys this folder.

- Business facts (contact details, services, experience, guarantee, card payment) come from jmroofworks.co.uk. The company number was checked at Companies House.
- The wording, drawings and icon are original to this site. No photos, logo or text were taken from the existing one.
- Canonical links point to `https://www.jmroofworks.co.uk`. On `*.vercel.app`, `vercel.json` sends `noindex` so this copy doesn't compete with the live site. It stops applying once the real domain is connected.
- Old addresses (`/services`, `/portfolio`, `/reviews`, `/contact`) redirect to the new pages.
- `js/main.js`: set `FORM_ENDPOINT` to receive quote requests directly. While empty, the form opens the visitor's email app.
- `js/reviews.js`: add genuine reviews here to show them on the site.
- The Archivo font is under the SIL Open Font License (`fonts/LICENSE.txt`).
