import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectDns } from '../src/dns.js';

const settings = {
  DNS_APEX: 'foundation.test',
  VERCEL_APEX_A: '192.0.2.1',
  VERCEL_WWW_CNAME: 'target.test.',
  VERCEL_OWNERSHIP_TXT: 'example-challenge',
};
const lookup = {
  resolveNs: async () => ['dns.test'],
  resolve4: async (host) => (host === 'foundation.test' ? ['192.0.2.1'] : []),
  resolveCname: async (host) => (host === 'www.foundation.test' ? ['TARGET.TEST'] : []),
  resolveTxt: async (host) => (host === '_vercel.foundation.test' ? [['example-', 'challenge']] : []),
};

test('DNS preflight checks the apex, www and optional verification record without exposing TXT data', async () => {
  const results = await inspectDns(settings, lookup);
  assert.ok(results.length === 4 && results.every((r) => r.match));
  assert.ok(!JSON.stringify(results).includes('challenge'));
});
test('DNS preflight fails on missing configuration, ambiguous A records or lookup failure', async () => {
  await assert.rejects(inspectDns({}, lookup), /No DNS queries sent/);
  const result = await inspectDns(settings, {
    ...lookup,
    resolve4: async () => ['192.0.2.1', '192.0.2.2'],
    resolveCname: async () => {
      throw new Error();
    },
  });
  assert.deepEqual(
    result.map((r) => r.match),
    [true, false, false, true],
  );
});
