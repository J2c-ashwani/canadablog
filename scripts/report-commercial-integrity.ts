import { existsSync, readFileSync } from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const envLocalPath = path.join(process.cwd(), '.env.local');
if (existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath, override: false });
} else {
  dotenv.config();
}
import { SubscriberRepository } from '../lib/leads/SubscriberRepository';
import { getTelemetryEvents, type TelemetryEvent } from '../lib/telemetry/telemetry-store';
import { getAllPurchases } from '../lib/products/purchase-store';
import { getGoogleSheetsClient, getLeadsFromSheet } from '../lib/google-sheets';
import { isLikelyAutomatedUserAgent, isLikelyProxyTimezone } from '../lib/growth-os/action-attribution';
import {
  LEAD_MAGNET_PILOT_CONTROL_PATHS,
  LEAD_MAGNET_PILOT_ROLLOUT_ID,
  LEAD_MAGNET_PILOT_TREATMENT_PATHS,
} from '../lib/leads/lead-magnet-pilot';

interface DailyCommercialIntegrityRow {
  date: string;
  humanSessions: number;
  suspectedBotSessions: number;
  organicSearchSessions: number;
  calculatorStarts: number;
  calculatorCompletes: number;
  leadSubmissionsClean: number;
  uniqueHumanLeads: number;
  quarantinedForReview: number;
  blockedHighConfidenceBots: number;
  leadMagnetPilotImpressions: number;
  leadMagnetPilotSubmits: number;
  checkoutStarts: number;
  verifiedPurchases: number;
  verifiedRevenueUSD: number;
}

const SEARCH_REFERRER_RE = /(google\.|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|search\.brave\.com)/i;

function isTestIdentity(email?: string | null, name?: string | null, source?: string | null): boolean {
  const combined = `${email || ''} ${name || ''} ${source || ''}`.toLowerCase();
  return (
    combined.includes('@example.com') ||
    combined.includes('@test.com') ||
    combined.includes('@fsidigital.ca') ||
    combined.includes('test-') ||
    combined.includes('test_') ||
    combined.includes('audit test') ||
    combined.includes('test purchase')
  );
}

function toDayKey(raw?: string | null): string | null {
  if (!raw) return null;
  const parsed = new Date(raw);
  if (!Number.isFinite(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function isMultiSignalHumanEvent(event: TelemetryEvent): boolean {
  if (event.trafficQualityClassification === 'Likely Bot') return false;
  if (event.userAgent && isLikelyAutomatedUserAgent(event.userAgent)) return false;

  const isProxyTz = isLikelyProxyTimezone(event.timezone);
  const hasExplicitHumanOrCommercialSignal =
    event.trafficQualityClassification === 'High Confidence Human' ||
    event.eventName === 'checkout_started' ||
    event.eventName === 'standalone_checkout_started' ||
    event.eventName === 'begin_checkout' ||
    event.eventName === 'purchase_completed' ||
    event.eventName === 'calculator_start' ||
    event.eventName === 'calculator_started' ||
    event.eventName === 'calculator_complete' ||
    event.eventName === 'calculator_completed';

  // Never classify bots solely by timezone/country; only discount proxy timezones
  // when corroborated by Suspicious classification with zero interaction/commercial signal.
  if (isProxyTz && !hasExplicitHumanOrCommercialSignal && event.trafficQualityClassification === 'Suspicious') {
    return false;
  }

  return event.trafficQualityClassification !== 'Suspicious' || hasExplicitHumanOrCommercialSignal;
}

async function readQuarantinedRowsSafe(): Promise<Array<{ day: string; status: string; ruleId: string }>> {
  try {
    const sheets = await getGoogleSheetsClient();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    if (!sheets || !spreadsheetId) return [];

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Quarantined_Bots!A2:Z',
    });
    const rows = res.data.values || [];
    return rows
      .map((row) => ({
        day: toDayKey(row[0]) || '',
        status: String(row[10] || row[6] || 'QUARANTINED').trim(),
        ruleId: String(row[9] || row[8] || 'unknown').trim(),
      }))
      .filter((r) => Boolean(r.day));
  } catch {
    return [];
  }
}

function loadGscInspectionSummary() {
  try {
    const gscPath = path.join(process.cwd(), 'reports', 'phase3-fresh-gsc-inspection.json');
    if (!existsSync(gscPath)) return null;
    const raw = JSON.parse(readFileSync(gscPath, 'utf8'));
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.inspected) ? raw.inspected : [];
    if (list.length === 0) return null;
    const counts: Record<string, number> = {};
    for (const item of list) {
      const state = String(item?.coverageState || item?.verdict || 'UNKNOWN');
      counts[state] = (counts[state] || 0) + 1;
    }
    return {
      generatedAt: raw?.generatedAt || null,
      inspectedUrls: list.length,
      coverageBreakdown: counts,
    };
  } catch {
    return null;
  }
}

async function main() {
  const daysArg = process.argv.find((arg) => arg.startsWith('--days='));
  const days = Math.max(1, Math.min(90, Number(daysArg?.split('=')[1] || 14) || 14));

  const today = new Date();
  const dayKeys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    dayKeys.push(d.toISOString().slice(0, 10));
  }
  const daySet = new Set(dayKeys);

  const [leads, telemetry, purchases, quarantinedRows] = await Promise.all([
    getLeadsFromSheet(2000).catch(() => SubscriberRepository.getAllSubscribers(true, true).catch(() => [])),
    getTelemetryEvents({ strict: false }).catch(() => []),
    getAllPurchases({ strict: false }).catch(() => []),
    readQuarantinedRowsSafe(),
  ]);

  const dailyMap = new Map<string, {
    humanSessions: Set<string>;
    botSessions: Set<string>;
    organicSessions: Set<string>;
    calcStarts: Set<string>;
    calcCompletes: Set<string>;
    leadSubmissionsClean: number;
    uniqueLeadEmails: Set<string>;
    quarantined: number;
    blockedBots: number;
    lmImpressions: number;
    lmSubmits: number;
    checkoutSessions: Set<string>;
    verifiedPurchases: number;
    verifiedRevenueUSD: number;
  }>();

  for (const key of dayKeys) {
    dailyMap.set(key, {
      humanSessions: new Set(),
      botSessions: new Set(),
      organicSessions: new Set(),
      calcStarts: new Set(),
      calcCompletes: new Set(),
      leadSubmissionsClean: 0,
      uniqueLeadEmails: new Set(),
      quarantined: 0,
      blockedBots: 0,
      lmImpressions: 0,
      lmSubmits: 0,
      checkoutSessions: new Set(),
      verifiedPurchases: 0,
      verifiedRevenueUSD: 0,
    });
  }

  for (const event of telemetry) {
    const day = toDayKey(event.timestamp);
    if (!day || !daySet.has(day)) continue;
    const bucket = dailyMap.get(day)!;
    const sessionKey = event.sessionId && event.sessionId !== 'sess_anonymous' ? event.sessionId : '';

    if (event.eventName === 'lead_capture_bot_blocked') {
      bucket.blockedBots += 1;
      continue;
    }
    if (event.eventName === 'lead_capture_quarantined') {
      bucket.quarantined += 1;
      continue;
    }

    if (!isMultiSignalHumanEvent(event)) {
      if (sessionKey) bucket.botSessions.add(sessionKey);
      continue;
    }

    if (sessionKey) {
      bucket.humanSessions.add(sessionKey);
      if (SEARCH_REFERRER_RE.test(event.referrer || '') || (event.utmMedium || '').toLowerCase() === 'organic') {
        bucket.organicSessions.add(sessionKey);
      }
    }

    if (
      event.eventName === 'calculator_start' ||
      event.eventName === 'calculator_started' ||
      event.eventName === 'calculator_step_1' ||
      event.eventName === 'calculator_step_2'
    ) {
      if (sessionKey) bucket.calcStarts.add(sessionKey);
    }
    if (
      event.eventName === 'calculator_complete' ||
      event.eventName === 'calculator_completed' ||
      event.eventName === 'calculator_step_5' ||
      event.eventName === 'calculator_step_6'
    ) {
      if (sessionKey) bucket.calcCompletes.add(sessionKey);
    }
    if (event.eventName === 'lead_magnet_pilot_impression') {
      bucket.lmImpressions += 1;
    }
    if (event.eventName === 'lead_magnet_pilot_submit') {
      bucket.lmSubmits += 1;
    }
    if (
      event.eventName === 'checkout_started' ||
      event.eventName === 'standalone_checkout_started' ||
      event.eventName === 'begin_checkout'
    ) {
      if (sessionKey) bucket.checkoutSessions.add(sessionKey);
    }
  }

  for (const lead of leads) {
    const day = toDayKey(lead.timestamp);
    if (!day || !daySet.has(day)) continue;
    if (isTestIdentity(lead.email, lead.name, lead.source)) continue;

    const bucket = dailyMap.get(day)!;
    bucket.leadSubmissionsClean += 1;
    const normalizedEmail = String(lead.email || '').trim().toLowerCase();
    if (normalizedEmail) {
      bucket.uniqueLeadEmails.add(normalizedEmail);
    }
    if ((lead.utmCampaign || '').trim() === LEAD_MAGNET_PILOT_ROLLOUT_ID && bucket.lmSubmits === 0) {
      bucket.lmSubmits += 1;
    }
  }

  const seenPurchaseIds = new Set<string>();
  for (const purchase of purchases) {
    const day = toDayKey(purchase.createdAt);
    if (!day || !daySet.has(day)) continue;
    if (isTestIdentity(purchase.email, purchase.name)) continue;

    const paymentStatus = String(purchase.paymentStatus || '').toLowerCase();
    const status = String(purchase.status || '').toLowerCase();
    const isVerified =
      Boolean(purchase.paypalCaptureId) &&
      ['provider_capture_verified', 'stripe_payment_verified', 'completed'].includes(paymentStatus) &&
      !['refunded', 'reversed', 'disputed', 'chargeback', 'failed', 'cancelled'].includes(status);
    if (!isVerified) continue;

    if (purchase.purchaseId && seenPurchaseIds.has(purchase.purchaseId)) continue;
    if (purchase.purchaseId) seenPurchaseIds.add(purchase.purchaseId);

    const bucket = dailyMap.get(day)!;
    bucket.verifiedPurchases += 1;
    const amt = Number.parseFloat(String(purchase.amount || '0').replace(/[^0-9.-]/g, ''));
    if (Number.isFinite(amt)) {
      bucket.verifiedRevenueUSD += amt;
    }
  }

  for (const row of quarantinedRows) {
    if (!daySet.has(row.day)) continue;
    const bucket = dailyMap.get(row.day)!;
    if (bucket.quarantined === 0) {
      bucket.quarantined += 1;
    }
  }

  const dailyRows: DailyCommercialIntegrityRow[] = dayKeys.map((date) => {
    const b = dailyMap.get(date)!;
    return {
      date,
      humanSessions: b.humanSessions.size,
      suspectedBotSessions: b.botSessions.size,
      organicSearchSessions: b.organicSessions.size,
      calculatorStarts: b.calcStarts.size,
      calculatorCompletes: b.calcCompletes.size,
      leadSubmissionsClean: b.leadSubmissionsClean,
      uniqueHumanLeads: b.uniqueLeadEmails.size,
      quarantinedForReview: b.quarantined,
      blockedHighConfidenceBots: b.blockedBots,
      leadMagnetPilotImpressions: b.lmImpressions,
      leadMagnetPilotSubmits: b.lmSubmits,
      checkoutStarts: b.checkoutSessions.size,
      verifiedPurchases: b.verifiedPurchases,
      verifiedRevenueUSD: Number(b.verifiedRevenueUSD.toFixed(2)),
    };
  });

  const totals = dailyRows.reduce(
    (acc, r) => ({
      humanSessions: acc.humanSessions + r.humanSessions,
      suspectedBotSessions: acc.suspectedBotSessions + r.suspectedBotSessions,
      organicSearchSessions: acc.organicSearchSessions + r.organicSearchSessions,
      calculatorStarts: acc.calculatorStarts + r.calculatorStarts,
      calculatorCompletes: acc.calculatorCompletes + r.calculatorCompletes,
      leadSubmissionsClean: acc.leadSubmissionsClean + r.leadSubmissionsClean,
      quarantinedForReview: acc.quarantinedForReview + r.quarantinedForReview,
      blockedHighConfidenceBots: acc.blockedHighConfidenceBots + r.blockedHighConfidenceBots,
      leadMagnetPilotImpressions: acc.leadMagnetPilotImpressions + r.leadMagnetPilotImpressions,
      leadMagnetPilotSubmits: acc.leadMagnetPilotSubmits + r.leadMagnetPilotSubmits,
      checkoutStarts: acc.checkoutStarts + r.checkoutStarts,
      verifiedPurchases: acc.verifiedPurchases + r.verifiedPurchases,
      verifiedRevenueUSD: Number((acc.verifiedRevenueUSD + r.verifiedRevenueUSD).toFixed(2)),
    }),
    {
      humanSessions: 0,
      suspectedBotSessions: 0,
      organicSearchSessions: 0,
      calculatorStarts: 0,
      calculatorCompletes: 0,
      leadSubmissionsClean: 0,
      quarantinedForReview: 0,
      blockedHighConfidenceBots: 0,
      leadMagnetPilotImpressions: 0,
      leadMagnetPilotSubmits: 0,
      checkoutStarts: 0,
      verifiedPurchases: 0,
      verifiedRevenueUSD: 0,
    }
  );

  console.log(
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        windowDays: days,
        piiRedacted: true,
        classificationPolicy: 'multi_signal_only_never_timezone_or_country_alone',
        pilotConfiguration: {
          rolloutId: LEAD_MAGNET_PILOT_ROLLOUT_ID,
          treatmentCount: LEAD_MAGNET_PILOT_TREATMENT_PATHS.length,
          controlCount: LEAD_MAGNET_PILOT_CONTROL_PATHS.length,
          zeroGrantsOverlap:
            ![...LEAD_MAGNET_PILOT_TREATMENT_PATHS, ...LEAD_MAGNET_PILOT_CONTROL_PATHS].some((p) =>
              p.startsWith('/grants/')
            ),
        },
        gscIndexationSnapshot: loadGscInspectionSummary(),
        quarantineTotals: {
          totalRecords: quarantinedRows.length,
          pendingReviewCount: quarantinedRows.filter((r) => r.status === 'PENDING_REVIEW').length,
        },
        totals,
        dailyRows,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('Failed to generate commercial integrity report:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
