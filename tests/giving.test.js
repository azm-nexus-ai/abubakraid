import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcile } from '../src/reconciliation.js';

const sample = {
  reference: 'test-only',
  receipt: 'fixture',
  currency: 'NGN',
  gross: 1000,
  fee: 10,
  refund: 200,
  settlement: 790,
  verified: true,
  cleared: true,
  restriction: 'fixture-project',
  reportDate: '2026-01-30',
};
const verify = (rows) => reconcile(rows, 'fixture-project', 'NGN');

test('An offline restricted gift contributes its verified settlement once with a traceable receipt', () => {
  const { reference, receipt, settlement, reportDate } = sample;
  assert.deepEqual(verify([sample]), {
    cleared: 790,
    applied: [{ reference, receipt, settlement, reportDate }],
  });
  for (const change of [
    { restriction: 'other' },
    { verified: false },
    { cleared: false },
    { settlement: 0, refund: 990 },
  ])
    assert.equal(verify([{ ...sample, ...change }]).cleared, 0);
  assert.throws(() => verify([sample, { ...sample, reference: 'other' }]), /repeated/);
  assert.throws(() => verify([sample, { ...sample, receipt: 'other' }]), /repeated/);
});
test('Reject mixed currency, inconsistent fees, invalid refunds and missing gift controls', () => {
  for (const change of [
    { gross: 1.5 },
    { fee: -5 },
    { refund: 10 },
    { currency: 'EUR' },
    { reportDate: '' },
    { receipt: '' },
    { restriction: '' },
  ])
    assert.throws(() => verify([{ ...sample, ...change }]));
});
