import { publication } from './publication.js';

const required = [
  'legalName',
  'legalForm',
  'jurisdiction',
  'registration',
  'registrationDate',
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

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

export function paymentTarget(config, recipientEmail, recipientName) {
  if (config === null) return null;
  const collector = config?.recipientType === 'collector';
  const name = collector ? recipientName : config?.displayName;
  if (
    !config ||
    config.verified !== true ||
    config.paypalCleared !== true ||
    (!collector && config.recipientType !== 'foundation') ||
    !hasText(name) ||
    !hasText(config.accountCountry) ||
    !hasText(config.capacity) ||
    (collector && (!hasText(config.transfer) || config.displayName !== undefined))
  ) {
    throw new Error('PayPal requires confirmed eligibility, recipient details and collection authority.');
  }
  const target = new URL('https://www.paypal.com/donate/');
  const recipient = {
    displayName: name.trim(),
    accountCountry: config.accountCountry,
    capacity: config.capacity,
    ...(collector && { transfer: config.transfer }),
  };
  if (config.method === 'email') {
    // This address will be public on the donation page and in the PayPal link.
    if (
      config.buttonId !== undefined ||
      typeof recipientEmail !== 'string' ||
      recipientEmail.length > 254 ||
      recipientEmail.split('@')[0].length > 64 ||
      !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
        recipientEmail,
      )
    ) {
      throw new Error('PayPal requires one confirmed payment address.');
    }
    target.searchParams.set('business', recipientEmail);
    recipient.email = recipientEmail;
  } else if (
    config.method === undefined &&
    typeof config.buttonId === 'string' &&
    /^[A-Z0-9]{13}$/.test(config.buttonId)
  ) {
    target.searchParams.set('hosted_button_id', config.buttonId);
  } else {
    throw new Error('Unsupported PayPal recipient configuration.');
  }
  return { ...recipient, url: target.href };
}

export function releaseSettings(env, hosted, data = publication) {
  const onVercel = hosted || !!env.VERCEL || !!env.VERCEL_ENV;
  if (onVercel) {
    const sha = env.VERCEL_GIT_COMMIT_SHA;
    // Vercel Authentication controls access to the review deployment. Never use
    // production metadata or the payment recipient when building this branch.
    if (
      hosted &&
      env.VERCEL_ENV === 'preview' &&
      env.VERCEL_TARGET_ENV === 'preview' &&
      env.VERCEL_PROJECT_ID === 'prj_4KXQLQVGYa7OyitSBOJYL1bc5rl0' &&
      env.VERCEL_GIT_COMMIT_REF === 'launch/vercel-readiness' &&
      /^[a-f0-9]{40}$/.test(sha || '')
    ) {
      return { origin: '', payment: null };
    }
    const blockers = missingDetails(data);
    if (env.VERCEL_ENV !== 'production') blockers.push('production target');
    if (!/^[a-f0-9]{40}$/.test(sha || '')) blockers.push('Git revision');
    if (!sha || env.LEGAL_REVIEW_SHA !== sha) blockers.push('legal review');
    if (!sha || env.LAUNCH_APPROVED_SHA !== sha) blockers.push('final launch approval');
    if (!env.SITE_URL) blockers.push('canonical origin');
    if (blockers.length) throw new Error('Release blocked. Missing ' + blockers.join(', '));
    const origin = productionOrigin(env.SITE_URL);
    if (
      (origin.endsWith('.vercel.app') && origin !== 'https://abubakraid.vercel.app') ||
      /\.(?:test|invalid|example|localhost|local)$/.test(origin) ||
      /\/\/(?:.*\.)?example\.(?:org|net|com)$/.test(origin)
    )
      throw new Error('A confirmed Foundation domain is required.');
    return {
      origin,
      payment: paymentTarget(data.paypal, env.PAYPAL_RECIPIENT_EMAIL, env.PAYPAL_RECIPIENT_NAME),
    };
  }
  // Local builds never provide a live payment link or grant publication rights.
  if (env.LOCAL_OPERATOR_REVIEW === '1') {
    return {
      origin: '',
      payment: null,
      review: {
        registeredAddress: env.REVIEW_REGISTERED_ADDRESS?.trim(),
        chairman: env.REVIEW_CHAIRMAN?.trim(),
      },
    };
  }
  return { origin: env.SITE_URL ? productionOrigin(env.SITE_URL) : '', payment: null };
}
