#!/usr/bin/env python3
"""Tell Bing and other IndexNow search engines which pages changed. Google doesn't use IndexNow.

  python3 scripts/indexnow.py            pages changed in the last 7 days
  python3 scripts/indexnow.py --days 30
  python3 scripts/indexnow.py --dry-run  show the list, send nothing

Run it after a deploy. It stops if the live domain isn't serving this site's key file yet.
"""
import argparse, datetime, json, pathlib, re, sys
import urllib.error, urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

root = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--days", type=int, default=7); ap.add_argument("--dry-run", action="store_true")
args = ap.parse_args()

key = next(f.stem for f in root.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", f.stem))
ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
since = (datetime.date.today() - datetime.timedelta(days=args.days)).isoformat()
every = list(ET.parse(root / "sitemap.xml").getroot().iter(ns + "url"))
urls = [u.find(ns + "loc").text for u in every if u.find(ns + "lastmod").text >= since]
print(f"{len(every)} URLs in the sitemap, {len(urls)} changed since {since}")
for u in urls: print(" ", u)
if args.dry_run or not urls: sys.exit()

host = urlsplit(urls[0]).netloc
location = f"https://{host}/{key}.txt"
try:
    with urllib.request.urlopen(location, timeout=20) as r: served = r.read().decode("utf-8", "replace").strip()
except OSError as e:
    served = str(e)
if served != key: sys.exit(f"Nothing sent: {location} doesn't serve the key yet. Point the domain at this site first.")

body = json.dumps({"host": host, "key": key, "keyLocation": location, "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", body, {"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=20) as r: print("Sent, status", r.status)
except urllib.error.HTTPError as e:
    sys.exit(f"IndexNow refused the request: {e.code} {e.reason}")
