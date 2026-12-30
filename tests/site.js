import { published } from '../src/publications.js';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { makePages } from '../src/pages.js';
const pages = makePages();
import { server } from '../src/serve.js';
import { programmes, social, email } from '../src/content.js';
import { layout } from '../src/layout.js';
import { paymentTarget } from '../src/release.js';

const executablePath =
  process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const browser = await chromium.launch({ executablePath });
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseURL = 'http://127.0.0.1:' + server.address().port;
const failures = new Set();
const targets = new Set();
const fragments = new Set();
let scans = 0;
const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
await context.addInitScript({ path: axePath });
await context.addInitScript(() => {
  window.violations = [];
  document.addEventListener('securitypolicyviolation', (e) =>
    window.violations.push(e.violatedDirective),
  );
});
const page = await context.newPage();
page.setDefaultTimeout(5000);
page.on('pageerror', (err) => failures.add(err.stack));
page.on('response', (r) => {
  if (r.status() >= 400 && !r.url().endsWith('/404.html')) failures.add(r.status() + ' ' + r.url());
});
page.on('request', (r) => {
  if (!r.url().startsWith(baseURL + '/')) failures.add('Unexpected external request ' + r.url());
});
async function scan(label) {
  assert.deepEqual(await page.evaluate(() => window.violations), [], 'CSP violations on ' + label);
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
        },
      })
    ).violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target.join(' ')).join(', '),
      v.nodes[0].failureSummary,
    ]),
  );
  scans++;
  for (const [id, nodes, why] of violations) {
    failures.add([label, id, nodes, why].join(' | '));
    console.log('axe', label, id, nodes);
  }
}
try {
  const titles = new Set();
  for (const item of pages) {
    const { route } = item;
    await page.setViewportSize({ width: 1440, height: 940 });
    const response = await page.goto(route);
    assert.equal(response.status(), route === '/404.html' ? 404 : 200);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('h1').count(), 1);
    assert.ok(!titles.has(await page.title()));
    titles.add(await page.title());
    assert.equal(await page.locator('[name=description]').getAttribute('content'), item.description);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(schema.name, 'Abū Bakr Aid Foundation');
    assert.equal(schema.alternateName, 'Abu Bakr Aid Foundation');
    assert.equal(schema.legalName, 'Abu Bakr Legacy Foundation');
    assert.equal(schema.identifier.value, '9671941');
    assert.equal(schema.identifier.propertyID, 'Corporate Affairs Commission (Nigeria) IT number');
    assert.match(
      await page.locator('footer .legal').textContent(),
      /Abu Bakr Legacy Foundation · CAC IT 9671941/,
    );
    assert.deepEqual(
      schema.sameAs,
      social.map(([, url]) => url),
    );
    const production = layout(item, 'https://example.org');
    assert.equal(production.includes('rel="canonical"'), route !== '/404.html');
    for (const url of await page.locator('a').evaluateAll((as) => as.map((a) => a.href))) {
      if (url.startsWith(baseURL + '/')) targets.add(url.slice(baseURL.length));
      else
        assert.ok(
          url.startsWith('mailto:' + email) ||
            schema.sameAs.includes(url) ||
            published().some(
              (item) =>
                route === '/news/' + item.slug + '/' &&
                item.sections?.some((section) => section.links?.some((source) => source.url === url)),
            ) ||
            (route === '/privacy/' &&
              [
                'https://ndpc.gov.ng/contact/',
                'https://vercel.com/legal/privacy-notice',
                'https://policies.google.com/privacy?hl=en',
              ].includes(url)),
          url,
        );
    }
    for (const id of await page.locator('[id]').evaluateAll((els) => els.map((el) => el.id)))
      fragments.add(route + '#' + id);
    await page.evaluate(async () =>
      Promise.all(
        Array.from(document.images)
          .filter((i) => i.src)
          .map((i) => {
            i.loading = 'eager';
            return i.decode();
          }),
      ),
    );
    for (const width of [1440, 1024, 1001, 820, 721, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 880 });
      const bad = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('horizontal overflow');
        if (document.querySelector('header').offsetHeight > 110) issues.push('wrapped header');
        return issues;
      });
      if (bad.length) failures.add(route + ' ' + width + ' ' + bad.join(' '));
      if (width === 1440 || width === 360) await scan(route + ' ' + width);
    }
  }
  for (const path of targets) {
    if (path.includes('#')) assert.ok(fragments.has(path), 'Missing ' + path);
    const res = await fetch(baseURL + path, { method: 'HEAD' });
    assert.equal(res.status, path === '/404.html#main' ? 404 : 200, path);
  }
  console.log(pages.length + ' routes at 8 widths and ' + targets.size + ' unique local links checked');
  for (const path of [
    '/',
    '/donate/',
    '/privacy/',
    '/legal/',
    '/assets/hope-880.webp',
    '/unavailable/',
  ]) {
    const response = await fetch(baseURL + path, { method: 'HEAD' });
    assert.equal(response.status, path === '/unavailable/' ? 404 : 200);
    const headers = response.headers;
    assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(headers.get('X-Frame-Options'), 'DENY');
    assert.equal(headers.get('Referrer-Policy'), 'no-referrer');
    assert.match(headers.get('Permissions-Policy'), /camera=\(\)/);
    assert.match(headers.get('Strict-Transport-Security'), /max-age=31536000/);
    const csp = headers.get('content-security-policy');
    for (const rule of [
      "default-src 'none'",
      "frame-ancestors 'none'",
      "script-src 'self'",
      "form-action 'none'",
    ])
      assert.ok(csp.includes(rule));
    assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
    assert.equal(headers.has('set-cookie'), false);
  }
  const media = await fetch(baseURL + '/assets/spoonful.mp4', { headers: { Range: 'bytes=0-63' } });
  assert.equal(media.status, 206);
  assert.equal((await media.arrayBuffer()).byteLength, 64);
  await page.goto('/get-involved/');
  await page.locator('main [href="/donate/"]').click();
  await page.getByText('Online giving is on hold').waitFor();
  assert.equal(await page.locator('form,iframe,[href*="paypal.com"]').count(), 0);
  assert.equal(
    await page.locator('main .btn').getAttribute('href'),
    'mailto:' + email + '?subject=' + encodeURIComponent('Giving to Abū Bakr Aid Foundation'),
  );
  await page.locator('footer [href="/legal/"]').click();
  assert.equal(await page.locator('.address').textContent(), email);
  assert.equal((await context.cookies()).length, 0);
  // Only this test tab sees the simulated collector. No checkout request is sent.
  const payment = paymentTarget(
    {
      method: 'email',
      recipientType: 'collector',
      accountCountry: 'Germany',
      capacity: 'Test collector',
      transfer: 'Example transfer and fee information for layout testing.',
      verified: true,
      paypalCleared: true,
    },
    'test.with.a.long.address@example.org',
    'Example Account Holder',
  );
  const donation = makePages(payment).find((item) => item.route === '/donate/');
  await page.route(
    baseURL + '/donate/',
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: layout(donation, '') });
    },
    { times: 1 },
  );
  await page.goto('/donate/');
  await page.evaluate(() => document.fonts.ready);
  const checkout = page.getByRole('link', { name: 'Continue to PayPal' });
  assert.equal(await checkout.getAttribute('href'), payment.url);
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const terms = await page.getByText(payment.transfer).boundingBox();
    assert.ok(terms.y + terms.height <= (await checkout.boundingBox()).y);
    await scan('simulated collector ' + width);
  }
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/');
  await page.locator('.toggle').click();
  await page.locator('summary').first().click();
  await scan('open nav');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('details[open]').count(), 0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('nav').isVisible(), false);
  await page.locator('.toggle').click();
  await page.locator('summary').last().click();
  await page.locator('nav [href="/projects/"]').click();
  for (const p of programmes) {
    await page.locator(`[data-film="${p.film}"]`).click();
    const v = page.locator('dialog video:visible');
    await page.waitForFunction(
      () => document.querySelector('dialog [data-movie]:not([hidden]) video').currentTime > 0.1,
    );
    assert.ok(await v.evaluate((el) => el.duration > 20 && el.duration < 23));
    await scan(p.film);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => [...document.querySelectorAll('video')].every((v) => v.paused));
    assert.equal(await page.locator('dialog[open]').count(), 0);
  }
  await page.goto('/gallery/');
  await page.locator('.photos a').first().click();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('.controls span').textContent(), '6 / 6');
  await page.locator('.controls button').last().click();
  assert.equal(await page.locator('.controls span').textContent(), '1 / 6');
  await scan('gallery viewer');
  await page.keyboard.press('Escape');
  assert.ok(
    await page
      .locator('.photos a')
      .first()
      .evaluate((a) => document.activeElement === a),
  );
  await page.goto('/contact/');
  await context.grantPermissions(['clipboard-write'], { origin: baseURL });
  await page.locator('.copy').click();
  await page.getByText('Address copied.').waitFor();
  console.log(scans + ' axe scans, keyboard navigation, dialogs, playback and contact checked');
  for (const width of [390, 1440]) {
    const fresh = await browser.newPage({ viewport: { width, height: 860 } });
    await fresh.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0 };
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          if (!e.hadRecentInput) window.metrics.cls += e.value;
        }),
      ).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          window.metrics.lcp = e.startTime;
        }),
      ).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    if (width === 390) {
      // A late enhancement script must not collapse an initially visible menu.
      await fresh.route('**/site.js', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        await route.continue();
      });
    }
    await fresh.goto(baseURL);
    await fresh.waitForLoadState('networkidle');
    const metrics = await fresh.evaluate(() => {
      const all = [
        ...performance.getEntriesByType('resource'),
        ...performance.getEntriesByType('navigation'),
      ];
      return {
        ...window.metrics,
        bytes: all.reduce((a, b) => a + b.transferSize, 0),
        movies: all.filter((r) => r.name.endsWith('mp4')).length,
      };
    });
    console.log(width + 'px cold localhost', metrics);
    assert.equal(metrics.movies, 0);
    assert.ok(metrics.bytes < 660000 && metrics.cls < 0.1);
    await fresh.close();
  }
  const nojs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 760 } });
  await nojs.goto(baseURL);
  await nojs.locator('summary').first().click();
  await nojs.locator('nav [href="/about/"]').click();
  assert.equal(nojs.url(), baseURL + '/about/');
  if (!process.env.SITE_URL) assert.match(readFileSync('dist/robots.txt', 'utf8'), /Disallow: \//);
  for (const f of failures) console.error(f);
  assert.equal(failures.size, 0);
} finally {
  await browser.close();
  server.close();
}
