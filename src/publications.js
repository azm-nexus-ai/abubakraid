import { programmes } from './content.js';

// Only final, signed-off copy belongs in this public file. See docs/engagement.md.
export const editions = [];
export const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const sourceHosts = new Set(['www.fao.org', 'www.ipcinfo.org']);
function sourceLink({ label, url }) {
  const ref = new URL(url);
  return (
    typeof label === 'string' &&
    label.trim() &&
    typeof url === 'string' &&
    ref.protocol === 'https:' &&
    !ref.username &&
    !ref.password &&
    sourceHosts.has(ref.host)
  );
}
export function publicationBody(item, mail = false) {
  const cover = item.cover
    ? `<figure${mail ? ' style="margin:18px 0"' : ''}><img src="${mail ? 'cid:cover' : '/assets/' + item.slug + '.jpg'}" ${mail ? 'style="width:100%;height:auto"' : `width="${item.cover.width}" height="${item.cover.height}"`} alt="${escapeHtml(item.cover.alt)}"><figcaption>${escapeHtml(item.cover.caption)}</figcaption></figure>`
    : '';
  const paragraphs = (lines) => lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  const blocks = (item.sections || [])
    .map(
      (section) =>
        `<h2${mail ? ' style="color:#194932;font:28px Georgia,serif"' : ''}>${escapeHtml(section.heading)}</h2>${paragraphs(section.paragraphs)}${(section.links || []).map((ref) => `<p><a ${mail ? 'style="color:#194932"' : 'class="text-link"'} href="${escapeHtml(ref.url)}" rel="noreferrer">${escapeHtml(ref.label)}</a></p>`).join('')}`,
    )
    .join('');
  return cover + paragraphs(item.body) + blocks + `<p>Source · ${escapeHtml(item.source)}</p>`;
}
export function published(entries = editions, now = new Date()) {
  const seen = new Set(programmes.map((p) => p.film));
  const valid = (s) => typeof s === 'string' && s.trim() && !/[\u0000-\u001f]/.test(s);
  return entries
    .map((item) => {
      const { slug, kind, date, title, summary, body, topic, approved, source } = item;
      if (
        approved !== true ||
        !['news', 'newsletter'].includes(kind) ||
        typeof slug !== 'string' ||
        !/^[a-z][a-z0-9-]{1,60}$/.test(slug) ||
        seen.has(slug) ||
        !/^\d{4}-\d\d-\d\d$/.test(date) ||
        new Date(date).toISOString().slice(0, 10) !== date ||
        date > now.toISOString().slice(0, 10) ||
        ![title, summary, source].every(valid) ||
        title.length > 100 ||
        !Array.isArray(body) ||
        !body.length ||
        !body.every(valid) ||
        (item.cover !== undefined &&
          (!valid(item.cover?.alt) ||
            !valid(item.cover?.caption) ||
            ![item.cover.width, item.cover.height].every((n) => Number.isSafeInteger(n) && n > 0))) ||
        (item.sections !== undefined &&
          (!Array.isArray(item.sections) ||
            !item.sections.every(
              (s) =>
                valid(s.heading) &&
                Array.isArray(s.paragraphs) &&
                s.paragraphs.length &&
                s.paragraphs.every(valid) &&
                (!s.links || (Array.isArray(s.links) && s.links.every(sourceLink))),
            ))) ||
        !['foundation', ...programmes.map((p) => p.key)].includes(topic)
      )
        throw new Error('Review publication approval, source, copy, date and slug.');
      seen.add(slug);
      return item;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
