import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { template } from './mail.js';
import { productionOrigin } from './release.js';

export const version = 'weekly-v1';
const digest = (token) => createHash('sha256').update(token).digest('hex');
const leaveToken = (id, key) =>
  createHmac('sha256', key)
    .update('withdraw/' + id)
    .digest('base64url');
const validEmail = (s) =>
  typeof s === 'string' &&
  s.length <= 254 &&
  s.split('@')[0].length <= 64 &&
  /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(s);
const validToken = (s) => typeof s === 'string' && /^[\w-]{43}$/.test(s);
export function settings(env) {
  const closed = { newsletter: false, analytics: false, withdrawal: false };
  if (env.VERCEL_ENV !== 'production' || env.VERCEL_PROJECT_ID !== 'prj_4KXQLQVGYa7OyitSBOJYL1bc5rl0')
    return closed;
  const analytics = env.ENGAGEMENT_COUNTS === 'true';
  const newsletter = env.NEWSLETTER_MODE === 'open';
  const withdrawal = newsletter || env.NEWSLETTER_MODE === 'withdrawal';
  if (!analytics && !withdrawal) return closed;
  const origin = productionOrigin(env.SITE_URL);
  if (
    !env.ENGAGEMENT_DATABASE_URL?.startsWith('postgres') ||
    (withdrawal &&
      (!validEmail(env.NEWSLETTER_FROM) ||
        !env.NEWSLETTER_POSTAL?.trim() ||
        !env.RESEND_API_KEY ||
        (env.NEWSLETTER_SECRET?.length || 0) < 32))
  )
    throw new Error('Missing engagement configuration');
  return {
    origin,
    analytics,
    newsletter,
    withdrawal,
    postal: env.NEWSLETTER_POSTAL,
    key: env.NEWSLETTER_SECRET,
  };
}
const tally = async (query, event) =>
  query(
    `INSERT INTO engagement_daily(event) VALUES ($1)
 ON CONFLICT(day,event) DO UPDATE SET total=engagement_daily.total+1
 WHERE engagement_daily.total < CASE WHEN excluded.event='request' THEN 50 ELSE 1000000 END RETURNING total`,
    [event],
  );

// The daily mail budget and per-address cooldown are enforced inside Postgres.
async function requestLink({ email, action }, config, query, send) {
  if (!(await tally(query, 'request')).length) return 429;
  const id = randomUUID(),
    token = randomBytes(32).toString('base64url');
  const [row] =
    action === 'manage'
      ? await query(
          `UPDATE letter_subscriber SET last_request=now() WHERE email=$1 AND confirmed IS NOT NULL AND last_request <= now()-interval '10 minutes' RETURNING id,confirmed`,
          [email],
        )
      : await query(
          `INSERT INTO letter_subscriber AS s(id,email,version,confirmation,withdrawal)
 VALUES ($1,$2,$3,$4,$5) ON CONFLICT(email) DO UPDATE SET
 last_request=now(),
 confirmation=CASE WHEN s.confirmed IS NULL THEN excluded.confirmation ELSE NULL END,
 requested=CASE WHEN s.confirmed IS NULL THEN now() ELSE s.requested END,
 version=CASE WHEN s.confirmed IS NULL THEN excluded.version ELSE s.version END
 WHERE s.last_request <= now()-interval '10 minutes' RETURNING id,confirmed`,
          [id, email, version, digest(token), digest(leaveToken(id, config.key))],
        );
  if (!row) return 202;
  try {
    await send(
      email,
      template({
        origin: config.origin,
        postal: config.postal,
        action: row.confirmed ? 'manage' : 'confirm',
        token: row.confirmed ? leaveToken(row.id, config.key) : token,
      }),
      id,
    );
  } catch {
    // Never confirm after a delivery failure, or reveal membership in the response.
    await tally(query, 'error');
  }
  return 202;
}

export async function engage(
  { method, origin, type = '', data, leave, privateMode },
  config,
  query,
  send,
) {
  const { analytics, newsletter, withdrawal } = config;
  if (method === 'GET') return [200, { ok: true, analytics, newsletter, withdrawal }];
  if (method !== 'POST') return [405];
  // RFC 8058 mail clients POST a signed, withdrawal-only capability. GET never mutates.
  if (
    leave &&
    withdrawal &&
    validToken(leave) &&
    type.split(';')[0] === 'application/x-www-form-urlencoded' &&
    data?.['List-Unsubscribe'] === 'One-Click'
  ) {
    await query('DELETE FROM letter_subscriber WHERE confirmed IS NOT NULL AND withdrawal=$1', [
      digest(leave),
    ]);
    return [200];
  }
  if (!config.origin || config.origin !== origin) return [403];
  if (
    type.split(';')[0] !== 'application/json' ||
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  )
    return [400];
  const { action, token, event } = data;
  if (action === 'count' && analytics) {
    if (privateMode) return [204];
    if (!['draft', 'project', 'article'].includes(event) || Object.keys(data).length !== 2) return [400];
    await tally(query, event);
    return [204];
  }
  if (!withdrawal || (!newsletter && !['manage', 'unsubscribe'].includes(action))) return [503];
  if (action === 'confirm' || action === 'unsubscribe') {
    if (!validToken(token)) return [400];
    const rows = await query(
      action === 'confirm'
        ? `UPDATE letter_subscriber SET confirmed=now(), confirmation=NULL,last_request=now()-interval '10 minutes'
 WHERE confirmation=$1 AND version=$2 AND requested>now()-interval '24 hours' AND confirmed IS NULL RETURNING id`
        : 'DELETE FROM letter_subscriber WHERE withdrawal=$1 AND confirmed IS NOT NULL RETURNING id',
      action === 'confirm' ? [digest(token), version] : [digest(token)],
    );
    return [rows.length ? 200 : 410];
  }
  if (
    !['subscribe', 'manage'].includes(action) ||
    !validEmail(data.email) ||
    (action === 'subscribe' && data.consent !== true)
  )
    return [400];
  if (data.website) return [202];
  return [await requestLink({ email: data.email.toLowerCase(), action }, config, query, send)];
}

// Explicit operator job. Reserve before sending so concurrent runs cannot double-send.
// Ambiguous failures stay reserved for reconciliation against the provider receipt.
export async function distribute(item, config, query, send, image) {
  if (
    (item.cover && !image) ||
    !config.newsletter ||
    item.kind !== 'newsletter' ||
    item.approved !== true
  )
    throw new Error('Mailing disabled');
  let sent = 0;
  const candidates = await query(
    `SELECT id FROM letter_subscriber WHERE confirmed IS NOT NULL AND version=$1 ORDER BY confirmed`,
    [version],
  );
  for (const { id } of candidates) {
    const token = leaveToken(id, config.key);
    const [recipient] = await query(
      `WITH claimed AS (
 INSERT INTO letter_dispatch(subscriber,issue)
 SELECT id,$2 FROM letter_subscriber WHERE id=$1 AND confirmed IS NOT NULL AND withdrawal=$3
 ON CONFLICT DO NOTHING RETURNING subscriber)
 SELECT email FROM letter_subscriber JOIN claimed ON id=subscriber`,
      [id, item.slug, digest(token)],
    );
    if (!recipient) continue;
    try {
      await send(
        recipient.email,
        template({ origin: config.origin, postal: config.postal, action: 'issue', token, item, image }),
        item.slug + '-' + id,
      );
      await query('UPDATE letter_dispatch SET sent=now() WHERE subscriber=$1 AND issue=$2', [
        id,
        item.slug,
      ]);
      await tally(query, 'sent');
      sent++;
    } catch {
      await tally(query, 'error');
      throw new Error('Delivery paused. Reconcile unsent reservations.');
    }
  }
  return sent;
}
