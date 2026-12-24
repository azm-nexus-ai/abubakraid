import { publication } from './publication.js';

const required = [
  'legalName',
  'legalForm',
  'jurisdiction',
  'address',
  'representative',
  'controller',
  'privacyTerms',
  'retention',
  'rightsAndTransfers',
];

export function missingDetails(data) {
  return required.filter((key) => typeof data[key] !== 'string' || !data[key].trim());
}

export function productionOrigin(value) {
  const origin = value?.replace(/\/$/, '') || '';
  if (
    !/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(origin) ||
    new URL(origin).origin !== origin ||
    origin.length > 261
  ) {
    throw new Error('SITE_URL must be the canonical HTTPS origin without a path.');
  }
  return origin;
}

export function paymentTarget(config) {
  if (config === null) return null;
  if (
    !config ||
    !/^[A-Z0-9]{13}$/.test(config.buttonId || '') ||
    typeof config.buttonId !== 'string' ||
    config.verified !== true ||
    typeof config.displayName !== 'string' ||
    !config.displayName.trim() ||
    typeof config.capacity !== 'string' ||
    !config.capacity.trim()
  ) {
    throw new Error('PayPal requires a verified hosted button, recipient and collection authority.');
  }
  return {
    displayName: config.displayName,
    capacity: config.capacity,
    url: `https://www.paypal.com/donate/?hosted_button_id=${config.buttonId}`,
  };
}

export function releaseSettings(env, hosted, data = publication) {
  const onVercel = hosted || !!env.VERCEL || !!env.VERCEL_ENV;
  if (onVercel) {
    // All hosted builds stay locked, including previews and non-indexed aliases.
    const sha = env.VERCEL_GIT_COMMIT_SHA;
    const blockers = missingDetails(data);
    if (env.VERCEL_ENV !== 'production') blockers.push('production target');
    if (!/^[a-f0-9]{40}$/.test(sha || '')) blockers.push('Git revision');
    if (!sha || env.LEGAL_REVIEW_SHA !== sha) blockers.push('legal review');
    if (!sha || env.LAUNCH_APPROVED_SHA !== sha) blockers.push('final launch approval');
    if (!env.SITE_URL) blockers.push('canonical origin');
    if (blockers.length) throw new Error('Release blocked. Missing ' + blockers.join(', '));
    const origin = productionOrigin(env.SITE_URL);
    if (
      /\.(?:vercel\.app|test|invalid|example|localhost|local)$/.test(origin) ||
      /\/\/(?:.*\.)?example\.(?:org|net|com)$/.test(origin)
    )
      throw new Error('A confirmed Foundation domain is required.');
    return { origin, payment: paymentTarget(data.paypal) };
  }
  // Local builds never provide a live payment link or grant publication rights.
  return { origin: env.SITE_URL ? productionOrigin(env.SITE_URL) : '', payment: null };
}
