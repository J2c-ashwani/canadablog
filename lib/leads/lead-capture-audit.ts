import { recordTelemetryEvent } from '@/lib/telemetry/telemetry-store';

export type LeadAuditOutcome =
  | 'persisted'
  | 'queued_durable'
  | 'quarantined_review'
  | 'bot_blocked'
  | 'validation_failed'
  | 'persist_failed';

export type LeadAuditClassification =
  | 'high_confidence_ua'
  | 'high_confidence_bot'
  | 'uncertain_heuristic'
  | 'human_candidate'
  | 'system_error';

const AUTOMATED_BOT_UA_SIGNATURES = [
  'lightpanda',
  'meta-externalagent',
  'facebookexternalhit',
  'headlesschrome',
  'bytespider',
  'gptbot',
  'claudebot',
] as const;

export function detectAutomatedUserAgent(userAgent?: string | null): string | null {
  const lower = String(userAgent || '').toLowerCase();
  for (const signature of AUTOMATED_BOT_UA_SIGNATURES) {
    if (lower.includes(signature)) return signature;
  }
  return null;
}

/**
 * Records structured, zero-PII telemetry & runtime audit logs whenever a lead
 * submission is persisted, durably queued, quarantined for review, or rejected.
 */
export async function recordLeadCaptureAudit(params: {
  endpoint: string;
  outcome: LeadAuditOutcome;
  classification: LeadAuditClassification;
  ruleId?: string;
  pagePath?: string;
  reason?: string;
}): Promise<void> {
  const eventMap: Record<LeadAuditOutcome, string> = {
    persisted: 'lead_capture_persisted',
    queued_durable: 'lead_capture_queued_durable',
    quarantined_review: 'lead_capture_quarantined',
    bot_blocked: 'lead_capture_bot_blocked',
    validation_failed: 'lead_capture_validation_failed',
    persist_failed: 'lead_capture_persist_failed',
  };

  const eventName = eventMap[params.outcome];
  const safeEndpoint = params.endpoint.replace(/[^a-zA-Z0-9/_-]/g, '');
  const safeRuleId = (params.ruleId || params.outcome).slice(0, 64);
  const safePagePath = (params.pagePath || safeEndpoint).slice(0, 120);

  console.info(
    '[LEAD_CAPTURE_AUDIT]',
    JSON.stringify({
      timestamp: new Date().toISOString(),
      endpoint: safeEndpoint,
      outcome: params.outcome,
      classification: params.classification,
      ruleId: safeRuleId,
      pagePath: safePagePath,
    })
  );

  try {
    await recordTelemetryEvent({
      eventName,
      sessionId: `lead_audit_${safeEndpoint.replace(/\//g, '_')}`,
      pagePath: safePagePath,
      referrer: 'server',
      utmSource: params.classification,
      utmCampaign: params.outcome,
      productId: `${safeEndpoint}:${safeRuleId}`,
      heuristicMetadata: JSON.stringify({
        endpoint: safeEndpoint,
        outcome: params.outcome,
        classification: params.classification,
        ruleId: safeRuleId,
        reason: params.reason ? params.reason.slice(0, 80) : undefined,
      }),
    });
  } catch (err) {
    console.warn('[LEAD_CAPTURE_AUDIT] Telemetry write failed cleanly:', err);
  }
}
