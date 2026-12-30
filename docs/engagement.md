# Foundation engagement operations

The site stays statically generated. A single optional Node function under `/api/engagement/` supports subscriptions and opt-in event counts. Preview deployments cannot activate either feature. The visitor’s email app handles enquiry delivery. A reviewed draft does not represent a sent message, a partner agreement, a volunteer appointment or a donation.

## Review a change

1. Run `npm ci --ignore-scripts`, `npm audit`, `npm test` and `npm run check:giving`. The test database runs in memory. All mail stays in a test outbox. No provider credentials are needed. To save local subscription screenshots after building, use `REVIEW_DIR=mail-preview/flow node tests/flows.js`.
2. Run `npm run newsletter` for six HTML and text examples under `mail-preview/`. Links use a reserved domain. Use `npm run newsletter -- issue-slug` for a reviewed edition.
3. Review the existing films and their transcripts, the new mobile flows, and keyboard and reduced-motion behaviour. A static preview displays the sample letter with registration closed. No one can subscribe in a preview.
4. Use only a protected preview of `feature/engagement`. Do not assign production domains. Follow the [release controls](../LAUNCH.md) for a separately authorised production change. The new legal copy needs review before publication.

## Digital Presence and Business

Keep drafts and evidence in the Foundation’s restricted Drive. Never commit an unpublished item or personal data. After clearance, insert a plain data object into `editions` in [publications.js](../src/publications.js).

| Field | Requirement |
| --- | --- |
| kind, topic | `news` or `newsletter` and one of `meals`, `water`, `education`, `foundation` |
| slug, date | Unique permanent lower-case slug and approved public date in YYYY-MM-DD. A future date fails the build. |
| title, summary, body | A short title, summary and array of plain paragraphs |
| source, approved | Public source attribution and boolean true after written approval. Keep the actual evidence and review decision in Drive. |
| sections | Optional array of headings with `heading`, `paragraphs` and optional `links` containing `label` and `url`. Review each HTTPS source and add its hostname to the allowlist if necessary. |
| cover | Optional `alt`, `caption`, `width` and `height`. Keep the cleared JPEG under 500 KB at `public/assets/<slug>.jpg`. Email uses an inline attachment. |

Publication displays entries in the archive and on the relevant project. No build emails subscribers. Retain the difference between projected and observed outcomes, dated primary sources and the distinction between outside reporting and Foundation work. Check distribution permissions, including for quotations, logos and images. Confirm the wording, timeframe, counting method, evidence and approval for each measure in [engage.js](../src/engage.js). Never infer reach from photos. Keep leads separate from authorised announcements.

## Enquiry and giving handoff

Route incoming institutional email to the existing private register. Keep the public source, verification date, purpose, assigned owner, approved recipient and wording, authority and next review there. Stop follow-ups after a decline. The site has no outreach sender or reminder queue. Approval to exchange documents, announce a partnership and reproduce logos must be recorded separately.

The volunteer draft asks only for contact preference, role, area and availability. Keep screening and incident records outside this channel. Require a supervisor, training, appropriate clearance and supervision before any assignment. Do not promise a confidential incident pathway until its primary and backup contacts and escalation process have been tested.

The offline reconciliation check uses fictional references and integer minor units. A future integration needs a private financial register with unique provider references and receipts, gross amount, fees, cleared amount, refunds, restrictions, purpose and reporting date. Confirm provider authenticity and reconcile against a bank entry before counting a gift. Compare like currencies and apply restricted funds once, solely to their approved purpose. The check never contacts a payment provider or reads financial data.

## Activate only after approval

No new service or paid plan is required to review the branch. For real subscriptions use an approved private PostgreSQL database and a sending domain under Foundation control. Confirm the processing region, retention, log access, international transfers, contact route and privacy notice before collecting addresses. Keep billing limits and abuse protection in place.

1. Apply [schema.sql](../src/schema.sql) to an isolated database with no public table API. Use a restricted application role with only the required table access. Set the database timezone to UTC. Schedule `SELECT engagement_cleanup()` daily using the existing database scheduler. Verify expiry and maintenance before enabling collection. Pending confirmations expire after 24 hours. Old aggregate rows expire after 90 days. The ordinary Gmail enquiry rule remains 12 months after closure.
2. Verify SPF and DKIM for the approved sender, configure DMARC, disable provider open and click tracking and link rewriting, and verify reply handling. Enable provider suppression for bounces and complaints. Monitor delivery and act on complaints and privacy requests, including unsubscribing recipients manually where needed. Never import enquiry addresses as subscribers.
3. Set `ENGAGEMENT_DATABASE_URL` (TLS with trusted certificates), `RESEND_API_KEY` (send-only), `NEWSLETTER_FROM` (verified address), `NEWSLETTER_POSTAL` (approved public correspondence address, never a private home address) and `NEWSLETTER_SECRET` (at least 32 random bytes, kept stable) as protected production values. Keep secrets out of the repository, client and logs. A secret rotation requires a planned migration of withdrawal hashes. Existing messages carry single-purpose withdrawal links. Keep tokens out of diagnostics and redact query strings in any log exports.
4. `NEWSLETTER_MODE=open` allows requests, confirmation and withdrawal. Use `withdrawal` to pause new subscriptions and issue delivery while preserving unsubscribes. Keep the route available for every active list, even during rollback. `ENGAGEMENT_COUNTS=true` independently permits an opt-in switch under Privacy. Default behaviour is off. Counts describe events, never unique visitors or successful deliveries.
5. Check the first end-to-end subscription with a designated Foundation inbox after authorisation. Validate HTML and plain text, bounce handling, spam placement, reply routing, embedded art, one-click unsubscribe and recovery. No provider or DNS settings are changed by the code. Limit request traffic at the edge before promotion. The initial confirmation and management budget is 50 valid requests per UTC day with a 10-minute cooldown per address. Direct withdrawal uses no mail budget.

Consent version `weekly-v1` corresponds to the explicit checkbox and the confirmation screen for The Friday Letter. Record the approved copy with the revision. A change of purpose requires new consent. Confirmation links use a private URL fragment, a one-time digest and an explicit POST. GET never enrols or removes a reader. Newsletter clients can also use RFC 8058 POST to withdraw. Withdrawal deletes the subscription and associated delivery ledger. A message already handed to a provider may still arrive.

## Sending and monitoring

Only a private operator job may send. After a separate send approval, use the reviewed checkout and release environment matching the production revision. Set `NEWSLETTER_APPROVED_ISSUE` for that single run to the published slug. Run `npm run newsletter:send -- issue-slug`. The command checks the live canonical page, article and cover before reserving deliveries. Each recipient and issue pair is claimed once. Reconcile any unresolved reservation with the provider before retrying. Never drop reservations indiscriminately. Store the send report privately. Review provider daily limits before each mailing.

Run `SITE_URL=https://abubakraid.vercel.app npm run check:health -- --baseline` against the original release. After promotion omit `--baseline` to include the new pages and API. This read-only check exits on an unexpected response, canonical, CSP, contact or giving state. Run `npm run engagement:report` privately against the configured database for daily totals and unresolved sends. A count of sends means provider acceptance. Monitor errors, expired rows, unresolved deliveries and unexpected spikes. The scripts do not create an alert subscription or schedule.

Online giving stays closed. Before entering an approved hosted-button configuration confirm organisational authority, PayPal country eligibility, recipient, fees, payout account, refund and reconciliation procedures. Use the existing [payment validation](../src/release.js). Run the offline disclosure check, review the hosted checkout with the Foundation, then follow the separate legal and release approvals. Never add personal fallback details to a preview or treat a return-page visit as payment proof.
