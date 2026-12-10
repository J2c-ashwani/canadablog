import type { GrowthOSEvidenceSnapshot } from './evidence-metrics'

export interface HealthIssue {
  stage: string
  severity: 'P0' | 'P1' | 'P2'
  issue: string
  impact: string
}

const delivered = new Set(['delivered', 'email.delivered'])
const accepted = new Set(['provider_accepted', 'accepted', 'api_accepted'])
const failed = new Set(['failed', 'email.failed', 'bounced', 'email.bounced', 'complained', 'email.complained'])
const pending = new Set(['pending', 'retry_pending', 'not_triggered'])

export function summarizeFulfillment(purchases: ReadonlyArray<{ deliveryStatus?: string }>) {
  // Keep pending inclusive for legacy dashboards. Only explicit pending states
  // are evidence of an outstanding operation; blank/unrecognized states aren't.
  const totals = { verifiedPurchases: purchases.length, providerAccepted: 0, delivered: 0, pending: 0, failed: 0, bounced: 0, complained: 0, unconfirmedStatus: 0 }
  for (const purchase of purchases) {
    const status = (purchase.deliveryStatus || '').trim().toLowerCase()
    if (delivered.has(status)) totals.delivered++
    else if (accepted.has(status)) totals.providerAccepted++
    else if (failed.has(status)) {
      totals.failed++
      if (status.endsWith('bounced')) totals.bounced++
      if (status.endsWith('complained')) totals.complained++
    }
    else {
      totals.pending++
      if (!pending.has(status)) totals.unconfirmedStatus++
    }
  }
  return totals
}

export function fulfillmentIssues(f: ReturnType<typeof summarizeFulfillment>): HealthIssue[] {
  const issues: HealthIssue[] = []
  const stage = 'Paid order → product delivery'
  const failures = f.failed - f.bounced - f.complained
  if (failures) issues.push({ stage, severity: 'P0', issue: `Paid order emails marked failed: ${failures}.`, impact: 'Inspect the recorded failure before taking action.' })
  if (f.bounced) issues.push({ stage, severity: 'P0', issue: `Paid order emails marked bounced: ${f.bounced}.`, impact: 'Check the bounce before contacting the customer.' })
  if (f.complained) issues.push({ stage, severity: 'P0', issue: `Paid order emails with a recorded complaint: ${f.complained}.`, impact: 'Review the complaint; do not retry the message.' })
  const outstanding = f.pending - f.unconfirmedStatus
  if (outstanding) issues.push({ stage, severity: 'P0', issue: `Paid orders marked pending, awaiting retry, or not dispatched: ${outstanding}.`, impact: 'Check the specific order and access before retrying.' })
  if (f.unconfirmedStatus) issues.push({ stage, severity: 'P1', issue: `Paid orders without a conclusive delivery status: ${f.unconfirmedStatus}.`, impact: 'Check access and provider evidence. Missing evidence is not a confirmed delivery failure.' })
  if (f.providerAccepted) issues.push({ stage, severity: 'P1', issue: `Paid order emails accepted but not confirmed delivered: ${f.providerAccepted}.`, impact: 'Look up the exact provider message ID; do not resend based on acceptance alone.' })
  return issues
}

export function describeHealthAlert(evidence: GrowthOSEvidenceSnapshot['evidenceState'], issues: HealthIssue[], skippedProviders: string[]) {
  const critical = issues.filter(i => i.severity === 'P0').map(i => i.issue)
  if (evidence === 'UNKNOWN') critical.unshift('Insufficient source data to verify pipeline health.')
  const warnings = issues.filter(i => i.severity !== 'P0').map(i => i.issue)
  if (evidence === 'PARTIAL' && !warnings.length) warnings.push('Some evidence sources were unavailable.')
  if (skippedProviders.length) warnings.push(`Delivery reconciliation unavailable: ${skippedProviders.join(', ')}.`)
  const status = critical.length ? 'FAILED' : warnings.length ? 'DEGRADED' : 'HEALTHY'
  const reasons = [...critical, ...warnings]
  const headline = reasons[0] || 'No operational failures detected.'
  const extra = critical.length > 1 ? ` (+${critical.length - 1} more critical)` : ''
  return { status, reasons, headline, subject: `${status === 'FAILED' ? '[CRITICAL ALERT] ' : ''}GrowthOS ${status} — ${headline}${extra}` }
}
