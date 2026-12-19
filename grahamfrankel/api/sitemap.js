// Dynamic sitemap: lists every .html page deployed with the site,
// so a new page appears in /sitemap.xml without editing this file.
const fs = require('fs');
const path = require('path');

const SITE = 'https://grahamfrankel.vercel.app';
const FALLBACK = ['index.html', 'ping.html', 'kates-progress.html', 'author.html'];
// Home first, then the book pages, then everything else.
const PRIORITY = { 'index.html': '1.0', 'ping.html': '0.9', 'kates-progress.html': '0.9' };

function pages() {
  for (const dir of [process.cwd(), path.join(__dirname, '..')]) {
    try {
      const found = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
      if (found.length) return found;
    } catch (e) { /* try the next location */ }
  }
  return FALLBACK;
}

module.exports = (req, res) => {
  const urls = pages()
    .sort((a, b) => (PRIORITY[b] || '0.5') - (PRIORITY[a] || '0.5') || a.localeCompare(b))
    .map((f) => {
      const loc = SITE + '/' + (f === 'index.html' ? '' : f);
      return `  <url><loc>${loc}</loc><priority>${PRIORITY[f] || '0.5'}</priority></url>`;
    });
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join('\n') + '\n</urlset>\n'
  );
};
