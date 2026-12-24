import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { makePages } from './pages.js';
import { releaseSettings } from './release.js';
import { layout } from './layout.js';
import { publication } from './publication.js';

const { origin, payment } = releaseSettings(process.env, process.argv.includes('--vercel'));
const pages = makePages(payment, publication, !origin);
const out = 'dist';
rmSync(out, { recursive: true, force: true });
cpSync('public', out, { recursive: true });
for (const page of pages) {
  const file = out + page.route + (page.route.endsWith('/') ? 'index.html' : '');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, layout(page, origin));
}
const urls = pages
  .filter((p) => p.route !== '/404.html')
  .map((p) => `<url><loc>${origin}${p.route}</loc></url>`);
if (origin)
  writeFileSync(
    join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('\n')}</urlset>`,
  );
writeFileSync(
  join(out, 'robots.txt'),
  origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
);
console.log(`Built ${urls.length} pages plus 404. ${origin || 'Preview indexing disabled.'}`);
