// Run only with the confirmed apex and Vercel’s project-specific targets.
import { isIPv4 } from 'node:net';
import { pathToFileURL } from 'node:url';
import { resolve4, resolveCname, resolveNs, resolveTxt } from 'node:dns/promises';

function hostname(value = '') {
  const name = value.toLowerCase().replace(/\.$/, '');
  if (name.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(name))
    throw new Error('Provide a DNS name without a URL, port or path.');
  return name;
}

export async function inspectDns(env, lookup = { resolve4, resolveCname, resolveNs, resolveTxt }) {
  if (!env.DNS_APEX || !env.VERCEL_APEX_A || !env.VERCEL_WWW_CNAME)
    throw new Error('Missing DNS_APEX, VERCEL_APEX_A or VERCEL_WWW_CNAME. No DNS queries sent.');
  const apex = hostname(env.DNS_APEX);
  const target = hostname(env.VERCEL_WWW_CNAME);
  const address = env.VERCEL_APEX_A;
  if (!isIPv4(address) || apex.startsWith('www.')) throw new Error('Check apex domain and IPv4 target.');
  const checks = [
    ['NS', apex, lookup.resolveNs, (answers) => answers.length > 0],
    ['A', apex, lookup.resolve4, (answers) => answers.length === 1 && answers[0] === address],
    [
      'CNAME',
      'www.' + apex,
      lookup.resolveCname,
      (answers) => answers.length === 1 && hostname(answers[0]) === target,
    ],
  ];
  if (env.VERCEL_OWNERSHIP_TXT) {
    checks.push([
      'TXT',
      '_vercel.' + apex,
      lookup.resolveTxt,
      (answers) => answers.some((parts) => parts.join('') === env.VERCEL_OWNERSHIP_TXT),
    ]);
  }
  return Promise.all(
    checks.map(async ([type, host, query, verify]) => {
      try {
        const answers = await query(host);
        return {
          type,
          host,
          match: verify(answers),
          observed: type === 'TXT' ? '(redacted)' : answers.join(', '),
        };
      } catch (e) {
        return { type, host, match: false, observed: e.code || 'Invalid answer' };
      }
    }),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const results = await inspectDns(process.env);
    console.table(results);
    if (results.some((r) => !r.match)) process.exitCode = 1;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
