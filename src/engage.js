import { newsletter } from './letter.js';
import { email, programmes } from './content.js';
import { btn, link, mail, lead, kicker, motif, glyph, storyCards } from './layout.js';
import { escapeHtml as esc, published, publicationBody } from './publications.js';

const records = {
  meals: [
    'Sharing Friday lunch',
    'Potiskum, Yobe State, Nigeria',
    'Packing rice into lunch boxes is the last step we see in the kitchen. The photographs come from different Fridays, so counting boxes across the images would give a misleading total.',
    'Meals served per Friday',
    'We have no verified count of portions or people reached to publish.',
  ],
  water: [
    '1 well',
    'Completed',
    'Our first well is built. Our film illustrates the everyday reasons for bringing water closer to home. Further wells remain an ambition.',
    'How the well serves families',
    'We have no verified figures for households using the well, water quality or time saved.',
  ],
  education: [
    'A school',
    'In planning',
    'What could a child discover with a pencil, a patch of sunlight and time to watch a shadow move? Our film explores the curiosity we want to nurture in a classroom.',
    'Construction and enrolment',
    'We have no confirmed construction date, school opening or pupil count to announce.',
  ],
};
const options = (items) =>
  items.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
const topics = programmes.map((p) => [p.key, p.title]);
const archiveLabel = (kind) => (kind === 'newsletter' ? 'Newsletter' : 'Humanitarian news');
export const letterLink = `<aside class="letter-link" aria-label="Weekly newsletter"><div class="wrap">${motif('leaf')}<div><h2>The Friday Letter</h2><p>Our weekly newsletter, one story at a time.</p></div>${btn('/newsletter/', 'Explore the newsletter')}</div></aside>`;

function project(p, entries) {
  const [metric, stage, update, measure, limit] = records[p.key];
  return `<article>
 <div class="wrap split block"><div>${kicker('Our work · ' + p.title)}
 <h1>${p.heading}</h1><p>${p.detail}</p><div class="actions">${btn('/news/' + p.film + '/#film', 'Watch the film', '', 'play')}${link('#record', 'Project record')}</div></div>
 <div class="story-art ${p.key} record-art">${motif(p.key)}<strong>${metric}</strong><span>${stage}</span></div></div>
 <section class="tint" id="record"><div class="wrap block split record"><div>${kicker('Project record')}<h2>${p.status}</h2><p>${update}</p>
 ${link(p.key === 'meals' ? '/gallery/' : '/news/' + p.film + '/#transcript', p.key === 'meals' ? 'View the photographs' : 'Read the film transcript')}</div>
 <div><h3>${measure}</h3><p>${limit}</p>${link('/impact/', 'Impact and transparency')}</div></div></section>
 ${entries
   .filter((item) => item.topic === p.key)
   .map(
     (item) =>
       `<div class="wrap bulletin">${item.date} · ${link('/news/' + item.slug + '/', esc(item.title))}</div>`,
   )
   .join('')}
 <section class="wrap block"><h2>Interested in ${p.title.toLowerCase()}?</h2>
 <p>Tell us about your skills or how your organisation could help. We’ll discuss what is possible before making any arrangements.</p>
 <div class="actions">${btn('/get-involved/volunteer/?project=' + p.key, 'Offer your time')}${link('/get-involved/partner/?project=' + p.key, 'Discuss a partnership')}${link('/projects/', 'All projects')}</div></section></article>${letterLink}`;
}

function enquiry(partner) {
  const field = (title, key, hint = '', extra = '') =>
    `<label>${title}<input required name="${key}" maxlength="80" pattern=".*\\S.*" ${extra}>${hint}</label>`;
  const choices = (label, key, items) =>
    `<label>${label}<select name="${key}" required><option value="">Choose one</option>${options(items)}</select></label>`;
  const role = partner ? 'Partnership' : 'Volunteer';
  const subject = role + ' enquiry';
  return `<div class="wrap block split enquiry">
 <div>${kicker('Get involved')}<h1>${partner ? 'Work <em>together.</em>' : 'Volunteer <em>your time.</em>'}</h1>
 <p>${partner ? 'Introduce your organisation and propose a shared goal. We review proposals before agreeing to any partnership.' : 'Tell us when and how you can help. A supervisor must confirm suitability, training and safeguarding clearance privately before you start. Please wait for confirmation before travelling.'}</p>
 <p>Review your draft here, then send it from your email app. Your details stay in this tab until you copy the draft or open your email app.</p>
 <p>Leave out identity documents, payment details and information about children. We keep routine enquiries for 12 months after closure.</p>
 ${link('/privacy/', 'How we use your information')}<p>Prefer to write directly?</p>${link(mail(subject), email)}</div>
 <div class="sheet" data-enquiry="${subject}" hidden>
 <form method="post" autocomplete="off">
 <h2>${role} enquiry</h2>
 ${
   partner
     ? field('Your name', 'name', '', 'autocomplete="name"')
     : choices('Contact preference', 'preference', [
         ['email', 'Reply by email'],
         ['call', 'Email me to arrange a call'],
       ])
 }
 ${
   partner
     ? field('Organisation', 'organisation', '', 'autocomplete="organization"') +
       choices(
         'Organisation type',
         'sector',
         [
           'Charity or humanitarian organisation',
           'Faith community',
           'School or university',
           'Company',
           'Grant maker',
           'Public institution',
           'Other',
         ].map((v) => [v, v]),
       ) +
       field('Your role', 'role')
     : choices(
         'How could you help?',
         'role',
         ['Meal preparation or packing', 'Logistics', 'Professional skills', 'Other support'].map((v) => [
           v,
           v,
         ]),
       )
 }
 ${choices('Area of interest', 'project', [...topics, ['all', 'Foundation-wide']])}
 ${field(partner ? 'Proposed timeframe' : 'Your availability', 'when')}
 ${partner ? '<label>What could you contribute, and what would you like the Foundation to do?<textarea required maxlength="400" name="proposal" rows="5"></textarea></label>' : ''}
 <label class="tick"><input type="checkbox" required>I would like the Foundation to use my message to respond to this enquiry.</label>
 <button class="btn">Review draft ${glyph('arrow')}</button>
 </form>
 <section data-review hidden><h2 tabindex="-1">Review your draft</h2><p>Send this to ${email} with the subject “${subject}”.</p>
 <div class="draft" tabindex="0"></div>
 <p>Nothing has been sent yet. If your email app can’t open the full draft, copy the text instead.</p>
 <div class="actions"><a class="btn" href="${mail(subject)}">Open email app ${glyph('up')}</a>
 <button class="text-link" data-copy>Copy draft</button><button class="text-link" data-edit>Edit draft</button></div><p role="status"></p></section>
 </div></div>`;
}

export function archive(entries) {
  return `${lead('Publication archive', 'News and <em>updates</em>', 'Explore Foundation stories, humanitarian news and editions of our newsletter.')}
 <section class="wrap block library"><h2>Browse the archive</h2>
 <div data-search hidden><label>Search the archive<input type="search" placeholder="Search by keyword"></label><label>Publication<select>${options(
   [
     ['', 'All publications'],
     ['story', 'Stories and films'],
     ['news', 'Humanitarian news'],
     ['newsletter', 'Newsletters'],
   ],
 )}</select></label>
 <label>Topic<select>${options([['', 'All topics'], ...topics, ['foundation', 'Foundation-wide']])}</select></label><button class="text-link">Reset filters</button></div>
 <p role="status"></p>
 <div class="grid stories">${entries.map((i) => `<a data-kind="${i.kind}" data-topic="${i.topic}" href="/news/${i.slug}/"><div class="story-art ${i.topic}">${motif(i.topic === 'foundation' ? 'leaf' : i.topic)}</div><span class="overline">${archiveLabel(i.kind)} · ${i.date}</span><h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>${glyph('arrow')}</a>`).join('')}${storyCards}</div>
 </section>${letterLink}`;
}

export function article(item) {
  return `<article class="wrap block column">${kicker((item.kind === 'newsletter' ? 'The Friday Letter' : archiveLabel(item.kind)) + ' · ' + item.date)}<h1>${esc(item.title)}</h1>${publicationBody(item)}${link('/news/', 'Publication archive')}</article>${letterLink}`;
}

export function expand(page) {
  const entries = published();
  page(
    '/newsletter/',
    'The Friday Letter',
    'Read a sample weekly letter and manage your email subscription.',
    newsletter,
  );
  page(
    '/news/',
    'News and updates',
    'Explore Foundation stories, short films, humanitarian news and newsletters.',
    archive(entries),
  );
  for (const item of entries) {
    page('/news/' + item.slug + '/', esc(item.title), esc(item.summary), article(item));
  }
  for (const p of programmes)
    page(
      '/projects/' + p.key + '/',
      p.title + ' project',
      p.summary + ' Explore our project record and ways to help.',
      project(p, entries),
    );
  page(
    '/get-involved/partner/',
    'Partnership enquiries',
    'Prepare a partnership proposal for the Foundation and review it before sending.',
    enquiry(true),
  );
  page(
    '/get-involved/volunteer/',
    'Volunteer enquiries',
    'Tell the Foundation about your availability, preferred contact and interests.',
    enquiry(false),
  );
}
