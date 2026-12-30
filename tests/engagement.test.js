import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { engage, distribute, settings, version } from '../src/engagement.js';
import { published, editions } from '../src/publications.js';
import { delivery, template } from '../src/mail.js';
import { handler } from '../api/engagement.js';
import { releaseSettings } from '../src/release.js';

const origin = 'https://foundation.example.org';
const config = { origin, newsletter: true, analytics: true, withdrawal: true, key: 'test-only' };
const project = 'prj_4KXQLQVGYa7OyitSBOJYL1bc5rl0';
const email = 'reader+test@example.org';
const subscription = { action: 'subscribe', email, consent: true };
const item = {
  kind: 'newsletter',
  topic: 'water',
  slug: 'test-letter',
  title: 'Test only',
  date: '2020-01-03',
  summary: 'Test summary',
  body: ['<tag>'],
  approved: true,
  source: 'Test source',
};
const db = new PGlite();
const query = async (sql, params) => (await db.query(sql, params)).rows;
const inbox = [];
let failing = false;
const send = async (address, letter, key) => {
  assert.equal(address, email);
  assert.ok(key);
  if (failing) throw new Error('test failure');
  inbox.push(letter);
};
const call = async (data, override = {}, flags = config) =>
  (
    await engage(
      { method: 'POST', origin, type: 'application/json', data, ...override },
      flags,
      query,
      send,
    )
  )[0];
const token = (kind = 'confirm') =>
  inbox
    .at(-1)
    .text.split('#' + kind + '=')[1]
    .split('\n')[0];
const rows = () => query('SELECT * FROM letter_subscriber');
test.before(async () => {
  await db.exec(readFileSync('src/schema.sql', 'utf8'));
});
test.beforeEach(async () => {
  await db.exec('TRUNCATE letter_subscriber,letter_dispatch,engagement_daily');
  inbox.length = 0;
  failing = false;
});
test.after(async () => await db.close());

test('Preview is unindexed and cannot enable payments, email or analytics with production secrets', async () => {
  const env = {
    VERCEL_ENV: 'preview',
    VERCEL_TARGET_ENV: 'preview',
    VERCEL_PROJECT_ID: project,
    VERCEL_GIT_COMMIT_REF: 'feature/engagement',
    VERCEL_GIT_COMMIT_SHA: '1'.repeat(40),
    NEWSLETTER_MODE: 'open',
    ENGAGEMENT_COUNTS: 'true',
  };
  assert.deepEqual(releaseSettings(env, true), { origin: '', payment: null });
  assert.deepEqual(settings(env), { newsletter: false, analytics: false, withdrawal: false });
  assert.throws(() => settings({ ...env, VERCEL_ENV: 'production', SITE_URL: origin }));
  const api = handler(env, () => assert.fail('preview must not connect'));
  let value;
  const res = {
    setHeader() {},
    end(s) {
      value = JSON.parse(s);
    },
  };
  await api({ method: 'GET', url: '/api/engagement/', headers: {} }, res);
  assert.equal(value.newsletter, false);
  await api({ method: 'POST', url: '/', headers: { 'content-length': '3000' } }, res);
  assert.equal(res.statusCode, 413);
});

test('Reject cross-origin, bot, malformed and unconsented requests before delivery', async () => {
  assert.equal(await call(subscription, { origin: 'https://elsewhere.test' }), 403);
  assert.equal(await call(subscription, { type: 'text/plain' }), 400);
  assert.equal(await call({ ...subscription, website: 'trap' }), 202);
  assert.equal(await call({ ...subscription, email: 'x@a.co\r\nBcc: other@a.co' }), 400);
  assert.equal(await call({ ...subscription, consent: 'true' }), 400);
  assert.equal(await call({ action: 'manage', email }), 202);
  assert.equal(inbox.length, 0);
  assert.equal((await rows()).length, 0);
});
test('Double opt-in, concurrent requests, private recovery, withdrawal and fresh consent', async () => {
  await Promise.all([call(subscription), call({ ...subscription, email: email.toUpperCase() })]);
  assert.equal(inbox.length, 1);
  const first = token();
  const confirm = { action: 'confirm', token: first };
  const [pending] = await rows();
  assert.equal(pending.confirmed, null);
  assert.notEqual(pending.confirmation, first);
  assert.equal(await distribute(item, config, query, send), 0);
  assert.equal(await call(confirm, { method: 'GET' }), 200);
  assert.equal((await rows())[0].confirmed, null);
  assert.deepEqual((await Promise.all([call(confirm), call(confirm)])).sort(), [200, 410]);
  const [active] = await rows();
  assert.equal(active.version, version);
  assert.ok(active.confirmed);
  assert.equal(active.confirmation, null);
  assert.equal(await call({ action: 'manage', email }), 202);
  const leave = { action: 'unsubscribe', token: token('unsubscribe') };
  assert.equal(await call(leave, {}, { ...config, newsletter: false }), 200);
  assert.equal((await rows()).length, 0);
  assert.equal(await call(subscription), 202);
  assert.equal(await call(confirm), 410);
  assert.equal(await call({ action: 'confirm', token: token() }), 200);
  assert.equal(await call(leave), 410);
});
test('Approved editions send once with private unsubscribe, escaped HTML and RFC 8058', async () => {
  await call(subscription);
  await call({ action: 'confirm', token: token() });
  assert.equal(await distribute(item, config, query, send), 1);
  assert.equal(await distribute(item, config, query, send), 0);
  const last = inbox.at(-1);
  assert.ok(last.html.includes('&lt;tag&gt;') && !last.html.includes('<tag>'));
  const leave = token('unsubscribe');
  assert.ok(last.headers['List-Unsubscribe'].endsWith(leave + '>'));
  const post = { leave, type: 'application/x-www-form-urlencoded', origin: undefined };
  const body = { 'List-Unsubscribe': 'One-Click' };
  assert.equal(await call(body, { ...post, method: 'GET' }), 200);
  assert.equal((await rows()).length, 1);
  assert.equal(await call(body, post), 200);
  assert.equal((await rows()).length, 0);
  assert.equal((await query('SELECT * FROM letter_dispatch')).length, 0);
});
test('Expired links fail, cleanup respects retention and daily cap limits delivery', async () => {
  await call(subscription);
  await query("UPDATE letter_subscriber SET requested=now()-interval '25 hours'");
  assert.equal(await call({ action: 'confirm', token: token() }), 410);
  await query('UPDATE engagement_daily SET total=50');
  assert.equal(await call(subscription), 429);
  await query("INSERT INTO engagement_daily(day,event) VALUES(current_date-91,'project')");
  await query('SELECT engagement_cleanup()');
  assert.equal((await rows()).length, 0);
  assert.equal((await query('SELECT * FROM engagement_daily')).length, 1);
});
test('Delivery failure is recorded without exposing membership or confirming consent', async () => {
  failing = true;
  assert.equal(await call(subscription), 202);
  assert.equal((await rows())[0].confirmed, null);
  assert.equal((await query("SELECT total FROM engagement_daily WHERE event='error'"))[0].total, 1);
});
test('Opt-in counters reject additional data and respect browser privacy signals', async () => {
  const data = { action: 'count', event: 'article' };
  assert.equal(await call({ ...data, email }), 400);
  assert.equal(await call({ ...data, event: 'unapproved' }), 400);
  await call(data, { privateMode: true });
  await call(data, {}, { ...config, analytics: false });
  assert.equal((await query('SELECT * FROM engagement_daily')).length, 0);
  await call(data);
  await call(data);
  assert.equal((await query('SELECT total FROM engagement_daily'))[0].total, 2);
});
test('No public drafts, duplicate paths, future dates or unsupported topics', () => {
  assert.deepEqual(published([item]), [item]);
  for (const change of [
    { approved: false },
    { date: '2099-12-01' },
    { slug: 'well' },
    { topic: 'test' },
    { source: '' },
    { slug: '../x' },
  ])
    assert.throws(() => published([{ ...item, ...change }]));
  assert.throws(() => published([item, item]));
  assert.ok(!editions.some((i) => i.slug === item.slug));
});
test('Delivery transport uses a fixed endpoint, no redirects and an idempotency key', async () => {
  const send = delivery(
    {
      NEWSLETTER_FROM: 'news@example.org',
      NEWSLETTER_POSTAL: 'Test postal address',
      RESEND_API_KEY: 'test',
    },
    async (url, args) => {
      assert.equal(url, 'https://api.resend.com/emails');
      assert.equal(args.redirect, 'error');
      assert.equal(args.headers['Idempotency-Key'], 'test-id');
      assert.deepEqual(JSON.parse(args.body).to, [email]);
      return { ok: true };
    },
  );
  await send(
    email,
    template({ origin, action: 'confirm', token: 'fake', postal: 'Test postal address' }),
    'test-id',
  );
});

test('Humanitarian briefings preserve reviewed citations and reject unsafe links', () => {
  const links = [{ label: 'Public briefing', url: 'https://www.fao.org/' }];
  const entry = { ...item, sections: [{ heading: 'Context', paragraphs: ['Test paragraph'], links }] };
  const { html, text } = template({
    action: 'issue',
    origin,
    token: 'example',
    item: published([entry])[0],
  });
  assert.ok(
    html.includes('href="https://www.fao.org/"') &&
      text.includes('Public briefing') &&
      text.includes('https://www.fao.org/'),
  );
  links[0].url = 'https://www.fao.org.other.example/';
  assert.throws(() => published([entry]));
});

test('A campaign needs a public mail footer and uses an inline cover with accessible alternatives', async () => {
  const entry = { ...item, cover: { alt: 'Woven lids', caption: 'Test photo' } };
  const letter = template({
    origin,
    action: 'issue',
    token: 'fake',
    item: entry,
    image: Buffer.from('test'),
    postal: 'Test address',
  });
  assert.equal(letter.subject, 'The Friday Letter | ' + item.title);
  assert.equal(letter.attachments[0].content_id, 'cover');
  assert.ok(letter.html.includes('cid:cover') && letter.text.includes('Woven lids'));
  assert.ok(letter.text.includes('Test address') && letter.html.includes('Test address'));
  await assert.rejects(
    delivery({}, () => assert.fail('Unapproved send'))(email, letter, 'fixture'),
    /mailing address/,
  );
});
