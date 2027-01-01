#!/usr/bin/env python3
"""Write sitemap.xml from the pages themselves. Run from anywhere, before committing.

Leaves out noindex pages. lastmod is the last commit date of each page, or today if it has uncommitted changes.
"""
import datetime, pathlib, re, subprocess

root = pathlib.Path(__file__).resolve().parent.parent


def git(*args):
    return subprocess.run(["git", *args], cwd=root, capture_output=True, text=True).stdout.strip()


rows = []
for page in root.glob("*.html"):
    html = page.read_text("utf-8")
    url = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    if not url or re.search(r'name="robots" content="[^"]*noindex', html):
        continue
    changed = git("status", "--porcelain", "--", page.name)
    date = "" if changed else git("log", "-1", "--format=%cs", "--", page.name)
    rows.append((url[1], date or datetime.date.today().isoformat()))
rows.sort(key=lambda r: (r[0].count("/") > 3 and not r[0].endswith("/"), r[0]))
body = "\n".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>" for u, d in rows)
(root / "sitemap.xml").write_text(
    f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}\n</urlset>\n', "utf-8")
print(f"{len(rows)} URLs in sitemap.xml")
