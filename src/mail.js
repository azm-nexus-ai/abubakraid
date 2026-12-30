import { publication } from './publication.js';
import { name, email } from './content.js';
import { publicationBody, escapeHtml as esc } from './publications.js';

export function template({ origin, action, token, item, image, postal }) {
  const confirm = action === 'confirm',
    issue = action === 'issue';
  const leave = origin + '/newsletter/#unsubscribe=' + token;
  const href = issue
    ? origin + '/news/' + item.slug + '/'
    : confirm
      ? origin + '/newsletter/#confirm=' + token
      : leave;
  const title = issue ? item.title : confirm ? 'One last step' : 'Your newsletter preferences';
  const subject = issue
    ? 'The Friday Letter | ' + item.title
    : confirm
      ? 'Confirm your newsletter subscription'
      : 'Manage your newsletter subscription';
  const label = issue ? 'Read online' : confirm ? 'Review and confirm' : 'Manage subscription';
  const copy = issue
    ? [
        ...item.body,
        ...(item.sections || []).flatMap((s) => [
          s.heading,
          ...s.paragraphs,
          ...(s.links || []).map((l) => l.label + ' — ' + l.url),
        ]),
        'Source · ' + item.source,
      ]
    : confirm
      ? [
          'Thank you for asking to receive The Friday Letter. Please follow the link and confirm your choice within 24 hours.',
          'If you didn’t request this, simply ignore this message. You can unsubscribe from any edition.',
        ]
      : [
          'Someone requested a link to manage your subscription to The Friday Letter. Use this private link to stop future editions.',
          'If you want to keep receiving the letter, no action is needed.',
        ];
  const footer = issue
    ? 'You confirmed that you would like The Friday Letter.'
    : 'Please keep your link private.';
  const text = [
    name,
    'The Friday Letter',
    title,
    issue && item.cover ? item.cover.alt : '',
    ...copy,
    label,
    href,
    footer,
    issue ? 'Unsubscribe\n' + leave : '',
    publication.legalName,
    postal,
    email,
    origin + '/privacy/',
  ]
    .filter(Boolean)
    .join('\n\n');
  const html = `<!doctype html><html lang="en-GB"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
 <body style="background:#fcf9f0;margin:0;padding:24px 12px;color:#122e24;font:17px/1.65 Arial,sans-serif">
 ${issue && item.summary ? `<div style="display:none;max-height:0;overflow:hidden">${esc(item.summary)}</div>` : ''}
 <div style="max-width:620px;margin:auto;background:#ffffff;border-top:5px solid #bf9142">
 <div style="background:#0c3528;padding:26px;color:#fcf9f0;font:24px Georgia,serif">${name}</div>
 <div style="padding:22px"><p style="font:700 12px Arial,sans-serif;letter-spacing:2px;color:#825a1a">${issue ? esc(item.date) + ' · THE FRIDAY LETTER' : 'THE FRIDAY LETTER'}</p>
 <h1 style="color:#194932;font:36px/1.1 Georgia,serif">${esc(title)}</h1>${issue ? publicationBody(item, true) : copy.map((p) => `<p>${esc(p)}</p>`).join('')}
 <a href="${esc(href)}" style="display:inline-block;background:#194932;padding:12px 20px;border-radius:28px;color:white;font-weight:bold">${label}</a>
 <div style="border-top:1px solid #d8dac9;margin-top:30px;font-size:14px;color:#40564c"><p>${footer}</p>${issue ? `<a style="color:#194932" href="${esc(leave)}">Unsubscribe</a> · ` : ''}<a style="color:#194932" href="${origin}/privacy/">Privacy</a><p>${esc(publication.legalName)}${postal ? '<br>' + esc(postal) : ''}</p><p style="overflow-wrap:anywhere">${email}</p></div></div></div></body></html>`;
  return {
    subject,
    html,
    text,
    ...(issue &&
      item.cover &&
      image && {
        attachments: [
          { filename: item.slug + '.jpg', content: image.toString('base64'), content_id: 'cover' },
        ],
      }),
    ...(issue && {
      headers: {
        'List-Unsubscribe': `<${origin}/api/engagement/?leave=${token}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  };
}

export function delivery(env, transport = fetch) {
  return async (to, letter, key) => {
    if (!env.NEWSLETTER_POSTAL?.trim() || !letter.text.includes(env.NEWSLETTER_POSTAL))
      throw new Error('Public mailing address required');
    const response = await transport('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify({
        from: name + ' <' + env.NEWSLETTER_FROM + '>',
        reply_to: email,
        to: [to],
        ...letter,
      }),
    });
    if (!response.ok) throw new Error('Email transport failed');
  };
}
