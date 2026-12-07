import { NextRequest, NextResponse } from 'next/server';
import { recordTelemetryEvent } from '@/lib/telemetry/telemetry-store';
import {
  isLikelyAutomatedRequest,
  isLikelyAutomatedUserAgent,
  parseTrackedGrowthToken,
  recordGrowthActionEvent,
} from '@/lib/growth-os/action-attribution';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Keep local/staging browser checks out of the production evidence ledger.
  // An isolated non-production telemetry sink may opt in explicitly.
  if (process.env.NODE_ENV !== 'production' && process.env.ALLOW_NON_PRODUCTION_TELEMETRY !== 'true') {
    return NextResponse.json({
      success: true,
      persisted: false,
      reason: 'non_production_telemetry_disabled',
    });
  }

  try {
    const body = await request.json();
    const {
      eventName,
      sessionId,
      pagePath,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      productId,
      revenue,
      trafficQualityScore,
      trafficQualityClassification,
      timezone,
      language,
      journeyId,
      funnelId,
      heuristicMetadata,
    } = body;

    if (!eventName || !sessionId) {
      return NextResponse.json(
        { error: 'Missing eventName or sessionId' },
        { status: 400 }
      );
    }

    const trustedAction = parseTrackedGrowthToken(request.cookies.get('fsi_growth_action_token')?.value || '');

    const allowedQualityClassifications = new Set([
      'High Confidence Human',
      'Medium Confidence',
      'Suspicious',
      'Likely Bot',
    ]);
    const requestUserAgent = request.headers.get('user-agent') || '';
    const serverBotCheck = isLikelyAutomatedRequest(request, {
      classification: trafficQualityClassification,
    });
    const verifiedQualityClassification = (serverBotCheck.automated || isLikelyAutomatedUserAgent(requestUserAgent))
      ? 'Likely Bot'
      : allowedQualityClassifications.has(String(trafficQualityClassification || ''))
        ? String(trafficQualityClassification)
        : 'Medium Confidence';

    // Suppress telemetry writes for automated crawlers, cloud proxies, and suspicious proxy timezones
    if (verifiedQualityClassification === 'Likely Bot' || verifiedQualityClassification === 'Suspicious') {
      return NextResponse.json({
        success: true,
        filtered: 'bot_ignored',
        reason: serverBotCheck.reason,
      });
    }

    try {
      const telemetryResult = await recordTelemetryEvent({
        eventName,
        sessionId,
        pagePath,
        referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        productId,
        revenue: revenue ? String(revenue) : undefined,
        trafficQualityScore,
        trafficQualityClassification: verifiedQualityClassification,
        timezone,
        language,
        journeyId,
        funnelId,
        heuristicMetadata: heuristicMetadata ? String(heuristicMetadata) : undefined,
        actionId: trustedAction?.actionId,
        actionChannel: trustedAction?.channel,
        actionCampaign: trustedAction?.campaign,
        actionRecipientId: trustedAction?.recipientId,
      });

      if (eventName === 'checkout_started' && trustedAction) {
        await recordGrowthActionEvent({
          eventId: `checkout:telemetry:${trustedAction.actionId}:${trustedAction.recipientId}:${String(productId || 'unknown')}`,
          actionId: trustedAction.actionId,
          channel: trustedAction.channel,
          campaign: trustedAction.campaign,
          recipientId: trustedAction.recipientId,
          eventType: 'checkout_started',
          provider: 'first_party_telemetry',
          providerMessageId: '',
          productId: String(productId || ''),
          revenueUSD: 0,
          revenueCAD: 0,
          mrrUSD: 0,
          referenceId: String(sessionId),
          metadata: { expectedRevenue: revenue ? String(revenue) : '' },
        });
      }

      if (telemetryResult.buffered) {
        return NextResponse.json(
          {
            success: true,
            persisted: false,
            buffered: true,
            queueDepth: telemetryResult.queueDepth,
            degraded: 'storage_backoff_queued',
          },
          { status: 202 }
        );
      }
      if (telemetryResult.duplicate) {
        return NextResponse.json({
          success: true,
          persisted: false,
          duplicate: true,
        });
      }
    } catch (persistErr: any) {
      // Non-blocking telemetry persistence: log and return 202 so upstream Sheets/Redis limits never degrade client interactions
      console.warn('⚠️ Non-blocking telemetry storage failure:', persistErr?.message || persistErr);
      return NextResponse.json({ success: true, persisted: false, degraded: 'storage_backoff' }, { status: 202 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid telemetry JSON payload' }, { status: 400 });
    }
    console.warn('⚠️ Non-blocking telemetry route warning:', err?.message || err);
    return NextResponse.json({ success: true, persisted: false, degraded: 'unexpected_non_blocking' }, { status: 202 });
  }
}
