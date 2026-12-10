import { type NextRequest, NextResponse } from 'next/server'
import { isValidCronRequest } from '@/lib/admin/auth'
import { collectGrowthOSEvidence } from '@/lib/growth-os/evidence-metrics'
import { GrowthTools } from '@/lib/ceo-agent/tools/growth-tools'
import { describeHealthAlert } from '@/lib/growth-os/health-alert'
import { acquireOperationLease, finishOperationLease } from '@/lib/growth-os/operations-store'
import { sendEmail } from '@/lib/emails/mailer'
import { reconcileResendDeliveryEvents } from '@/lib/emails/resend-reconciliation'
import { reconcileBrevoDeliveryEvents } from '@/lib/emails/brevo-reconciliation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function GET(request: NextRequest) {
  if (!isValidCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized Growth OS health execution.' }, { status: 401 })
  }
  const lease = await acquireOperationLease('growth-os-health', 30 * 60 * 1000)
  if (!lease.acquired) return NextResponse.json({ success: true, skipped: true, reason: lease.reason })

  try {
    let resendReconciliation: Awaited<ReturnType<typeof reconcileResendDeliveryEvents>> | { skipped: true; reason: string; eligible: number; matched: number; persisted: number; requiresReadAccess: boolean }
    let brevoReconciliation: Awaited<ReturnType<typeof reconcileBrevoDeliveryEvents>> | { skipped: true; reason: string; eligible: number; matched: number; persisted: number; failed: number; requiresReadAccess: boolean }
    try {
      resendReconciliation = await reconcileResendDeliveryEvents()
    } catch (error: any) {
      console.error('Resend delivery reconciliation failed without blocking GrowthOS health:', error)
      resendReconciliation = {
        skipped: true,
        reason: error?.message || 'Resend delivery reconciliation failed',
        eligible: 0,
        matched: 0,
        persisted: 0,
        requiresReadAccess: false,
      }
    }
    try {
      brevoReconciliation = await reconcileBrevoDeliveryEvents()
    } catch (error: any) {
      console.error('Brevo delivery reconciliation failed without blocking GrowthOS health:', error)
      brevoReconciliation = {
        skipped: true,
        reason: error?.message || 'Brevo delivery reconciliation failed',
        eligible: 0,
        matched: 0,
        persisted: 0,
        failed: 0,
        requiresReadAccess: false,
      }
    }
    const [evidence, pipeline] = await Promise.all([collectGrowthOSEvidence(), GrowthTools.getGrowthOSStatus()])
    const skippedProviders = [
      ...(resendReconciliation.skipped ? ['Resend'] : []),
      ...(brevoReconciliation.skipped ? ['Brevo'] : []),
    ]
    const alert = describeHealthAlert(evidence.evidenceState, pipeline.orphanedStagesDetected, skippedProviders)
    const { status } = alert
    const issues = pipeline.orphanedStagesDetected.map((item) =>
      `<li><strong>${escapeHtml(item.severity)} · ${escapeHtml(item.stage)}:</strong> ${escapeHtml(item.issue)}</li>`
    ).join('')
    const html = `
      <div style="font-family:Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;line-height:1.55">
        <h2>GrowthOS evidence health — ${escapeHtml(new Date().toISOString().slice(0, 10))}</h2>
        <p><strong>Status:</strong> ${escapeHtml(status)} · Evidence: ${escapeHtml(evidence.evidenceState)}</p>
        <p><strong>Reason:</strong> ${escapeHtml(alert.headline)}</p>
        <h3>Revenue (context, not an alert trigger)</h3>
        <ul>
          <li>Verified MTD revenue: $${evidence.revenue.mtdVerifiedUSD.toFixed(2)} USD + $${evidence.revenue.mtdVerifiedCAD.toFixed(2)} CAD (reported separately)</li>
          <li>Verified MRR: $${evidence.revenue.verifiedMRRUSD.toFixed(2)} USD (${evidence.revenue.activeMemberships} active memberships)</li>
          <li>Provider-verified purchase records: ${evidence.revenue.verifiedPurchaseRecords}</li>
        </ul>
        <h3>30-day funnel</h3>
        <ul>
          <li>Leads: ${evidence.funnel.newLeads30d}; unique measured sessions: ${evidence.funnel.uniqueSessions30d}</li>
          <li>Checkout starts: ${evidence.funnel.checkoutStarts30d}; verified purchases: ${evidence.funnel.providerVerifiedPurchases30d}</li>
        </ul>
        <h3>Email evidence (different populations; not a delivery rate)</h3>
        <ul>
          <li>Authority and B2B outreach accepted: ${pipeline.dispatchedEmailsCount}; authority replies: ${pipeline.repliesCount}</li>
          <li>Recorded delivery events across email: ${evidence.outreach.emailDelivered}; recorded email.failed events: ${evidence.outreach.emailFailed}</li>
          <li>Resend delivery reconciliation: ${resendReconciliation.skipped ? `DEGRADED — ${escapeHtml(resendReconciliation.reason)}` : `${resendReconciliation.matched}/${resendReconciliation.eligible} eligible provider records matched`}</li>
          <li>Brevo delivery reconciliation: ${brevoReconciliation.skipped ? `DEGRADED — ${escapeHtml(brevoReconciliation.reason)}` : `${brevoReconciliation.matched}/${brevoReconciliation.eligible} eligible provider records matched; ${brevoReconciliation.failed} provider failures`}</li>
        </ul>
        ${issues ? `<h3>Failures and evidence gaps</h3><ul>${issues}</ul>` : ''}
      </div>`
    // Only send standalone email if there is an active FAILURE to prevent inbox spam.
    // Healthy metrics are rolled up into the single Daily Morning CEO Briefing.
    let reportAccepted = true
    let reportProviderMessageId = ''
    if (status === 'FAILED') {
      const report = await sendEmail({
        to: process.env.GROWTH_OS_REPORT_EMAIL || 'ashwani@fsidigital.ca',
        subject: alert.subject,
        html,
        text: [alert.subject, ...alert.reasons, `Revenue context: MTD $${evidence.revenue.mtdVerifiedUSD} USD + $${evidence.revenue.mtdVerifiedCAD} CAD. MRR $${evidence.revenue.verifiedMRRUSD} USD.`].join('\n'),
        tagType: 'growth-os-health-failure',
      })
      reportAccepted = Boolean(report.success && report.providerMessageId)
      reportProviderMessageId = report.providerMessageId || ''
    }

    const finalStatus = status === 'HEALTHY' ? 'SUCCEEDED' : status === 'FAILED' ? 'FAILED' : 'PARTIAL'
    await finishOperationLease(lease, finalStatus, { status, reasons: alert.reasons, evidence, resendReconciliation, brevoReconciliation, reportAccepted, reportProviderMessageId })
    const success = status !== 'FAILED'
    return NextResponse.json({ success, status, reasons: alert.reasons, evidence, pipeline, resendReconciliation, brevoReconciliation, reportAccepted }, { status: success ? 200 : 502 })
  } catch (error: any) {
    await finishOperationLease(lease, 'FAILED', { error: error.message || String(error) })
    return NextResponse.json({ success: false, error: error.message || 'Growth OS health failed.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) { return GET(request) }
