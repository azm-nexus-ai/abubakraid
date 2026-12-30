import { expand, letterLink } from './engage.js';
import { name, email, programmes, photographs } from './content.js';
import {
  btn,
  link,
  glyph,
  motif,
  mail,
  channels,
  kicker,
  lead,
  play,
  stories,
  invitation,
} from './layout.js';

import { brandStatement, givingPage, legalRows, privacyRows } from './disclosures.js';
import { publication } from './publication.js';

export function makePages(payment = null, profile = publication, review = false) {
  const pages = [];
  function page(route, title, description, body) {
    pages.push({ route, title, description, body });
  }
  const seal = `<div class="seal"><img src="/assets/emblem.webp" alt="The Foundation emblem in relief, with open hands supporting a family beneath a leafy branch." width="800" height="800" loading="lazy"></div>`;
  const list = (items) =>
    `<div class="wrap block rows">${items.map(([t, d, next]) => `<section><h2>${t}</h2><div><p>${d}</p>${next || ''}</div></section>`).join('')}</div>`;

  page(
    '/',
    'Home',
    'Explore Abū Bakr Aid Foundation’s Friday meals in Potiskum, its work on water and its plans for a school.',
    `
  <section class="hero">
    <img class="hero-art" alt="Illustration of two smiling children under leafy branches in warm sunlight." width="1942" height="809"
      fetchpriority="high" src="/assets/hope-1942.webp" srcset="/assets/hope-880.webp 880w, /assets/hope-1280.webp 1280w, /assets/hope-1942.webp 1942w"
      sizes="(max-width: 720px) 140vw, 100vw">
    <div class="wrap">
      <div class="hero-copy">
        ${kicker(name)}
        <h1>Helping children.<br><em>Building hope.</em></h1>
        <p>We support children and families through Friday meals in Potiskum, access to water and a vision for education.</p>
        <div class="actions">${btn('/projects/', 'Explore our work', 'gold')}${play(programmes[0], 'Watch our film')}</div>
      </div>
    </div>
  </section>
  <section class="pillars" aria-label="Our initiatives"><div class="wrap grid">
    ${programmes.map((p) => `<a href="/projects/${p.key}/">${motif(p.key)}<div><h2>${p.title}</h2><p>${p.summary}</p></div>${glyph('up')}</a>`).join('')}
  </div></section>
  <section class="block split wrap"><div>
    ${kicker('About the Foundation')}<h2>Care begins with <em>open hands.</em></h2>
    <p>In Potiskum, a Friday lunch passes from a cook to a volunteer and into a family’s hands. That simple exchange captures what we value at Abū Bakr Aid Foundation.</p>
    ${link('/about/', 'Meet the Foundation')}
  </div>${seal}</section>
  <section class="tint"><div class="block wrap">${kicker('News and updates')}<h2>Foundation <em>stories</em></h2>${stories}${link('/news/', 'Browse all publications')}</div></section>
  ${letterLink}
  ${invitation}
  <aside class="wrap privacy-note" aria-label="Website privacy">This website uses no cookies or advertising trackers. ${link('/privacy/', 'How we handle your data')}</aside>`,
  );

  page(
    '/about/',
    'About us',
    'Learn about the values and the work of Abū Bakr Aid Foundation, from Friday meals to its vision for education.',
    `
  <div class="wrap block split"><div>${kicker('About us')}<h1>Abū Bakr <em>Aid Foundation</em></h1>
  <p>Our work starts with everyday needs. A meal to share. Water for a family’s daily routines. A place for children to learn.</p>
  <p>Families, cooks, volunteers and supporters all play a part in our Friday Charity Project in Potiskum. Beyond Friday meals, we have built one well and plan to build a school.</p>
  <p>${brandStatement(profile)}</p>
  ${btn('/mission/', 'Mission and vision')}</div>${seal}</div>
  <section class="tint"><div class="wrap block">${kicker('Our values')}<h2>What guides <em>our work</em></h2>
  <div class="grid values">${[
    [
      'child',
      'Compassion',
      'A child’s privacy matters. When we share a story, we focus on the work and protect the people involved.',
    ],
    [
      'support',
      'Care',
      'From the first stir of the pot to the last box packed, small acts of care make a shared meal possible.',
    ],
    [
      'future',
      'Hope',
      'We look beyond today’s meal towards a future in which children have a place to learn.',
    ],
  ]
    .map(([icon, t, d]) => `<div>${motif(icon)}<h3>${t}</h3><p>${d}</p></div>`)
    .join('')}</div></div></section>${invitation}`,
  );

  page(
    '/mission/',
    'Mission and vision',
    'Helping children. Supporting people. Building a better future. Learn how our mission guides our community work.',
    `
  ${lead('Mission and vision', 'Building a <em>better future.</em>', 'Helping children. Supporting people. These commitments guide the work we do today and the future we hope to build.')}
  ${list([
    [
      'Our mission',
      'To support children and families with care and dignity. Our Friday meals and work on water put that purpose into practice.',
      link('/projects/', 'Explore our projects'),
    ],
    [
      'Our vision',
      'We want children to have the everyday essentials they need and the freedom to learn. Our plan to build a school is one expression of that hope.',
      link('/news/school/', 'Read about our plans'),
    ],
    [
      'Our responsibility',
      'Supporters deserve a clear account of what has happened and what remains a goal. We share the difference openly.',
      link('/impact/', 'Impact and transparency'),
    ],
  ])}${invitation}`,
  );

  page(
    '/projects/',
    'Initiatives and projects',
    'See the Friday Charity Project in Potiskum, one completed well and our plans for education.',
    `
  ${lead('Our work', 'Initiatives and <em>projects</em>', 'Explore our work on meals, water and education through three short films from the Foundation.')}
  <div class="wrap projects block">${programmes
    .map(
      (p) => `<section id="${p.key}">
    <div class="story-art ${p.key}">${motif(p.key)}</div><div>
    <span class="overline">${p.status}</span><h2>${p.heading}</h2><p>${p.detail}</p>
    <div class="actions">${play(p)}${link('/projects/' + p.key + '/', 'Project record')}${link('/news/' + p.film + '/', 'Read the story')}</div></div></section>`,
    )
    .join('')}</div>
  ${invitation}`,
  );

  page(
    '/impact/',
    'Impact and transparency',
    'What the Foundation has completed, what is planned and how to ask about our work or funding.',
    `
  ${lead('Accountability', 'Impact and <em>transparency</em>', 'Here is what we can confirm from our project records and films, and what remains a goal.')}
  ${list([
    [
      'Friday meals',
      'Our Friday Charity Project brings prepared meals to families in Potiskum. The photographs show how the meals are prepared and packed. We do not have a verified total of meals or people served to publish.',
      link('/gallery/', 'View the photographs'),
    ],
    [
      'One well built',
      'We have built one well. We hope to build more. The film explains the everyday uses of water that inspired the project.',
      link('/news/well/', 'Water for the everyday'),
    ],
    [
      'A school in planning',
      'The proposed school is a goal for the future. We have no completed building or pupil enrolment to report.',
      link('/news/school/', 'Our vision for education'),
    ],
    [
      'How we manage funds',
      'Our constitution requires us to use funds for the Foundation’s stated purposes, record all income and spending and have our accounts independently audited each year.',
      link('/legal/', 'View our registration details'),
    ],
    [
      'Financial enquiries',
      'For questions about funding, expenses or available financial records, contact the Foundation directly. Please do not send payment details by email.',
      link(mail('Financial records enquiry'), 'Ask about financial records'),
    ],
  ])}`,
  );

  expand(page);

  for (const p of programmes) {
    page(
      '/news/' + p.film + '/',
      p.story,
      p.excerpt,
      `<article class="wrap block article">
    <div>${kicker(p.title)}<h1>${p.story}</h1>${p.paragraphs.map((s) => `<p>${s}</p>`).join('')}
    <div id="transcript"><h2>Film transcript</h2><p>${p.transcript}</p></div><div class="actions">${link('/projects/' + p.key + '/', 'Project record')}${link('/news/', 'All stories')}</div></div>
    <figure id="film"><video controls playsinline preload="none" poster="/assets/${p.film}.webp" width="540" height="960" aria-label="${p.story}, silent film" src="/assets/${p.film}.mp4"></video>
    <figcaption>Silent film · 22 seconds</figcaption></figure></article>`,
    );
  }

  page(
    '/gallery/',
    'Gallery',
    'Browse the Foundation’s photographs and film stills of food preparation and packing.',
    `
  ${lead('Foundation archive', '<em>Gallery</em>', 'A closer look at food preparation and packing, through photographs and stills from the Foundation’s films.')}
  <div class="wrap block grid photos">${photographs
    .map(
      ([file, t, d]) => `<a href="/assets/${file}.webp">
    <div><img src="/assets/${file}.webp" width="360" height="440" alt="${d}" loading="lazy"></div><span>${t} ${glyph('up')}</span></a>`,
    )
    .join('')}</div>
  <dialog class="viewer" aria-label="Photograph viewer"><button class="dismiss" aria-label="Close photograph">${glyph('close')}</button>
    <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
    <div class="controls"><button aria-label="Previous photograph">${glyph('back')}</button><span></span><button aria-label="Next photograph">${glyph('arrow')}</button></div>
  </dialog>`,
  );

  page(
    '/get-involved/',
    'Get involved',
    'Ask about volunteering, offer support or share Foundation stories through verified channels.',
    `
  ${lead('Get involved', 'A part for <em>you to play.</em>', 'Tell us what you can offer or help someone else discover the Foundation’s work.')}
  ${list([
    [
      'Volunteer your time',
      'Interested in helping with Friday meals in Potiskum? Send your availability and the tasks you would like to help with. Please confirm arrangements with the Foundation before travelling.',
      btn('/get-involved/volunteer/', 'Ask about volunteering'),
    ],
    [
      'Partner with us',
      'Representing an organisation? Share your proposed contribution, timing and programme interests.',
      btn('/get-involved/partner/', 'Propose a partnership'),
    ],
    [
      'Make a donation',
      payment
        ? 'Review the named recipient and their role before continuing to PayPal.'
        : 'Online donations are on hold while we verify the recipient. Read how to check a request for support.',
      btn('/donate/', payment ? 'Review giving options' : 'About donations'),
    ],
    [
      'Offer support',
      'If you would like to offer supplies or professional skills, contact the Foundation to discuss current needs and confirm arrangements.',
      btn(mail('Offering support to the Foundation'), 'Discuss support', '', 'up'),
    ],
    [
      'Share a story',
      'Pass on a film or follow the Foundation through its official channels. Please share the original links to keep the context with each story.',
      `<div class="channels">${channels}</div>`,
    ],
  ])}`,
  );

  page(
    '/contact/',
    'Contact',
    'Contact Abū Bakr Aid Foundation by email or visit its official X and YouTube profiles.',
    `
  ${lead('Contact us', 'Get in <em>touch.</em>', 'Write to the Foundation about volunteering, our projects, financial records or the use of an image.')}
  ${list([
    [
      'Email us',
      `<a class="address" href="mailto:${email}">${email}</a>`,
      `<div class="actions">${btn(mail('Foundation enquiry'), 'Write an email', '', 'up')}<button class="text-link copy" hidden>Copy address</button><span role="status" class="copy-status"></span></div>`,
    ],
    [
      'Get involved',
      'Prepare an enquiry about volunteering or working together.',
      `<div class="actions">${link('/get-involved/volunteer/', 'Volunteering')}${link('/get-involved/partner/', 'Partnerships')}</div>`,
    ],
    [
      'Official channels',
      'Follow our work and watch films from the Foundation.',
      `<div class="channels">${channels}</div>`,
    ],
    [
      'Protect your privacy',
      'We use Gmail, which may process messages outside Nigeria. We keep routine enquiries for 12 months after closure. Please leave out identity documents, bank details and sensitive information about children. For an image concern, send the page link and a short description.',
      link('/privacy/', 'Privacy and legal information'),
    ],
  ])}`,
  );

  page(
    '/donate/',
    'Donations',
    payment
      ? 'Review the named recipient and their role before giving through PayPal.'
      : 'Read about donation availability and how to verify requests for support.',
    givingPage(payment, profile),
  );
  page(
    '/legal/',
    'Legal notice',
    'Website operator and contact information for Abū Bakr Aid Foundation.',
    lead('Site information', 'Legal <em>notice</em>', brandStatement(profile)) +
      list(legalRows(profile, review)),
  );
  page(
    '/privacy/',
    'Privacy and legal information',
    'How this site handles information, external links, email enquiries and requests about media use.',
    lead(
      'Site information',
      'Privacy and <em>legal information</em>',
      'This notice covers the Foundation website, its media and links to other services.',
    ) +
      list([
        ...privacyRows(profile, payment),
        ['Website operator', brandStatement(profile), link('/legal/', 'Legal notice')],
      ]),
  );

  page(
    '/404.html',
    'Page unavailable',
    'This page could not be found.',
    `<div class="wrap block"><h1>Page not found</h1>${btn('/', 'Return home')}</div>`,
  );

  return pages;
}
