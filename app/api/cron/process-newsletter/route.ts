import { type NextRequest, NextResponse } from 'next/server';
import { isValidCronRequest } from '@/lib/admin/auth';
import { APPROVED_PRODUCT_COHORT_ID, NewsletterEngine } from '@/lib/leads/NewsletterEngine';
import { SubscriberRepository } from '@/lib/leads/SubscriberRepository';
import { acquireOperationLease, finishOperationLease } from '@/lib/growth-os/operations-store';
import {
  hasRecentCommercialProviderAcceptance,
  isTestOrInternalContact,
} from '@/lib/leads/commercial-eligibility';
import { buildEmailActionContext, getGrowthActionEvents } from '@/lib/growth-os/action-attribution';
import { isLoginToken, isUnsubscribeToken } from '@/lib/auth/subscriber-tokens';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;
const CONTROLLED_COHORT_CAP = 150;

function getYearWeekString() {
  const now = new Date();
  const yearStart = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const day = Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - yearStart.getTime()) / 86400000);
  return `${now.getUTCFullYear()}_W${Math.ceil((day + yearStart.getUTCDay() + 1) / 7)}`;
}

function parseActivity(value?: string) {
  try { return JSON.parse(value || '{}'); } catch { return {}; }
}

function campaignTag(campaignType: 'new_funding' | 'match_update' | 'missing_funding') {
  if (campaignType === 'new_funding') return 'newsletter-new-funding';
  if (campaignType === 'missing_funding') return 'newsletter-missing-funding';
  return 'newsletter-match-update';
}

export async function GET(request: NextRequest) {
  if (!isValidCronRequest(request)) return NextResponse.json({ error: 'Unauthorized newsletter cron execution.' }, { status: 401 });
  const weekId = getYearWeekString();
  let config: Awaited<ReturnType<typeof NewsletterEngine.getCampaignConfig>>;
  try {
    config = await NewsletterEngine.getCampaignConfig();
    const targetCampaignId = `autopilot_campaign_${weekId}`;
    const requestedCampaignId = request.nextUrl.searchParams.get('campaign');
    const preserveApprovedCampaign = requestedCampaignId === APPROVED_PRODUCT_COHORT_ID
      && config.campaignId === APPROVED_PRODUCT_COHORT_ID;
    if (!preserveApprovedCampaign && (config.campaignId !== targetCampaignId || config.status === 'idle')) {
      config = await NewsletterEngine.autoInitializeWeeklyCampaign(weekId);
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Newsletter campaign initialization failed.' }, { status: 500 });
  }

  // The campaign—not the calendar week—is the commercial operation. This keeps
  // a manually approved evidence cohort isolated from the scheduled weekly run,
  // while repeated calls for the same campaign remain idempotent.
  const lease = await acquireOperationLease(`newsletter:${config.campaignId}`, 45 * 60 * 1000);
  if (!lease.acquired) return NextResponse.json({ success: true, skipped: true, campaignId: config.campaignId, reason: lease.reason });

  try {
    if (config.status !== 'running') {
      const reason = config.status === 'completed'
        ? `Weekly cohort already completed (${config.sentCount || 0} sent) for ${config.campaignId}.`
        : 'No verified open programs were available for a weekly update.';
      const summary = { campaignId: config.campaignId, status: config.status, providerAccepted: 0, reason };
      await finishOperationLease(lease, 'SUCCEEDED', summary);
      return NextResponse.json({ success: true, ...summary });
    }

    const remainingCohortCapacity = Math.max(0, CONTROLLED_COHORT_CAP - config.sentCount);
    if (remainingCohortCapacity === 0) {
      config.status = 'completed';
      await NewsletterEngine.saveCampaignConfig(config);
      const summary = {
        campaignId: config.campaignId,
        providerAccepted: 0,
        controlledCohortCap: CONTROLLED_COHORT_CAP,
        reason: 'Controlled cohort cap reached; await checkout and provider-verified payment evidence before scaling.',
      };
      await finishOperationLease(lease, 'SUCCEEDED', summary);
      return NextResponse.json({ success: true, ...summary });
    }

    const providerAcceptanceCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const [allSubscribers, actionEvents] = await Promise.all([
      SubscriberRepository.getAllSubscribers(true),
      getGrowthActionEvents({ sinceTimestamp: providerAcceptanceCutoff }),
    ]);
    const tagType = campaignTag(config.campaignType);
    const recentlyAcceptedRecipientIds = new Set(actionEvents
      .filter((event) => event.eventType === 'provider_accepted' && event.campaign === tagType)
      .filter((event) => new Date(event.occurredAt).getTime() >= providerAcceptanceCutoff)
      .map((event) => event.recipientId)
      .filter(Boolean));
    const targets = (await NewsletterEngine.getTargetLeadsForCampaign(config, allSubscribers))
      .filter((subscriber) => subscriber.isSubscribed)
      .filter((subscriber) => !isTestOrInternalContact(subscriber))
      .filter((subscriber) => isLoginToken(subscriber.loginToken, subscriber.loginToken))
      .filter((subscriber) => isUnsubscribeToken(subscriber.unsubscribeToken, subscriber.unsubscribeToken))
      .filter((subscriber) => {
        const activity = parseActivity(subscriber.leadActivity);
        return activity.lastNewsletterCampaignId !== config.campaignId
          || !activity.lastNewsletterProviderMessageId;
      })
      .filter((subscriber) => !hasRecentCommercialProviderAcceptance(subscriber))
      .filter((subscriber) => !recentlyAcceptedRecipientIds.has(buildEmailActionContext(tagType, subscriber.email).recipientId))
      .slice(0, Math.min(50, remainingCohortCapacity));
    const outcomes: Array<{ recipientId: string; providerAccepted: boolean; crmReceiptPersisted?: boolean; providerMessageId?: string; error?: string }> = [];

    for (const subscriber of targets) {
      const recipientId = buildEmailActionContext(tagType, subscriber.email).recipientId;
      const result = await NewsletterEngine.sendNewsletterToLead(config, subscriber);
      if (!result.success || !result.providerMessageId) {
        outcomes.push({ recipientId, providerAccepted: false, error: result.error || 'Provider message ID missing.' });
        continue;
      }
      const activity = parseActivity(subscriber.leadActivity);
      activity.lastNewsletterCampaignId = config.campaignId;
      activity.lastNewsletterAcceptedAt = new Date().toISOString();
      activity.lastNewsletterProvider = result.provider;
      activity.lastNewsletterProviderMessageId = result.providerMessageId;
      const saved = await SubscriberRepository.updateSubscriberPreferences(subscriber.email, { leadActivity: JSON.stringify(activity) });
      outcomes.push({
        recipientId,
        providerAccepted: true,
        crmReceiptPersisted: saved.success,
        providerMessageId: result.providerMessageId,
        error: saved.success ? undefined : 'Provider accepted, but CRM receipt persistence failed.',
      });
    }

    const failures = outcomes.filter((outcome) => !outcome.providerAccepted);
    const persistenceFailures = outcomes.filter((outcome) => outcome.providerAccepted && outcome.crmReceiptPersisted === false);
    const acceptedCount = outcomes.length - failures.length;
    config.sentCount += acceptedCount;
    if (config.sentCount >= CONTROLLED_COHORT_CAP || (targets.length < remainingCohortCapacity && failures.length === 0)) {
      config.status = 'completed';
    }
    await NewsletterEngine.saveCampaignConfig(config);
    const summary = {
      campaignId: config.campaignId,
      targets: targets.length,
      providerAccepted: acceptedCount,
      failed: failures.length,
      crmPersistenceFailed: persistenceFailures.length,
      controlledCohortCap: CONTROLLED_COHORT_CAP,
      cohortProviderAccepted: config.sentCount,
      outcomes,
    };
    const partial = failures.length > 0 || persistenceFailures.length > 0;
    await finishOperationLease(lease, partial ? 'PARTIAL' : 'SUCCEEDED', summary);
    return NextResponse.json({ success: !partial, ...summary }, { status: partial ? 502 : 200 });
  } catch (error: any) {
    await finishOperationLease(lease, 'FAILED', { error: error.message || String(error) });
    return NextResponse.json({ success: false, error: error.message || 'Newsletter cron failed.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) { return GET(request); }
