import { email } from './content.js';
import { link, kicker, glyph, mail } from './layout.js';

export const newsletter = `<div class="tint">
<div class="wrap block split dispatch">
<div>${kicker('The Friday Letter')}<h1>From our hands<br><em>to yours.</em></h1>
<p>Our weekly letter brings you a story from the Foundation, a wider view of humanitarian work and a moment to reflect on service.</p>
${link('/news/', 'Browse the archive')}</div>
<div class="post" aria-hidden="true"><div class="envelope"><div class="paper"><img src="/assets/horizontal-primary.svg" alt="" width="732" height="194"><i></i><i></i><i></i></div><div class="fold"></div><img class="stamp" src="/assets/emblem-primary.svg" alt="" width="64" height="64"></div></div>
</div></div>
<div class="wrap block split record">
<section class="sample">${kicker('A sample letter')}<h2>Before the first <em>spoonful</em></h2>
<p>Dear reader,</p><p>When you sit down to eat on Friday, take a moment to picture the hands that made your meal possible.</p>
<p>In Potiskum, a cook stirs a pot of red sauce. Someone else opens a lunch box. The rice goes in and the next pair of hands takes over.</p>
<p>This week, whose hands would you like to thank?</p>
${link('/news/spoonful/#film', 'Step inside the kitchen')}</section>
<div class="sheet" id="subscription">
<h2 tabindex="-1">Newsletter sign-up</h2>
<p data-availability>Online sign-up is currently closed. Read our sample or contact us about the newsletter.</p>
<form method="post" hidden>
<label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
<label hidden>Leave this field empty<input name="website" autocomplete="off" tabindex="-1"></label>
<label class="tick"><input name="consent" type="checkbox" required>I agree to receive The Friday Letter, the Foundation’s weekly newsletter, by email. I can unsubscribe at any time.</label>
<button class="btn">Send confirmation ${glyph('arrow')}</button>
<button type="button" class="text-link" data-switch>Manage or unsubscribe</button>
</form>
<button class="btn" type="button" data-token hidden></button>
<p role="status" tabindex="-1"></p>
${link('/privacy/', 'Privacy and consent')}<br>${link(mail('Newsletter help'), email)}
<noscript><p>Use the address above to request help with your subscription or withdrawal.</p></noscript>
</div></div>`;

export const engagementPrivacy = [
  [
    'Newsletter and consent',
    'When registration is open, we ask for your consent and send a confirmation link. Your subscription begins only after you confirm. We store your address, request time, confirmation time and consent version until you unsubscribe. Unconfirmed links expire after 24 hours. We remove expired requests during daily maintenance. When enabled, our email service uses Resend for delivery and a managed database for subscriptions. These services may process data outside Nigeria. We do not track opens or clicks in emails.',
    link('/newsletter/', 'Manage or withdraw consent'),
  ],
  [
    'Withdrawal and delivery',
    'Use the unsubscribe link in any edition or request a new link. We delete your subscription and its delivery history on withdrawal. Copies already delivered and provider records may remain subject to the provider’s retention rules. Contact us if you need help.',
  ],
  [
    'Optional activity counts',
    'If enabled, you can choose to share anonymous daily counts of article views, project views and completed drafts. We count events, never the contents of a draft, your contact details, search terms or a visitor identifier. Your choice applies to this tab until it closes. You can stop sharing here at any time. Counts older than 90 days are removed during daily maintenance.',
    `<div id="metrics" hidden><label class="tick"><input type="checkbox">Allow activity counts in this tab</label><p role="status"></p></div>`,
  ],
];
