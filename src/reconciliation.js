// Offline readiness model for future provider and bank exports. No payment or persistence.
export function reconcile(records, project, currency) {
  const seen = new Set(),
    receipts = new Set();
  const minor = (n) => Number.isSafeInteger(n) && n >= 0;
  const ref = (value) => typeof value === 'string' && value.trim();
  if (!ref(project) || !/^[A-Z]{3}$/.test(currency)) throw new Error('Review project and currency');
  let cleared = 0;
  const applied = [];
  for (const gift of records) {
    const { reference, receipt, gross, fee, refund, settlement, restriction, reportDate } = gift;
    if (!ref(reference) || !ref(receipt) || seen.has(reference) || receipts.has(receipt))
      throw new Error('Missing or repeated transaction or receipt');
    seen.add(reference);
    receipts.add(receipt);
    if (
      ![gross, fee, refund, settlement].every(minor) ||
      gross === 0 ||
      gross - fee - refund !== settlement ||
      gift.currency !== currency ||
      !ref(restriction) ||
      !/^\d{4}-\d\d-\d\d$/.test(reportDate) ||
      new Date(reportDate).toISOString().slice(0, 10) !== reportDate
    )
      throw new Error('Review settlement, restriction and reporting date');
    if (gift.verified !== true || gift.cleared !== true || restriction !== project || !settlement)
      continue;
    cleared += settlement;
    if (!minor(cleared)) throw new Error('Total outside safe range');
    applied.push({ reference, receipt, settlement, reportDate });
  }
  return { cleared, applied };
}
