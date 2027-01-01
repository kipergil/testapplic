# SEO audit: JM Roofworks

## Confirmed values (1 January 2027)

| Variable | Value |
|---|---|
| Live URL | `https://www.jmroofworks.co.uk` (with `www`) |
| The site | JM Roofworks Ltd: roof repairs, pitched and flat roofs, gutters, fascias, soffits and leadwork, with free quotes |
| Audience and markets | Homeowners in Hertfordshire first, then Essex and north London. English only |
| Content source | HTML files in `jmroofworks/`. Guides are saved as unpublished drafts in `jmroofworks/drafts/` |
| Owner rules | One PR per phase; merge and deploy without asking. Never delete anything on Vercel. Don't touch the other sites in this repo |

## The most important finding

`www.jmroofworks.co.uk` still serves the old Squarespace site. This site runs at `jmroofworks.vercel.app`, which sends `noindex`.
**Nothing below can affect rankings until the domain points at the new site.**

Old addresses in the Squarespace sitemap: `/home`, `/services`, `/portfolio`, `/reviews`, `/contact`. All must keep working after the switch.

## Keyword research

Source: Google autocomplete (`hl=en-GB`, `gl=uk`), 1 January 2027, about 110 seed queries.
Autocomplete shows that people type a phrase. **It gives no search volumes.** Replace these guesses with Search Console data when it exists.

| Cluster | Examples seen | Intent | Page |
|---|---|---|---|
| Roofer + place | roofers hertfordshire, roofers essex, roofers north london, roofers enfield, roofers hoddesdon, roofers cheshunt | Hire | `/`, `/areas` |
| Roof repair + place | roof repairs hertfordshire, roof repair st albans, roof repairs enfield | Hire | `/roof-repairs` |
| Flat roof | flat roof repair north london, flat roof repair enfield, flat roof replacement cost | Hire, price | `/flat-roofs` |
| Flat roof materials | epdm vs grp, epdm vs felt, epdm vs fibreglass roof | Compare | Guide (draft) |
| New roof | new roof cost uk 3 bed semi, how much to replace a roof uk, roof replacement essex | Price, hire | `/pitched-roofs` |
| Gutters and roofline | gutter repair hertfordshire, fascias guttering and soffits hertfordshire, fascia and soffit replacement cost | Hire, price | `/guttering-fascias-soffits` |
| Chimney and lead | chimney repairs hertfordshire, chimney repair enfield, chimney flashing repair cost | Hire, price | `/leadwork` |
| Diagnosis | roof leaking in heavy rain, damp patch on ceiling after heavy rain, slipped tiles on roof, signs you need a new roof | Learn | `/roof-problems`, guide (draft) |
| Choosing | how to choose a good roofer uk, how to find a reputable roofer | Learn | Guide (draft), `/reviews` |
| Rules | do i need planning permission for a new roof uk | Learn | Guide (draft) |
| Brand | jm roofworks, jm roofworks ltd reviews | Navigate | `/`, `/reviews` |

No suggestions appeared for lead flashing + place or for "flat roof repair hertfordshire".

**Who ranks.** Sampled with a web search tool, not a UK browser, so treat it as indicative. Checkatrade, Bark, Which? Trusted Traders,
TrustATrader, MyBuilder and MyJobQuote fill most results for "roofers in Hertfordshire" and for Enfield. They win on reviews, prices and town coverage.
A single firm's realistic routes are its Google Business Profile, its profiles on those sites, and specific pages that answer a question better than a directory does.

**Costs.** Cost queries appear in nearly every cluster, but the firm publishes no prices, so no cost page has been written. See "Needed from the owner".

## Baseline crawl

`python3 scripts/seo_crawl.py https://jmroofworks.vercel.app`, 1 January 2027

| Measure | Result |
|---|---|
| URLs in sitemap | 11, all 200 |
| Indexable | 0 (`noindex` header on the Vercel address, on purpose) |
| Titles over 60 characters | 1 (`/`, 61) |
| Duplicate titles or descriptions | 0 |
| Descriptions over 155 characters | 0 |
| Pages without exactly one H1 | 0 |
| JSON-LD that doesn't parse | 0 |
| Broken links | 0 |
| Largest HTML | 48 KB (`/our-work.html`) |
| Pages with fewer than two links from other pages | 1 (`/`, linked only as `index.html`) |

## Speed baseline

Live site, 390 px phone profile, 4x CPU slowdown, 1.6 Mbps with 150 ms latency, median of three runs. Lab numbers; TBT stands in for INP.

| Page | LCP | CLS | TBT | Transferred |
|---|---|---|---|---|
| `/` | 0.71 s | 0.000 | 100 ms | 120 KB |
| `/services.html` | 0.64 s | 0.000 | 14 ms | 114 KB |
| `/roof-repairs.html` | 0.62 s | 0.000 | 19 ms | 114 KB |

## Structured data gaps

Checked against Google's [Local Business](https://developers.google.com/search/docs/appearance/structured-data/local-business) and [site name](https://developers.google.com/search/docs/appearance/site-names) pages.

| Page type | Present | Missing |
|---|---|---|
| Home | name, telephone, url, image, region | `address` street, town and postcode (Google requires an address); `openingHoursSpecification`; `geo`; `priceRange`. All need the owner. Also `logo`, `alternateName` |
| Service | Service, BreadcrumbList | `FAQPage` for the visible questions |
| Services list | BreadcrumbList | `ItemList` |

Review stars are left out on purpose: Google's page limits `review` and `aggregateRating` to sites that review *other* businesses.

## Other findings

- New addresses differ from the old site's (`/services.html` instead of `/services`). Keeping the old ones avoids redirects.
- No favicon in PNG form, no 404 page, and every page shares one preview image.
- The pitched roof page understates Building Regulations: the [Planning Portal](https://www.planningportal.co.uk/permission/common-projects/roof/building-regulations-re-roofing) says re-roofing needs approval in most situations.
- Essex and north London aren't mentioned anywhere.

## Decision: no town or county pages

Google's [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) list pages aimed at specific cities that funnel to one place, and blocks of town names.
The firm has supplied no jobs, photos or prices by place, so town pages could only repeat each other. One `/areas` page covers the demand.
**Threshold for a future place page:** three real jobs in that place, each with a photo and a short description.

## Needed from the owner

- Point `www.jmroofworks.co.uk` at this Vercel project.
- After that, from Search Console: queries, pages and indexed count for the last 16 months, including the old site's history.
- From Bing Webmaster Tools: the same, by importing the Search Console property.
- Registered address, opening hours, typical price ranges, job photos.

## Phase 1: technical and on-page (1 January 2027)

| Measure | Before | After |
|---|---|---|
| Crawl problems | 2 | 0 |
| Old-site addresses that answer without a redirect | 0 of 4 | 4 of 4 (`/home` redirects to `/`) |
| Pages with `FAQPage` markup matching visible questions | 0 | 6 |
| Share images | 1, shared by all pages | 1 per page |
| PNG favicons and logo | none | 96, 180 and 512 px |

Also done:
- Titles and H1s lead with the phrases people type: "roofers", "flat roof repairs", "gutter repairs", "chimney repairs".
- Essex and north London added to the copy, `areaServed` and the postcode checker.
- `WebSite` has `alternateName`; the business has `logo` and a service catalogue; `/services` has `ItemList`.
- `noindex` 404 page. Sitemap generated from the pages with real change dates.
- Building Regulations answer corrected to match the Planning Portal.

No `SearchAction`, because the site has no search. No redirect from `*.vercel.app` yet: until the domain moves it would send visitors to the old site.

## Phase 2: landing pages (1 January 2027)

| Page | Cluster | Built from |
|---|---|---|
| `/areas` | Roofer + place | The postcode checker's own coverage list |
| `/roof-problems` | Diagnosis | The six problems on the home page, which search engines could previously see only one of |

13 indexable URLs (was 11), 0 crawl problems. Both pages are linked from the footer of every page.
The list of 16 town names came off the home and contact pages and now appears once, on `/areas`.

Not built, because there isn't enough real content: town or county pages, price pages, seasonal pages, other languages.

## Phase 3: content (1 January 2027)

Three guides are saved as drafts in `drafts/`. They are not deployed, not in the sitemap and marked `noindex`.

| Draft | Searches it answers |
|---|---|
| `roof-leaking-in-heavy-rain` | roof leaking in heavy rain, damp patch on ceiling after heavy rain, does home insurance cover roof leaks |
| `how-to-choose-a-roofer` | how to choose a good roofer, how to find a reputable roofer |
| `planning-permission-new-roof` | do i need planning permission for a new roof uk |

Each has a yellow box listing what the owner must check. **To publish one:** delete the box, move the file up into `jmroofworks/`, replace the
`robots` tag with a `canonical` tag, add `datePublished` and `dateModified` to its `Article` markup, link to it from `/roof-problems`, then rebuild the sitemap.

Not written:
- **EPDM vs GRP vs felt.** Strong demand, but the trade body pages that would back it up blocked access or didn't cover it. The owner's own experience could fill this gap.
- **What a new roof or repair costs.** The strongest demand of all. It needs the firm's real price ranges.

**Linkable asset:** `/roof-problems`, which explains how it rates urgency and invites others to cite it. It has no `Dataset` markup because it is advice, not data.

## Phase 4: off-site and search engine setup (1 January 2027)

- `docs/seo-outreach.md`: domain move, Google Business Profile, Search Console, Bing, links, and the routine for each update
- `scripts/indexnow.py` and its key file. Nothing has been sent: it refuses to run until the domain serves the key
- `img/badge.svg` with a snippet for partners
- `llms.txt`

## Real photos and reviews (1 January 2027)

- `/portfolio` is now a gallery of 19 real jobs, with `ImageGallery` markup. `/gallery` redirects to it. The illustrated before/after sliders are gone.
- `/reviews` shows 29 Google reviews, 3 of them featured. Service pages and the home page use real photos.
- No star-rating markup: Google doesn't allow a business to mark up reviews of itself for star results.
