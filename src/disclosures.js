import { engagementPrivacy } from './letter.js';
import { email, name } from './content.js';
import { btn, glyph, kicker, link, mail, motif } from './layout.js';
import { missingDetails } from './release.js';

const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const inbox = `<a class="address" href="mailto:${email}">${email}</a>`;

export function brandStatement(profile) {
  return `${escape(name)} is the public name of ${escape(profile.legalName)}, registered in ${escape(profile.jurisdiction)}.`;
}

export function legalRows(profile, review) {
  const rows = [
    ['Website operator', profile.legalName],
    ['Legal form', profile.legalForm],
    ['Location', profile.location],
    [
      'Registration',
      `Corporate Affairs Commission (CAC)\nIT number ${profile.registration}\nRegistered on ${profile.registrationDate}`,
    ],
    ['Further disclosures', profile.additionalDisclosures],
  ]
    .filter(([, value]) => value)
    .map(([title, value]) => [title, escape(value)]);
  if (review || missingDetails(profile).length)
    rows.unshift([
      'Review copy',
      'This draft is for internal review. The legal and privacy notices are awaiting final approval.',
    ]);
  return [...rows, ['Contact', inbox, link('/privacy/', 'Read the privacy notice')]];
}

export function privacyRows(profile, payment) {
  return [
    [
      'Data controller',
      `${escape(profile.controller)}, ${escape(profile.location)}. We are responsible for this website and the Foundation’s inbox. You can reach us at ${inbox}.`,
    ],
    [
      'Browsing and hosting',
      'We serve the site’s fonts, pictures and films directly. This website sets no cookies and uses no advertising trackers. Vercel hosts the site and may process your IP address, approximate location, the requested URL, browser information and request time to deliver pages, diagnose errors and protect the service.',
    ],
    [
      'Messages and external links',
      'An email link opens your email app. If you send a message, the Foundation uses your address and the information you provide to respond through Gmail. Please leave out bank details, identity documents and sensitive details about children. X and YouTube receive your visit only when you follow a link to their sites. Their own privacy notices apply.',
    ],
    ...engagementPrivacy,
    ...(profile.privacyTerms ? [['Purposes and legal bases', escape(profile.privacyTerms)]] : []),
    ...(profile.retention ? [['Retention', escape(profile.retention)]] : []),
    [
      'Your privacy rights',
      'Under the Nigeria Data Protection Act 2023, you can ask whether we hold personal information about you and request a copy. Depending on the circumstances, you can ask us to correct, erase, restrict or transfer your data or object to how we use it. If we rely on consent, you can withdraw it at any time. This website does not profile visitors or make automated decisions about eligibility for aid.',
      link(mail('Personal data request'), 'Make a privacy request'),
    ],
    [
      'International processing',
      escape(profile.rightsAndTransfers),
      link('https://vercel.com/legal/privacy-notice', 'Vercel privacy notice') +
        '<br>' +
        link('https://policies.google.com/privacy?hl=en', 'Google privacy policy'),
    ],
    [
      'Images and permissions',
      'The homepage artwork is an AI-generated illustration. The gallery and films come from the Foundation archive. To raise a concern about an image or ask for its removal, send us the page link. Please ask permission before reproducing the Foundation’s name, marks, images, films or written material.',
    ],
    [
      'Giving safely',
      payment
        ? 'Only the link on our giving page takes you to PayPal. PayPal processes your payment on its own website under its privacy terms. The recipient may receive your name, email and transaction details. We do not collect your card or bank details on this site.'
        : 'Online donations are currently unavailable. This website does not load PayPal or collect payment details. Contact the Foundation directly to check any request for support.',
      link('/donate/', 'Check donation availability'),
    ],
    [
      'Questions and requests',
      'To ask about information you have shared, request a correction or removal, or report a concern about an image, email the Foundation. Include the relevant page link if possible.',
      link(mail('Privacy or image request'), 'Contact the Foundation'),
    ],
    [
      'Privacy complaints',
      'You can raise a concern with us by email. You also have the right to lodge a complaint with the Nigeria Data Protection Commission.',
      link('https://ndpc.gov.ng/contact/', 'Contact the Commission'),
    ],
  ];
}

export function givingPage(payment, profile) {
  const instructions = payment
    ? `
    <h2>Check the recipient</h2>
    ${payment.transfer ? `<p>Your payment goes first to the account holder below, who collects on behalf of ${escape(profile.legalName)}.</p>` : ''}
    <dl><dt>PayPal recipient</dt><dd>${escape(payment.displayName)}</dd>
    <dt>Account country</dt><dd>${escape(payment.accountCountry)}</dd>
    ${payment.email ? `<dt>PayPal address</dt><dd>${escape(payment.email)}</dd>` : ''}
    <dt>Role</dt><dd>${escape(payment.capacity)}</dd></dl>
    ${payment.transfer ? `<h3>How funds reach the Foundation</h3><p>${escape(payment.transfer)}</p>` : ''}
    <p>PayPal will open in this tab. Choose your amount there. Check the recipient, currency, fees and whether the gift repeats before you confirm. Stop if the recipient differs from the name above.</p>
    <a class="btn" rel="noreferrer" href="${payment.url}">Continue to PayPal ${glyph('up')}</a>`
    : `
    <h2>Online giving is on hold</h2>
    <p>We’re verifying the account that will receive donations. There is no active PayPal recipient for this website yet.</p>
    <p>Please wait for a confirmed payment link here. You can email us about ways to help in the meantime.</p>
    ${btn(mail('Giving to ' + name), 'Ask about giving', '', 'up')}`;
  return `<section class="wrap block giving">
    <div>${kicker('Support our work')}<h1>Give with <em>care.</em></h1>
    <p>Thank you for thinking of the children and families we serve.</p>
    <p>${brandStatement(profile)}</p>
    ${link('/impact/', 'Impact and transparency')}</div>
    <div class="recipient">${motif('heart')}${instructions}</div>
    </section>
    <section class="tint"><div class="wrap block giving-notes">
      <h2>Before you give</h2>
      <p>Keep payment details out of email. If you receive a payment request that you did not expect, check with us at ${inbox} before sending money.</p>
      <p>We make no assurance that a gift qualifies for tax relief. Please check the rules that apply to you.</p>
      ${link('/privacy/', 'Privacy and legal information')}
    </div></section>`;
}
