import { name, email, programmes, social } from './content.js';
import { publication } from './publication.js';

export const arrows = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M6 18 18 6M6 6h12v12',
  down: 'm6 9 6 6 6-6',
  heart: 'M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-2.7A5.4 5.4 0 0 1 22 8c0 6-7 10-10 13Z',
  play: 'M9 6v12l10-6Z',
  menu: 'M2 5h20M2 12h20M2 19h20',
  close: 'M5 5l14 14m0-14L5 19',
  back: 'M20 12H4m7 7-7-7 7-7',
};
export const glyph = (n) =>
  `<svg class="glyph ${n}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${arrows[n]}"/></svg>`;
export const motif = (n, cls = '') =>
  `<img class="${cls}" src="/assets/${n}.svg" alt="" width="64" height="64">`;
export const kicker = (text) => `<p class="kicker">${motif('leaf')}${text}</p>`;
export const btn = (href, label, cls = '', icon = 'arrow') =>
  `<a class="btn ${cls}" href="${href}">${label}${glyph(icon)}</a>`;
export const link = (href, label) => `<a class="text-link" href="${href}">${label} ${glyph('arrow')}</a>`;
export const mail = (subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;
export const channels = social
  .map(([label, url]) => `<a class="social" href="${url}">${label} ${glyph('up')}</a>`)
  .join('');
export const play = (p, label = 'Watch the film') =>
  `<a class="watch" data-film="${p.film}" href="/news/${p.film}/#film"><span>${glyph('play')}</span>${label}</a>`;
const routes = [
  ['Home', '/'],
  [
    'About us',
    [
      ['About the Foundation', '/about/'],
      ['Mission and vision', '/mission/'],
      ['Newsletter', '/newsletter/'],
    ],
  ],
  [
    'Our work',
    [
      ['Initiatives and projects', '/projects/'],
      ['Impact and transparency', '/impact/'],
      ['Volunteer', '/get-involved/volunteer/'],
      ['Partnerships', '/get-involved/partner/'],
    ],
  ],
  ['News', '/news/'],
  ['Gallery', '/gallery/'],
  ['Contact', '/contact/'],
];
function header(route) {
  function item([name, path]) {
    const active = path === route || (path === '/news/' && route.startsWith('/news/'));
    return `<a href="${path}"${active ? ' aria-current="page"' : ''}>${name}</a>`;
  }
  const nav = routes
    .map(([label, path]) => {
      if (typeof path === 'string') return item([label, path]);
      return `<details class="nav-group"><summary${path.some(([, url]) => route === url) ? ' class="selected"' : ''}>${label} ${glyph('down')}</summary><div>${path.map(item).join('')}</div></details>`;
    })
    .join('');
  return `<a href="#main" class="skip">Skip to content</a>
    <header><div class="wrap bar">
    <a class="brand" href="/" aria-label="${name} home"><img src="/assets/horizontal-primary.svg" alt="${name}" width="732" height="194"></a>
    <button class="toggle" type="button" aria-controls="primary" aria-expanded="false" aria-label="Menu">${glyph('menu')}${glyph('close')}</button>
    <nav id="primary" aria-label="Main">${nav}</nav>
    <a class="btn involve" href="/get-involved/">${glyph('heart')} Get involved</a>
    </div></header>`;
}
const footer = `<footer><div class="wrap">
  <div class="foot-grid">
    <div><a href="/"><img src="/assets/horizontal-reverse.svg" width="732" height="194" alt="${name}"></a>
      <p>Helping children. Supporting people.<br>Building a better future.</p></div>
    <div><h2>Foundation</h2><a href="/about/">About us</a><a href="/mission/">Mission and vision</a><a href="/projects/">Initiatives and projects</a><a href="/impact/">Impact and transparency</a></div>
    <div><h2>Explore</h2><a href="/news/">Publication archive</a><a href="/gallery/">Gallery</a><a href="/get-involved/">Get involved</a><a href="/donate/">Donations</a><a href="/contact/">Contact</a></div>
    <div><h2>Stay connected</h2><a href="/newsletter/">Newsletter</a><a href="mailto:${email}">${email}</a><div class="channels">${channels}</div></div>
  </div>
  <div class="legal"><span>© ${publication.legalName} · CAC IT ${publication.registration}</span><div><a href="/legal/">Legal notice</a><a href="/privacy/">Privacy and legal information</a></div></div>
  </div></footer>`;
export const invitation = `<aside class="join"><div class="wrap"><div>${kicker('Get involved')}<h2>Make time for <em>others.</em></h2></div>${btn('/get-involved/', 'Ways to help', 'gold')}</div></aside>`;
export const lead = (label, title, intro) =>
  `<div class="intro"><div class="wrap">${kicker(label)}<h1>${title}</h1><p>${intro}</p></div></div>`;
export const storyCards = programmes
  .map(
    (p) =>
      `<a data-kind="story" data-topic="${p.key}" href="/news/${p.film}/"><div class="story-art ${p.key}">${motif(p.key)}</div><span class="overline">${p.title}</span><h3>${p.story}</h3><p>${p.excerpt}</p><span class="text-link">Read the story ${glyph('arrow')}</span></a>`,
  )
  .join('');
export const stories = `<div class="grid stories">${storyCards}</div>`;
export function layout({ route, title, description, body }, origin) {
  const full = route === '/' ? name : `${title} | ${name}`;
  const url = origin + route;
  const index = origin && route !== '/404.html';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    alternateName: 'Abu Bakr Aid Foundation',
    legalName: publication.legalName,
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Corporate Affairs Commission (Nigeria) IT number',
      value: publication.registration,
    },
    email,
    sameAs: social.map(([, url]) => url),
    ...(origin && { url: origin + '/', logo: origin + '/assets/emblem-primary.svg' }),
  };
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${full}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#0C3528">
<meta property="og:type" content="website"><meta property="og:title" content="${full}">
<meta property="og:description" content="${description}"><meta property="og:site_name" content="${name}">
${index ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta property="og:image:alt" content="Illustration of two smiling children in golden light">` : '<meta name="robots" content="noindex,nofollow">'}
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="stylesheet" href="/engage.css">
<script defer src="/engage.js"></script>
<script defer src="/site.js"></script>
</head><body>${header(route)}<main id="main" tabindex="-1">${body}</main>${footer}
${route === '/' || route === '/projects/' ? `<dialog class="cinema" aria-label="Foundation film"><button class="dismiss" aria-label="Close film">${glyph('close')}</button>${programmes.map((p) => `<div data-movie="${p.film}" hidden><video playsinline controls preload="none" aria-label="${p.story}, silent film" data-src="/assets/${p.film}.mp4"></video><h2>${p.story}</h2><a href="/news/${p.film}/#transcript">Read the transcript</a></div>`).join('')}</dialog>` : ''}
</body></html>`;
}
