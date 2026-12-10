import assert from 'node:assert/strict'
import { describeHealthAlert, fulfillmentIssues, summarizeFulfillment } from '../lib/growth-os/health-alert'

const forDeliveries = (...statuses: (string | undefined)[]) =>
  describeHealthAlert('VERIFIED', fulfillmentIssues(summarizeFulfillment(statuses.map(deliveryStatus => ({ deliveryStatus })))), [])

assert.equal(forDeliveries().status, 'HEALTHY') // revenue is intentionally not an input
assert.equal(forDeliveries('delivered').status, 'HEALTHY')
for (const status of ['', undefined, 'legacy_sent', 'guest_email_missing_onscreen_only', 'provider_accepted']) {
  const alert = forDeliveries(status)
  assert.equal(alert.status, 'DEGRADED')
  assert.doesNotMatch(alert.subject, /CRITICAL|MRR|failed/i)
}
const historical = forDeliveries('', '', '', '')
assert.match(historical.subject, /without a conclusive delivery status: 4/)
for (const status of ['failed', 'email.failed', 'email.bounced', 'complained', 'retry_pending', 'pending', 'not_triggered']) {
  const alert = forDeliveries(status)
  assert.equal(alert.status, 'FAILED')
  assert.match(alert.subject, /CRITICAL ALERT/)
  assert.doesNotMatch(alert.subject, /MRR|revenue/i)
}
const mixed = forDeliveries('failed','retry_pending','provider_accepted','delivered')
assert.match(mixed.subject, /emails marked failed: 1.*1 more critical/)
assert.match(forDeliveries('email.bounced').subject, /marked bounced: 1/)
assert.match(forDeliveries('email.complained').subject, /recorded complaint: 1/)
assert.equal(mixed.reasons.length,3)
assert.equal(describeHealthAlert('PARTIAL',[],[]).status,'DEGRADED')
assert.match(describeHealthAlert('UNKNOWN',[],[]).subject,/Insufficient source data/)
assert.equal(describeHealthAlert('VERIFIED',[],['Resend']).status,'DEGRADED')
assert.match(describeHealthAlert('VERIFIED',[],['Resend']).headline,/Resend/)
assert.equal(forDeliveries(...Array(9).fill('delivered'), 'provider_accepted').status, 'DEGRADED')
console.log('Passed: zero-revenue-independent health, December 9 replay, accepted vs delivered, pending vs failed, source outages and multiple triggers.')
