import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { PGlite } from '@electric-sql/pglite';
import { server } from '../src/serve.js';
import { engage } from '../src/engagement.js';
import { email } from '../src/content.js';

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
});
const page = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(5000);
const messages = [],
  failures = [],
  requests = [];
const db = new PGlite();
const sql = async (q, args) => (await db.query(q, args)).rows;
const goto = (path) => page.goto(origin + path);
const click = (label) => page.getByRole('button', { name: label, exact: true }).click();
async function capture(name) {
  if (process.env.REVIEW_DIR)
    await page
      .locator('#subscription')
      .screenshot({ path: process.env.REVIEW_DIR + '/' + name + '.png' });
}
const scan = async () => {
  const issues = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
        },
      })
    ).violations.map((v) => v.id),
  );
  assert.deepEqual(issues, []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
};
try {
  await db.exec(readFileSync('src/schema.sql', 'utf8'));
  await page.addInitScript({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  page.on('pageerror', (err) => failures.push(err.message));
  page.on('request', (req) => {
    if (!req.url().startsWith(origin) || req.url().includes('example.org'))
      failures.push('Unexpected request');
  });
  await page.route('**/api/engagement/', async (route) => {
    const req = route.request();
    const data = req.postDataJSON();
    if (data) requests.push(data);
    const [status, body] = await engage(
      { method: req.method(), type: req.headers()['content-type'], origin: req.headers().origin, data },
      { origin, newsletter: true, analytics: true, withdrawal: true, key: 'test' },
      sql,
      async (to, letter) => messages.push(letter),
    );
    await route.fulfill({ status, json: body || {} });
  });
  await goto('/news/');
  await page.getByLabel('Search the archive').fill('spoonful');
  assert.equal(await page.locator('[data-kind]:visible').count(), 1);
  await page.locator('select').first().selectOption('newsletter');
  assert.match(await page.locator('.library [role=status]').textContent(), /No editions/);
  await click('Reset filters');
  assert.equal(await page.locator('[data-kind]:visible').count(), 3);
  for (const partner of [false, true]) {
    await goto('/projects/water/');
    await page.getByRole('link', { name: partner ? 'Discuss a partnership' : 'Offer your time' }).click();
    await page.locator('[data-enquiry]').waitFor();
    assert.equal(await page.locator('[name=project]').inputValue(), 'water');
    if (partner) await page.locator('[name=name]').fill('Test Reader');
    else {
      assert.deepEqual(await page.locator('form [name]').evaluateAll((els) => els.map((el) => el.name)), [
        'preference',
        'role',
        'project',
        'when',
      ]);
      await page.locator('[name=preference]').selectOption('email');
    }
    if (partner) {
      await page.locator('[name=organisation]').fill('Example organisation');
      await page.locator('[name=sector]').selectOption({ index: 2 });
      await page.locator('[name=role]').fill('Coordinator');
    } else await page.locator('[name=role]').selectOption({ index: 2 });
    await page.locator('[name=when]').fill('Friday');
    if (partner) await page.locator('textarea').fill('A&B + <b>test</b> #1');
    await click('Review draft');
    assert.equal(await page.locator('[data-review]').isVisible(), false);
    await page.getByRole('checkbox').check();
    await click('Review draft');
    const link = new URL(await page.locator('[data-review] a').getAttribute('href'));
    assert.equal(link.pathname, email);
    assert.ok(link.searchParams.get('body').includes('Access to water'));
    assert.ok(
      link.searchParams.get('body').includes(partner ? 'A&B + <b>test</b> #1' : 'Reply by email'),
    );
    assert.equal(await page.locator('.draft b').count(), 0);
    await scan();
    await click('Edit draft');
    assert.equal(await page.locator('[name=when]').inputValue(), 'Friday');
  }
  assert.deepEqual(requests, []);
  await goto('/privacy/');
  await page.getByRole('checkbox').check();
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/engagement/') && r.status() === 204),
    goto('/projects/meals/'),
  ]);
  assert.deepEqual(requests, [{ action: 'count', event: 'project' }]);
  await goto('/privacy/');
  await page.getByRole('checkbox').uncheck();
  await goto('/news/well/');
  assert.equal(requests.length, 1);
  await goto('/newsletter/');
  const address = page.getByLabel('Email address');
  await capture('01-Consent');
  await address.fill('reader@example.org');
  await click('Send confirmation');
  assert.equal(messages.length, 0);
  await page.getByRole('checkbox').check();
  await scan();
  await click('Send confirmation');
  await page.getByText('Check your inbox.', { exact: false }).waitFor();
  await capture('02-Requested');
  const link = messages[0].text.split('\n').find((l) => l.includes('#confirm='));
  await page.goto(link);
  await page.getByText('Confirm my subscription').waitFor();
  assert.equal(page.url(), origin + '/newsletter/');
  assert.equal((await sql('SELECT confirmed FROM letter_subscriber'))[0].confirmed, null);
  await scan();
  await capture('03-Confirmation');
  await click('Confirm my subscription');
  await page.getByText('Your subscription is confirmed.', { exact: false }).waitFor();
  await capture('04-Confirmed');
  await goto('/newsletter/');
  await click('Manage or unsubscribe');
  await address.fill('reader@example.org');
  await capture('05-Management');
  await click('Request a link');
  await page.getByText('Check your inbox.', { exact: false }).waitFor();
  await page.goto(messages[1].text.split('\n').find((l) => l.includes('#unsubscribe=')));
  await capture('06-Withdrawal');
  await click('Unsubscribe');
  await page.getByText('You are unsubscribed.', { exact: false }).waitFor();
  await capture('07-Removed');
  assert.deepEqual(await sql('SELECT id FROM letter_subscriber'), []);
  assert.deepEqual(failures, []);
  assert.deepEqual(await page.context().cookies(), []);
  console.log(
    'Mobile archive, both enquiry drafts, optional counts, double opt-in, recovery and withdrawal passed. Four additional axe scans.',
  );
} finally {
  await db.close();
  await browser.close();
  server.close();
}
