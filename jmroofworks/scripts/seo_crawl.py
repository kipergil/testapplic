#!/usr/bin/env python3
"""Check every page in the sitemap for common SEO problems. Standard library only.

  python3 scripts/seo_crawl.py https://jmroofworks.vercel.app
  python3 scripts/seo_crawl.py http://localhost:8080 --table

The sitemap uses the launch domain, so each address is fetched from the host you give.
Exits with 1 if anything is wrong. The X-Robots-Tag on *.vercel.app is reported, not counted as an error.
"""
import argparse, json, re, sys
import urllib.error, urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.parse import urldefrag, urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = self.desc = self.canonical = self.robots = ""
        self.h1, self.links, self.ids, self.ld, self.noalt, self.words, self.og = 0, [], set(), [], 0, 0, set()
        self.tag, self.buf = None, ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.add(a["id"])
        if tag == "h1": self.h1 += 1
        elif tag == "a" and a.get("href"): self.links.append(a["href"])
        elif tag == "img" and "alt" not in a: self.noalt += 1
        elif tag == "meta":
            if a.get("name") == "description": self.desc = a.get("content", "")
            if a.get("name") == "robots": self.robots = a.get("content", "")
            if (a.get("property") or "").startswith("og:"): self.og.add(a["property"])
        elif tag == "link" and a.get("rel") == "canonical": self.canonical = a.get("href", "")
        if tag == "title" and not self.title: self.tag = "title"
        if tag in ("script", "style"): self.tag, self.buf = "ld" if a.get("type") == "application/ld+json" else "skip", ""

    def handle_endtag(self, tag):
        if tag == "script" and self.tag == "ld": self.ld.append(self.buf)
        if tag in ("title", "script", "style"): self.tag = None

    def handle_data(self, data):
        if self.tag == "title": self.title += data
        elif self.tag == "ld": self.buf += data
        elif self.tag is None: self.words += len(data.split())


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "seo-crawl/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(), r.headers, r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, b"", e.headers, url
    except OSError as e:
        return 0, str(e).encode(), {}, url


def types(node):
    if isinstance(node, list): return [t for n in node for t in types(n)]
    if not isinstance(node, dict): return []
    own = node.get("@type", []); own = own if isinstance(own, list) else [own]
    return own + [t for n in node.get("@graph", []) for t in types(n)]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("base"); ap.add_argument("--table", action="store_true", help="print a Markdown table")
    args = ap.parse_args(); base = args.base.rstrip("/")
    status, xml, _, _ = fetch(base + "/sitemap.xml")
    if status != 200: sys.exit(f"sitemap.xml returned {status}")
    locs = [e.text.strip() for e in ET.fromstring(xml).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    origin = "{0.scheme}://{0.netloc}".format(urlsplit(locs[0]))
    problems, pages, header_robots = [], {}, set()
    with ThreadPoolExecutor(6) as pool:
        got = dict(zip(locs, pool.map(lambda l: fetch(base + l[len(origin):]), locs)))
    for loc, (status, body, headers, final) in got.items():
        path = loc[len(origin):]; bad = lambda m, p=path: problems.append(f"{p}: {m}")
        if not loc.startswith(origin + "/"): bad("sitemap mixes hosts")
        if status != 200: bad(f"status {status}"); continue
        if final != base + path: bad(f"redirects to {final}")
        if headers.get("X-Robots-Tag"): header_robots.add(headers["X-Robots-Tag"])
        p = Page(); p.feed(body.decode("utf-8")); p.kb = len(body) / 1024; p.types = []; pages[path] = p
        for block in p.ld:
            try: p.types += types(json.loads(block))
            except ValueError as e: bad(f"JSON-LD does not parse: {e}")
        if not p.title: bad("no title")
        if len(p.title) > 60: bad(f"title is {len(p.title)} characters")
        if not p.desc: bad("no description")
        if len(p.desc) > 155: bad(f"description is {len(p.desc)} characters")
        if p.h1 != 1: bad(f"{p.h1} H1s")
        if p.canonical != loc: bad(f"canonical is {p.canonical or 'missing'}")
        if "noindex" in p.robots: bad("noindex page in the sitemap")
        if p.kb > 200: bad(f"HTML is {p.kb:.0f} KB")
        if p.noalt: bad(f"{p.noalt} images without alt")
        missing = {"og:site_name", "og:url", "og:title", "og:description", "og:image"} - p.og
        if missing: bad("missing " + ", ".join(sorted(missing)))
    for field in ("title", "desc"):
        for value, n in Counter(getattr(p, field) for p in pages.values()).items():
            if n > 1: problems.append(f"{field} used on {n} pages: {value}")
    inbound, others = defaultdict(set), defaultdict(set)
    for path, p in pages.items():
        for href in p.links:
            url, frag = urldefrag(urljoin(base + path, href))
            if not url.startswith(base): continue
            target = url[len(base):] or "/"
            if target != path: inbound[target].add(path)
            if target in pages:
                if frag and frag not in pages[target].ids: problems.append(f"{path}: #{frag} not found on {target}")
            else: others[target].add(path)
    for target, sources in others.items():
        s = fetch(base + target)[0]
        if s != 200: problems.append(f"{target}: broken link ({s}) from {', '.join(sorted(sources))}")
    for path in pages:
        if len(inbound[path]) < 2: problems.append(f"{path}: linked from {len(inbound[path])} other pages")
    if args.table:
        print("| Page | Title | Title length | Description length | Words | KB | JSON-LD |\n|---|---|---|---|---|---|---|")
        for path, p in pages.items():
            print(f"| {path} | {p.title.replace('|', '&#124;')} | {len(p.title)} | {len(p.desc)} | {p.words} | {p.kb:.0f} | {', '.join(sorted(set(p.types)))} |")
    print(f"\n{len(locs)} sitemap URLs, {len(pages)} loaded, {len(problems)} problems")
    if header_robots: print("X-Robots-Tag header:", ", ".join(header_robots))
    for line in problems: print(" -", line)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
