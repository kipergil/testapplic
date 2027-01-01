# Going live and getting found: owner's checklist

In order of expected effect. Steps 1 to 3 matter more than everything else here put together.

## 1. Move the domain

1. Get the owner's approval of the wording, the areas and the guarantee.
2. Export or screenshot the old Squarespace site, including photos. Don't cancel it yet.
3. In Vercel, add `www.jmroofworks.co.uk` and `jmroofworks.co.uk` to the `jmroofworks` project, with the bare domain redirecting to `www`.
4. At the domain's DNS provider, enter the records Vercel shows. **Leave the mail (MX and TXT) records alone**, or info@jmroofworks.co.uk will stop working.
5. Check that `/services`, `/portfolio`, `/reviews`, `/contact` and `/home` all open.
6. Run `python3 scripts/seo_crawl.py https://www.jmroofworks.co.uk`. It should report 0 problems and no `X-Robots-Tag` line.
7. Then redirect `*.vercel.app` to the domain in `vercel.json`, in place of the `noindex` rule.

## 2. Google Business Profile

For "roofers near me" searches Google shows the map first, and this profile decides who appears there. The website can't do that job.

- Claim or update the profile. Category: roofing contractor. Set it up as a service-area business if customers don't visit the address.
- Use exactly the same name, phone number and web address as the site.
- Add real job photos and the service list.
- Ask each happy customer for a Google review, and reply to all of them. Don't offer rewards, and don't ask only the happy ones to post.

## 3. What the site still needs from the owner

| Needed | What it unlocks |
|---|---|
| Typical price ranges | A cost guide, the most common type of search we found |
| The town and date of each job in the gallery | Captions people search for, and a page for any place with three or more jobs |
| Registered address | A legal requirement for company websites, and the address Google asks for in business markup |
| Opening hours | Hours in search results |
| A check of the reviews on `/reviews` | Confidence that each one is from a real customer and still on Google |
| Review of the three guides in `drafts/` | Pages for leak, planning and "how to choose" searches |
| Experience of rubber, fibreglass and felt roofs | A comparison guide |

## 4. Google Search Console

1. Add `jmroofworks.co.uk` as a domain property and verify it through DNS. If the old site already had a property, keep using it.
2. Before the move, export 16 months of queries and pages. This is the baseline for the old site.
3. After the move, submit `https://www.jmroofworks.co.uk/sitemap.xml`.
4. Use URL Inspection to request indexing for `/`, `/roof-repairs`, `/flat-roofs`, `/pitched-roofs`, `/guttering-fascias-soffits`, `/leadwork`, `/roof-problems` and `/areas`.
5. After four weeks, export queries, pages and the indexed count into `seo-audit.md`.

## 5. Bing Webmaster Tools

Import the site from Search Console. Bing's index also feeds Copilot, DuckDuckGo and ChatGPT search. Claim the free Bing Places listing too.
After each content update, run `python3 scripts/indexnow.py`.

## 6. Links worth asking for

| Who | Why they would link |
|---|---|
| Checkatrade and Bark | The firm appears to have profiles there. Make sure each one links to the site |
| Facebook and Instagram | The firm's own pages. Put the web address in the bio |
| NFRC and similar trade bodies | Members are listed in a public directory. Only if the firm joins |
| Tile, slate and membrane makers | Many list approved installers. Only if the firm is approved |
| Roofing suppliers the firm buys from | Trade customers are sometimes featured |
| Builders, architects, surveyors, solar and loft firms it works with | They need a roofer to recommend. Offer to recommend them back |
| Letting and managing agents | Their tenants and landlords need the roof problems page |
| Local business groups and chambers of commerce | Member directories |
| Residents' associations and local news sites | Seasonal advice, such as checking gutters before winter, linking to `/roof-problems` |
| Clubs or charities the firm already supports | A thank-you link |

Don't buy links or swap them in bulk. Google treats both as spam.

## 7. Badge for partners

```html
<a href="https://www.jmroofworks.co.uk/"><img src="https://www.jmroofworks.co.uk/img/badge.svg" width="240" height="72" alt="Roofing by JM Roofworks"></a>
```

Offer it to firms that have really worked with JM Roofworks. If it is given in exchange for something, add `rel="sponsored"` to the link.

## Each time the site changes

1. `python3 scripts/build_sitemap.py`, and note the number of URLs it prints
2. Commit, and let Vercel deploy
3. `python3 scripts/seo_crawl.py https://www.jmroofworks.co.uk`, and fix anything it reports
4. `python3 scripts/indexnow.py`
5. Never delete a public page. Redirect it in `vercel.json`, or mark it `noindex`
