import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { database, closeDatabase } from './database.js';
import { publication } from './publication.js';
import { givingPage } from './disclosures.js';
import { paymentTarget, productionOrigin, releaseSettings } from './release.js';
import { published, publicationBody, escapeHtml } from './publications.js';
import { delivery, template } from './mail.js';
import { distribute, settings } from './engagement.js';

const env = process.env;
const [command, slug] = process.argv.slice(2);

async function monitor(origin, baseline) {
  const paths = ['/', '/projects/', '/news/', '/contact/', '/privacy/', '/legal/', '/donate/'];
  if (!baseline)
    paths.push('/newsletter/', '/get-involved/volunteer/', '/get-involved/partner/', '/api/engagement/');
  for (const path of paths) {
    const start = Date.now();
    const response = await fetch(origin + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    const content = await response.text();
    const api = path === '/api/engagement/';
    if (
      response.status !== 200 ||
      (api
        ? !JSON.parse(content).ok
        : !content.includes('rel="canonical" href="' + origin + path + '"') ||
          !response.headers.get('content-security-policy')?.includes("frame-ancestors 'none'") ||
          (path === '/donate/' &&
            publication.paypal === null &&
            (content.includes('paypal.com/') || !content.includes('Online giving is on hold'))) ||
          (path === '/contact/' && !content.includes('mailto:abubakraidfoundation@gmail.com')))
    )
      throw new Error('Public check failed');
    console.log(response.status, path, Date.now() - start + ' ms');
  }
}

function cover(item) {
  if (!item.cover) return;
  const image = readFileSync('public/assets/' + item.slug + '.jpg');
  if (image.length > 500000 || image.readUInt16BE() !== 0xffd8) throw new Error('Review cover file');
  return image;
}
async function run() {
  if (command === 'health') return monitor(productionOrigin(env.SITE_URL), slug === '--baseline');
  if (command === 'giving') {
    const button = paymentTarget(
      publication.paypal,
      env.PAYPAL_RECIPIENT_EMAIL,
      env.PAYPAL_RECIPIENT_NAME,
    );
    const html = givingPage(button, publication);
    if (button) {
      const u = new URL(button.url);
      if (
        u.origin !== 'https://www.paypal.com' ||
        u.pathname !== '/donate/' ||
        html.indexOf('<dt>Role</dt>') < 0 ||
        html.indexOf('Continue to PayPal') < html.indexOf('<dt>Role</dt>') ||
        !html.includes(escapeHtml(button.displayName))
      )
        throw new Error('Review giving disclosure');
    } else if (!html.includes('Online giving is on hold') || html.includes('paypal.com/'))
      throw new Error('Review disabled state');
    return console.log(
      button
        ? 'Recipient disclosed before provider handoff. Approval still required.'
        : 'Giving stays on hold. No checkout or payment recipient.',
    );
  }
  if (command === 'preview') {
    const item = slug
      ? published().find((i) => i.kind === 'newsletter' && i.slug === slug)
      : {
          title: 'Before the first spoonful',
          date: 'Sample',
          body: [
            'In Potiskum, a cook stirs a pot of red sauce. Someone else opens a lunch box. The rice goes in and the next pair of hands takes over.',
            'This week, whose hands would you like to thank?',
          ],
          source: 'Foundation film · Before the first spoonful',
          slug: 'spoonful',
        };
    if (!item) throw new Error('Unknown issue');
    const image = cover(item);
    mkdirSync('mail-preview', { recursive: true });
    for (const action of ['confirm', 'manage', 'issue']) {
      const mail = template({ origin: 'https://example.invalid', action, token: 'preview', item });
      if (image)
        mail.html = mail.html.replace('cid:cover', 'data:image/jpeg;base64,' + image.toString('base64'));
      for (const type of ['html', 'text'])
        writeFileSync('mail-preview/' + action + (type === 'text' ? '.txt' : '.html'), mail[type]);
    }
    return console.log('Six offline examples saved in mail-preview/. No mail sent.');
  }
  if (command === 'report') {
    const query = database(env);
    console.table(
      await query(
        'SELECT day,event,total FROM engagement_daily WHERE day>=current_date-7 ORDER BY day DESC,event',
      ),
    );
    console.table(await query('SELECT count(*) AS unresolved FROM letter_dispatch WHERE sent IS NULL'));
    return;
  }
  if (command === 'send') {
    const item = published().find((i) => i.kind === 'newsletter' && i.slug === slug);
    if (!item || env.NEWSLETTER_APPROVED_ISSUE !== slug || env.VERCEL_ENV !== 'production')
      throw new Error('No approved issue');
    const { origin } = releaseSettings(env, true);
    const config = settings(env);
    const page = await fetch(origin + '/news/' + slug + '/', {
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    const html = await page.text();
    if (
      !page.ok ||
      !html.includes('rel="canonical" href="' + origin + '/news/' + slug + '/"') ||
      !html.includes(publicationBody(item)) ||
      !html.includes(escapeHtml(item.title))
    )
      throw new Error('Publish the final copy first');
    const image = cover(item);
    if (image) {
      const live = await fetch(origin + '/assets/' + item.slug + '.jpg', {
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
      if (!live.ok || !image.equals(Buffer.from(await live.arrayBuffer())))
        throw new Error('Review live artwork');
    }
    const sent = await distribute(item, config, database(env), delivery(env), image);
    console.log('Accepted by provider', sent);
    return;
  }
  throw new Error('Unknown command');
}

run()
  .catch(() => {
    console.error(
      'Check failed for ' + command + '. Review configuration, approvals and provider status.',
    );
    process.exitCode = 1;
  })
  .finally(closeDatabase);
