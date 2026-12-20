import assert from 'node:assert/strict';
import { calculatorConsent, CALCULATOR_EMAIL_TEXT, CALCULATOR_EMAIL_VERSION } from '../lib/leads/calculator-consent';

const now = new Date().toISOString();
const version = { marketingConsentVersion: CALCULATOR_EMAIL_VERSION };
for (const request of [{}, { isSubscribed: true, consentToPartnerContact: true },
  { marketingEmailOptIn: true }, { marketingEmailOptIn: true, marketingConsentVersion: 'old' },
  ...[false, 'true', 'false', 1, null].map(marketingEmailOptIn => ({ ...version, marketingEmailOptIn }))]) {
  const result = calculatorConsent(request, now);
  assert.equal(result.isSubscribed, false);
  assert.equal(result.consentToPartnerContact, false);
  assert.equal(result.evidence, undefined);
  assert.equal(result.consentText, '');
}
const yes = calculatorConsent({ ...version, marketingEmailOptIn: true, consentTimestamp: 'fake', consentToPartnerContact: true }, now);
assert.equal(yes.isSubscribed, true);
assert.equal(yes.consentToPartnerContact, false);
assert.equal(yes.evidence?.timestamp, now);
assert.equal(yes.evidence?.text, CALCULATOR_EMAIL_TEXT);
assert.equal(yes.evidence?.source, 'grant_calculator_email_checkbox');
console.log('PASS: optional email only, stale and malformed input denied, exact text and server time retained');
