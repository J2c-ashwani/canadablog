import { randomUUID } from 'crypto';
import { getGoogleSheetsClient } from '@/lib/google-sheets';
import {
  getRedisTelemetryEvents,
  hasOperationalRedis,
  persistRedisTelemetryEvent,
} from '@/lib/growth-os/redis-operations';

export interface TelemetryEvent {
  timestamp: string;
  eventName: string;
  sessionId: string;
  pagePath: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  productId: string;
  revenue: string;
  trafficQualityScore?: string;
  trafficQualityClassification?: string;
  timezone?: string;
  language?: string;
  journeyId?: string;
  funnelId?: string;
  heuristicMetadata?: string;
  actionId?: string;
  actionChannel?: string;
  actionCampaign?: string;
  actionRecipientId?: string;
}

const SHEET_TITLE = 'Funnel Events';
let ensuredSpreadsheetId = '';
const SHEETS_QUOTA_COOLDOWN_MS = 60_000;
const SHEETS_BATCH_WINDOW_MS = 250;
const SHEETS_BATCH_MAX_ROWS = 20;
let sheetsQuotaBlockedUntilMs = 0;

interface PendingBatch {
  spreadsheetId: string;
  rows: string[][];
  timer: ReturnType<typeof setTimeout> | null;
  promise: Promise<void>;
  resolve: () => void;
}

let activeBatch: PendingBatch | null = null;

function isSheetsQuotaOrTransientError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  const status = (err as any)?.code ?? (err as any)?.status ?? (err as any)?.response?.status;
  return (
    status === 429 ||
    status === 503 ||
    /Quota exceeded|Write requests|rate limit|RATE_LIMIT_EXCEEDED|USER-100s/i.test(msg)
  );
}

const TELEMETRY_HEADERS = [
  'Timestamp',
  'Event Name',
  'Session ID',
  'Page Path',
  'Referrer',
  'UTM Source',
  'UTM Medium',
  'UTM Campaign',
  'Product ID',
  'Revenue',
  'Traffic Quality Score',
  'Traffic Quality Classification',
  'Timezone',
  'Language',
  'Journey ID',
  'Funnel ID',
  'Heuristic Metadata',
  'Action ID',
  'Action Channel',
  'Action Campaign',
  'Action Recipient ID',
];

async function ensureTelemetrySheet(
  sheets: Awaited<ReturnType<typeof getGoogleSheetsClient>>,
  spreadsheetId: string
) {
  if (ensuredSpreadsheetId === spreadsheetId) return;
  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties.title',
  });

  const exists = spreadsheet.data.sheets?.some(
    (sheet: any) => sheet.properties?.title === SHEET_TITLE
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: {
                title: SHEET_TITLE,
              },
            },
          },
        ],
      },
    });
  }

  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_TITLE}!A1:U1`,
  });

  const header = headerResponse.data.values?.[0] || [];
  if (header.join('|') !== TELEMETRY_HEADERS.join('|')) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${SHEET_TITLE}!A1:U1`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [TELEMETRY_HEADERS],
      },
    });
  }
  ensuredSpreadsheetId = spreadsheetId;
}

export async function recordTelemetryEvent(data: {
  eventName: string;
  sessionId: string;
  pagePath: string;
  referrer: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  productId?: string;
  revenue?: string;
  trafficQualityScore?: string | number;
  trafficQualityClassification?: string;
  timezone?: string;
  language?: string;
  journeyId?: string;
  funnelId?: string;
  heuristicMetadata?: string;
  actionId?: string;
  actionChannel?: string;
  actionCampaign?: string;
  actionRecipientId?: string;
}): Promise<void> {
  const timestamp = new Date().toISOString();
  const event: TelemetryEvent = {
    timestamp,
    eventName: data.eventName,
    sessionId: data.sessionId,
    pagePath: data.pagePath || '',
    referrer: data.referrer || '',
    utmSource: data.utmSource || '',
    utmMedium: data.utmMedium || '',
    utmCampaign: data.utmCampaign || '',
    productId: data.productId || '',
    revenue: data.revenue || '',
    trafficQualityScore: data.trafficQualityScore !== undefined ? String(data.trafficQualityScore) : '',
    trafficQualityClassification: data.trafficQualityClassification || '',
    timezone: data.timezone || '',
    language: data.language || '',
    journeyId: data.journeyId || '',
    funnelId: data.funnelId || '',
    heuristicMetadata: data.heuristicMetadata || '',
    actionId: data.actionId || '',
    actionChannel: data.actionChannel || '',
    actionCampaign: data.actionCampaign || '',
    actionRecipientId: data.actionRecipientId || '',
  };
  if (hasOperationalRedis()) {
    try {
      await persistRedisTelemetryEvent(randomUUID(), event);
    } catch (redisError: any) {
      // Telemetry failure must NEVER become a revenue-system failure or crash user requests.
      // Dropping non-critical telemetry on Redis quota/connectivity outage is strictly preferred
      // over hammering Google Sheets and risking Sheets 429 quota exhaustion.
      console.warn('⚠️ Operational Redis telemetry persist failed (dropping event to protect runtime):', redisError?.message || redisError);
    }
    return;
  }

  const spreadsheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  if (!spreadsheetId) {
    console.warn('⚠️ GOOGLE_SHEET_ID environment variable is missing; skipping telemetry persistence.');
    return;
  }

  const isCriticalEvent = /(?:checkout|purchase|payment|paypal|subscription|lead)/i.test(data.eventName || '');
  if (!isCriticalEvent && Date.now() < sheetsQuotaBlockedUntilMs) {
    return;
  }

  const row = [
    timestamp,
    event.eventName,
    event.sessionId,
    event.pagePath,
    event.referrer,
    event.utmSource,
    event.utmMedium,
    event.utmCampaign,
    event.productId,
    event.revenue,
    event.trafficQualityScore,
    event.trafficQualityClassification,
    event.timezone,
    event.language,
    event.journeyId,
    event.funnelId,
    event.heuristicMetadata,
    event.actionId,
    event.actionChannel,
    event.actionCampaign,
    event.actionRecipientId,
  ];

  await enqueueSheetsTelemetryRow(spreadsheetId, row.map((value) => String(value ?? '')));
}

function enqueueSheetsTelemetryRow(spreadsheetId: string, row: string[]): Promise<void> {
  if (activeBatch && activeBatch.spreadsheetId === spreadsheetId && activeBatch.rows.length < SHEETS_BATCH_MAX_ROWS) {
    const batchRef = activeBatch;
    batchRef.rows.push(row);
    if (batchRef.rows.length >= SHEETS_BATCH_MAX_ROWS) {
      if (batchRef.timer) clearTimeout(batchRef.timer);
      activeBatch = null;
      void flushTelemetryBatch(batchRef);
    }
    return batchRef.promise;
  }

  let resolveFn!: () => void;
  const promise = new Promise<void>((resolve) => {
    resolveFn = resolve;
  });
  const batch: PendingBatch = {
    spreadsheetId,
    rows: [row],
    timer: null,
    promise,
    resolve: resolveFn,
  };
  batch.timer = setTimeout(() => {
    if (activeBatch === batch) activeBatch = null;
    void flushTelemetryBatch(batch);
  }, SHEETS_BATCH_WINDOW_MS);
  activeBatch = batch;
  return promise;
}

async function flushTelemetryBatch(batch: PendingBatch): Promise<void> {
  try {
    if (Date.now() < sheetsQuotaBlockedUntilMs) return;
    const sheets = await getGoogleSheetsClient();
    await ensureTelemetrySheet(sheets, batch.spreadsheetId);
    const appendResult = await sheets.spreadsheets.values.append({
      spreadsheetId: batch.spreadsheetId,
      range: `${SHEET_TITLE}!A:U`,
      valueInputOption: 'RAW',
      requestBody: {
        values: batch.rows,
      },
    });
    if ((appendResult.data.updates?.updatedRows || 0) < 1) {
      console.warn('⚠️ Telemetry batch write returned zero updatedRows.');
    }
  } catch (err: any) {
    if (isSheetsQuotaOrTransientError(err)) {
      sheetsQuotaBlockedUntilMs = Date.now() + SHEETS_QUOTA_COOLDOWN_MS;
      console.warn(`⚠️ Google Sheets telemetry quota/transient backoff active for 60s (dropping ${batch.rows.length} batched events cleanly):`, err?.message || err);
    } else {
      console.warn('⚠️ Telemetry Sheets fallback failed (non-blocking):', err?.message || err);
    }
  } finally {
    batch.resolve();
  }
}

export async function getTelemetryEvents(options?: { strict?: boolean }): Promise<TelemetryEvent[]> {
  const sheets = await getGoogleSheetsClient();
  const spreadsheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEET_ID environment variable is missing');
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${SHEET_TITLE}!A:U`,
    });

    const rows = response.data.values || [];
    const results: TelemetryEvent[] = [];

    // Skip header row
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      results.push({
        timestamp: row[0] || '',
        eventName: row[1] || '',
        sessionId: row[2] || '',
        pagePath: row[3] || '',
        referrer: row[4] || '',
        utmSource: row[5] || '',
        utmMedium: row[6] || '',
        utmCampaign: row[7] || '',
        productId: row[8] || '',
        revenue: row[9] || '',
        trafficQualityScore: row[10] || '',
        trafficQualityClassification: row[11] || '',
        timezone: row[12] || '',
        language: row[13] || '',
        journeyId: row[14] || '',
        funnelId: row[15] || '',
        heuristicMetadata: row[16] || '',
        actionId: row[17] || '',
        actionChannel: row[18] || '',
        actionCampaign: row[19] || '',
        actionRecipientId: row[20] || '',
      });
    }

    if (!hasOperationalRedis()) return results;
    try {
      const redisEvents = await getRedisTelemetryEvents<TelemetryEvent>();
      return [...results, ...redisEvents].sort((left, right) =>
        new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime()
      );
    } catch (redisReadErr: any) {
      console.warn('⚠️ Operational Redis telemetry read failed:', redisReadErr?.message || redisReadErr);
      return results;
    }
  } catch (error) {
    console.error('❌ Error reading telemetry events:', error);
    if (options?.strict) throw error;
    return [];
  }
}
