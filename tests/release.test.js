import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { makePages } from '../src/pages.js';
import { publication } from '../src/publication.js';
import { missingDetails, productionOrigin, paymentTarget, releaseSettings } from '../src/release.js';
import { layout } from '../src/layout.js';
import { email } from '../src/content.js';

const sha = 'a'.repeat(40);
const env = {
  VERCEL_ENV: 'production',
  VERCEL_GIT_COMMIT_SHA: sha,
  LEGAL_REVIEW_SHA: sha,
  LAUNCH_APPROVED_SHA: sha,
  SITE_URL: 'https://fixture.example.org.test',
};
const fixture = {
  ...publication,
  ...Object.fromEntries(missingDetails(publication).map((k) => [k, 'Test only'])),
  paypal: null,
};
const button = {
  buttonId: 'TEST000000000',
  recipientType: 'foundation',
  accountCountry: 'Nigeria',
  displayName: 'Sample <Name>',
  capacity: 'Test foundation & operator',
  verified: true,
  paypalCleared: true,
};
const collector = {
  method: 'email',
  recipientType: 'collector',
  accountCountry: 'Germany',
  capacity: 'Test collector',
  transfer: 'Test transfer & reporting details.',
  verified: true,
  paypalCleared: true,
};
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));

test('The public brand identifies the Nigerian operator separately from any payment recipient', () => {
  const pages = makePages();
  for (const route of ['/about/', '/legal/', '/privacy/', '/donate/']) {
    const { body } = pages.find((item) => item.route === route);
    assert.match(
      body,
      /Abū Bakr Aid Foundation is the public name of Abu Bakr Legacy Foundation, registered in Nigeria\./,
    );
    assert.doesNotMatch(body, /CAC\/COM\//);
  }
  const legal = pages.find((item) => item.route === '/legal/').body;
  assert.match(legal, /Website operator<\/h2><div><p>Abu Bakr Legacy Foundation<\/p>/);
  assert.match(legal, /Legal form<\/h2><div><p>Incorporated Trustee<\/p>/);
  const giving = pages.find((item) => item.route === '/donate/').body;
  assert.doesNotMatch(giving, /<dt>PayPal recipient<\/dt>/);
});

test('The registration matches the certificate and the status report without exposing private records', () => {
  const legal = makePages().find((item) => item.route === '/legal/').body;
  assert.ok(
    legal.includes('Corporate Affairs Commission (CAC)\nIT number 9671941\nRegistered on 10 July 2026'),
  );
  assert.doesNotMatch(legal, /Tax identification|Provisional address|CAC\/COM\//i);
  for (const key of ['registration', 'registrationDate']) {
    assert.throws(() => releaseSettings(env, true, { ...fixture, [key]: '' }), new RegExp(key));
  }
  const impact = makePages().find((item) => item.route === '/impact/').body;
  assert.match(impact, /Our constitution requires/);
  assert.match(impact, /href="\/legal\/"/);
});

test('Vercel uses a guarded static build with no Git auto-deployments', () => {
  assert.equal(config.git.deploymentEnabled, false);
  assert.equal(config.outputDirectory, 'dist');
  assert.equal(config.buildCommand, 'npm run build:vercel');
  const check = spawnSync(process.execPath, ['src/build.js', '--vercel'], { encoding: 'utf8', env: {} });
  assert.notEqual(check.status, 0);
  assert.match(check.stderr, /Release blocked/);
  assert.match(check.stderr, /final launch approval/);
});

test('Only the project review branch builds an unindexed preview with payments off', () => {
  const preview = {
    VERCEL_ENV: 'preview',
    VERCEL_TARGET_ENV: 'preview',
    VERCEL_PROJECT_ID: 'prj_4KXQLQVGYa7OyitSBOJYL1bc5rl0',
    VERCEL_GIT_COMMIT_REF: 'launch/vercel-readiness',
    VERCEL_GIT_COMMIT_SHA: sha,
    SITE_URL: 'https://example.org',
  };
  const result = releaseSettings(
    {
      ...preview,
      LOCAL_OPERATOR_REVIEW: '1',
      REVIEW_CHAIRMAN: 'Example Chair',
      PAYPAL_RECIPIENT_NAME: 'Test Name',
      PAYPAL_RECIPIENT_EMAIL: 'sample@example.org',
    },
    true,
    { ...fixture, paypal: collector },
  );
  assert.deepEqual(result, { origin: '', payment: null });
  assert.match(layout(makePages(result.payment)[0], result.origin), /noindex,nofollow/);
  for (const change of [
    { VERCEL_ENV: 'production' },
    { VERCEL_TARGET_ENV: 'production' },
    { VERCEL_PROJECT_ID: 'another-project' },
    { VERCEL_GIT_COMMIT_REF: 'main' },
    { VERCEL_GIT_COMMIT_SHA: '' },
  ]) {
    assert.throws(() => releaseSettings({ ...preview, ...change }, true, fixture), /Release blocked/);
  }
});

test('Draft operator details appear only on the review legal page and cannot authorize production', () => {
  const draft = {
    REVIEW_REGISTERED_ADDRESS: ' Test location & district ',
    REVIEW_CHAIRMAN: 'Example <Chair>',
  };
  const preview = releaseSettings(
    { ...draft, SITE_URL: 'https://example.org', LOCAL_OPERATOR_REVIEW: '1' },
    false,
  );
  assert.equal(preview.origin, '');
  assert.equal(preview.payment, null);
  const pending = { ...fixture, address: '', representative: '' };
  const pages = makePages(preview.payment, pending, preview.review);
  const legal = pages.find((item) => item.route === '/legal/').body;
  assert.match(legal, /Registered address<\/h2><div><p>Test location &amp; district<\/p>/);
  assert.match(legal, /Chairman and trustee<\/h2><div><p>Example &lt;Chair&gt;<\/p>/);
  assert.doesNotMatch(legal, /Provisional address|Represented by|<Chair>/);
  for (const page of pages.filter((item) => item.route !== '/legal/')) {
    assert.doesNotMatch(layout(page, ''), /Test location|Example &lt;Chair/);
  }
  const confirmed = makePages(null, fixture, preview.review).find(
    (item) => item.route === '/legal/',
  ).body;
  assert.doesNotMatch(confirmed, /Provisional address|Test location|Example &lt;Chair/);
  const ready = {
    ...env,
    ...draft,
    LOCAL_OPERATOR_REVIEW: '1',
    SITE_URL: 'https://abubakraid.vercel.app',
  };
  assert.throws(() => releaseSettings(ready, true, pending), /address, representative/);
  assert.equal(releaseSettings(ready, true, fixture).review, undefined);
  assert.equal(releaseSettings(draft, false, pending).review, undefined);
});

test('Neither approval is transferable across revisions, missing legal data fails closed', () => {
  for (const key of ['LEGAL_REVIEW_SHA', 'LAUNCH_APPROVED_SHA', 'VERCEL_GIT_COMMIT_SHA', 'SITE_URL']) {
    assert.throws(() => releaseSettings({ ...env, [key]: '' }, true, fixture), /Release blocked/);
  }
  for (const key of ['LEGAL_REVIEW_SHA', 'LAUNCH_APPROVED_SHA', 'VERCEL_GIT_COMMIT_SHA'])
    assert.throws(
      () => releaseSettings({ ...env, [key]: 'b'.repeat(40) }, true, fixture),
      /Release blocked/,
    );
  assert.throws(
    () => releaseSettings({ ...env, VERCEL_ENV: 'preview' }, false, fixture),
    /production target/,
  );
  assert.throws(() => releaseSettings(env, true, { ...fixture, legalName: '' }), /legalName/);
  assert.throws(() => releaseSettings(env, true, { ...fixture, privacyTerms: ' ' }), /privacyTerms/);
  assert.throws(() => releaseSettings(env, true, fixture), /domain/);
  assert.throws(
    () => releaseSettings({ ...env, SITE_URL: 'https://example.org' }, true, fixture),
    /domain/,
  );
});

test('Canonical URLs reject invalid origins', () => {
  assert.equal(productionOrigin('https://example.org/'), 'https://example.org');
  for (const s of [
    'http://example.org',
    'https://example.org/path',
    'https://x@example.org',
    'https://example.org?x',
    'https://example.org#hash',
    'https://example.org:8080',
    'https://localhost',
    'https://example.org"',
  ])
    assert.throws(() => productionOrigin(s));
});

test('The project production hostname still requires complete legal and launch approvals', () => {
  const ready = { ...env, SITE_URL: 'https://abubakraid.vercel.app' };
  assert.equal(releaseSettings(ready, true, fixture).origin, ready.SITE_URL);
  assert.throws(() => releaseSettings(ready, true, { ...fixture, representative: '' }), /representative/);
  assert.throws(() => releaseSettings({ ...ready, LEGAL_REVIEW_SHA: '' }, true, fixture), /legal review/);
  assert.throws(
    () => releaseSettings({ ...ready, LAUNCH_APPROVED_SHA: '' }, true, fixture),
    /launch approval/,
  );
  assert.throws(
    () => releaseSettings({ ...ready, SITE_URL: 'https://other.vercel.app' }, true, fixture),
    /domain/,
  );
});

test('An address alone never enables PayPal and review builds never disclose it', () => {
  const address = 'sample+giving@example.org';
  const name = 'Sample <Person>';
  const ready = {
    ...env,
    SITE_URL: 'https://abubakraid.vercel.app',
    PAYPAL_RECIPIENT_EMAIL: address,
    PAYPAL_RECIPIENT_NAME: name,
  };
  const details = { ...fixture, paypal: collector };
  assert.equal(releaseSettings(ready, true, fixture).payment, null);
  assert.equal(
    releaseSettings({ PAYPAL_RECIPIENT_EMAIL: address, PAYPAL_RECIPIENT_NAME: name }, false, details)
      .payment,
    null,
  );
  assert.throws(
    () => paymentTarget({ ...collector, buttonId: button.buttonId }, address, name),
    /PayPal/,
  );
  for (const invalid of [undefined, '', 'x@example.org&currency=USD', 'hello', 'a@b.c/d', 'x@y.test\n']) {
    assert.throws(() => paymentTarget(collector, invalid, name), /PayPal/);
  }
  const { payment } = releaseSettings(ready, true, details);
  const url = new URL(payment.url);
  assert.equal(url.origin + url.pathname, 'https://www.paypal.com/donate/');
  assert.deepEqual([...url.searchParams], [['business', address]]);
  const html = makePages(payment, details).find((p) => p.route === '/donate/').body;
  assert.ok(html.includes(payment.url));
  const disclosure = html.slice(0, html.indexOf(payment.url));
  for (const value of [
    'Sample &lt;Person&gt;',
    'Germany',
    address,
    'Test collector',
    'Test transfer &amp; reporting details.',
    'on behalf of Abu Bakr Legacy Foundation',
  ]) {
    assert.ok(disclosure.includes(value));
  }
});

test('A third-party collection needs a named account holder, authority, PayPal clearance and transfer terms', () => {
  const email = 'sample@example.org';
  for (const value of [undefined, ' ', false]) {
    assert.throws(() => paymentTarget(collector, email, value), /PayPal/);
  }
  for (const extra of [
    { verified: false },
    { paypalCleared: false },
    { paypalCleared: 'true' },
    { transfer: ' ' },
    { accountCountry: '' },
    { recipientType: 'unknown' },
    { displayName: 'Conflicting name' },
  ]) {
    assert.throws(() => paymentTarget({ ...collector, ...extra }, email, 'Test Name'), /PayPal/);
  }
});

test('Checkout cannot be enabled by an email alone, URL, unverified recipient or unreviewed local build', () => {
  assert.equal(paymentTarget(null), null);
  for (const extra of [
    { buttonId: 'info@example.org' },
    { buttonId: 'https://example.org' },
    { buttonId: 'ABC123' },
    { buttonId: [] },
    { capacity: '' },
    { displayName: ' ' },
    { verified: false },
    { verified: 'true' },
    { paypalCleared: false },
    { recipientType: undefined },
  ])
    assert.throws(() => paymentTarget({ ...button, ...extra }), /PayPal/);
  assert.equal(releaseSettings({}, false, { ...fixture, paypal: button }).payment, null);
  for (const item of makePages()) {
    const s = layout(item, '');
    assert.doesNotMatch(s, /paypal\.com|@icloud\.com|hosted_button_id/i);
    assert.ok(s.includes(email));
    assert.ok(s.includes('href="/legal/"'));
    assert.ok(s.includes('href="/privacy/"'));
  }
});

test('Isolated hosted-button fixture names the recipient and role before leaving for PayPal', () => {
  const ready = { ...env, SITE_URL: 'https://fixture.example.edu' };
  const { payment } = releaseSettings(ready, true, { ...fixture, paypal: button });
  const pages = makePages(payment, fixture);
  assert.equal(pages.filter((p) => p.body.includes('paypal.com')).length, 1);
  const html = pages.find((p) => p.route === '/donate/').body;
  assert.ok(html.includes('Sample &lt;Name&gt;'));
  assert.ok(html.includes('Test foundation &amp; operator'));
  assert.doesNotMatch(html, /goes first to|How funds reach/);
  assert.ok(html.indexOf('Sample') < html.indexOf('https://www.paypal.com'));
  assert.match(
    html,
    /rel="noreferrer" href="https:\/\/www\.paypal\.com\/donate\/\?hosted_button_id=TEST000000000"/,
  );
  assert.doesNotMatch(html, /on hold|<form|<input|<script/);
  assert.doesNotMatch(pages.find((p) => p.route === '/legal/').body, /Review copy/);
  assert.match(pages.find((p) => p.route === '/privacy/').body, /PayPal processes/);
});

test('Robots, sitemap and canonical tags agree for every page and the error route', () => {
  const origin = process.env.SITE_URL?.replace(/\/$/, '');
  const robots = readFileSync('dist/robots.txt', 'utf8');
  assert.equal(existsSync('dist/sitemap.xml'), Boolean(origin));
  const map = origin ? readFileSync('dist/sitemap.xml', 'utf8') : '';
  if (origin) assert.ok(robots.includes(origin + '/sitemap.xml'));
  else assert.match(robots, /Disallow: \//);
  const pages = makePages();
  assert.equal((map.match(/<loc>/g) || []).length, origin ? pages.length - 1 : 0);
  for (const p of pages) {
    const output = readFileSync('dist' + p.route + (p.route.endsWith('/') ? 'index.html' : ''), 'utf8');
    const indexable = Boolean(origin && p.route !== '/404.html');
    assert.equal(output.includes('noindex,nofollow'), !indexable);
    assert.equal(output.includes('rel="canonical"'), indexable);
    assert.equal(map.includes('<loc>' + origin + p.route + '</loc>'), indexable);
    if (indexable) {
      assert.ok(output.includes('rel="canonical" href="' + origin + p.route + '"'));
      assert.ok(output.includes('property="og:image" content="' + origin + '/share.jpg"'));
    }
  }
});
