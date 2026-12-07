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
const SHEETS_QUOTA_BASE_COOLDOWN_MS = 30_000;
const SHEETS_QUOTA_MAX_COOLDOWN_MS = 120_000;
const SHEETS_BATCH_WINDOW_MS = 4_000;
const SHEETS_BATCH_MAX_ROWS = 100;
const RETRY_DRAIN_CHUNK_SIZE = 100;
const RETRY_CHUNK_INTERVAL_MS = 1_500;
const MAX_RETRY_QUEUE_SIZE = 2_000;
const DEDUPE_TTL_MS = 300_000;
const MAX_DEDUPE_ENTRIES = 5_000;

let sheetsQuotaBlockedUntilMs = 0;
let quotaBackoffAttempt = 0;

interface QueuedTelemetryRow {
  spreadsheetId: string;
  row: string[];
  isCritical: boolean;
}

interface PendingBatch {
  spreadsheetId: string;
  rows: QueuedTelemetryRow[];
  timer: ReturnType<typeof setTimeout> | null;
  promise: Promise<{ persisted: boolean; buffered: boolean; queueDepth: number }>;
  resolve: (result: { persisted: boolean; buffered: boolean; queueDepth: number }) => void;
}

export interface TelemetryPersistenceStats {
  persistedBatches: number;
  persistedRows: number;
  retryQueuedEvents: number;
  retriedFlushesSucceeded: number;
  retriedRowsPersisted: number;
  droppedOverflowNonCritical: number;
  droppedOverflowCritical: number;
  duplicateSkipped: number;
  quotaBackoffsTriggered: number;
  retryQueueDepth: number;
  lastQuotaBackoffAt: string | null;
  lastError: string | null;
}

const stats: TelemetryPersistenceStats = {
  persistedBatches: 0,
  persistedRows: 0,
  retryQueuedEvents: 0,
  retriedFlushesSucceeded: 0,
  retriedRowsPersisted: 0,
  droppedOverflowNonCritical: 0,
  droppedOverflowCritical: 0,
  duplicateSkipped: 0,
  quotaBackoffsTriggered: 0,
  retryQueueDepth: 0,
  lastQuotaBackoffAt: null,
  lastError: null,
};

let activeBatch: PendingBatch | null = null;
const retryQueue: QueuedTelemetryRow[] = [];
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryDraining = false;
const recentEventFingerprints = new Map<string, number>();

export function getTelemetryPersistenceStats(): TelemetryPersistenceStats {
  return {
    ...stats,
    retryQueueDepth: retryQueue.length,
  };
}

function recordDuplicateIfSeen(fingerprint: string): boolean {
  const now = Date.now();
  const prev = recentEventFingerprints.get(fingerprint);
  if (prev && now - prev < DEDUPE_TTL_MS) {
    stats.duplicateSkipped++;
    return true;
  }
  recentEventFingerprints.set(fingerprint, now);
  if (recentEventFingerprints.size > MAX_DEDUPE_ENTRIES) {
    for (const [k, ts] of recentEventFingerprints) {
      if (now - ts >= DEDUPE_TTL_MS || recentEventFingerprints.size > MAX_DEDUPE_ENTRIES) {
        recentEventFingerprints.delete(k);
        if (recentEventFingerprints.size <= Math.floor(MAX_DEDUPE_ENTRIES * 0.8)) break;
      }
    }
  }
  return false;
}

function isSheetsQuotaOrTransientError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  const status = (err as any)?.code ?? (err as any)?.status ?? (err as any)?.response?.status;
  return (
    status === 429 ||
    status === 503 ||
    /Quota exceeded|Write requests|rate limit|RATE_LIMIT_EXCEEDED|USER-100s|Resource has been exhausted/i.test(msg)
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
}): Promise<{ persisted: boolean; buffered: boolean; duplicate?: boolean; queueDepth: number }> {
  const timestamp = new Date().toISOString();
  const bucket5s = Math.floor(Date.now() / 5_000);
  const dedupeKey = [
    data.eventName || '',
    data.sessionId || '',
    data.pagePath || '',
    data.productId || '',
    String(bucket5s),
  ].join('|');

  if (recordDuplicateIfSeen(dedupeKey)) {
    return { persisted: true, buffered: false, duplicate: true, queueDepth: retryQueue.length };
  }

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
      return { persisted: true, buffered: false, queueDepth: retryQueue.length };
    } catch (redisError: any) {
      // Telemetry failure must NEVER become a revenue-system failure or crash user requests.
      // Dropping non-critical telemetry on Redis quota/connectivity outage is strictly preferred
      // over hammering Google Sheets and risking Sheets 429 quota exhaustion.
      console.warn('⚠️ Operational Redis telemetry persist failed (dropping event to protect runtime):', redisError?.message || redisError);
      return { persisted: false, buffered: false, queueDepth: retryQueue.length };
    }
  }

  const spreadsheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  if (!spreadsheetId) {
    console.warn('⚠️ GOOGLE_SHEET_ID environment variable is missing; skipping telemetry persistence.');
    return { persisted: false, buffered: false, queueDepth: retryQueue.length };
  }

  const isCriticalEvent = /(?:checkout|purchase|payment|paypal|subscription|lead)/i.test(data.eventName || '');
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
  ].map((value) => String(value ?? ''));

  if (Date.now() < sheetsQuotaBlockedUntilMs) {
    enqueueRetryItems([{ spreadsheetId, row, isCritical: isCriticalEvent }]);
    return { persisted: false, buffered: true, queueDepth: retryQueue.length };
  }

  return enqueueSheetsTelemetryRow(spreadsheetId, row, isCriticalEvent);
}

function enqueueSheetsTelemetryRow(
  spreadsheetId: string,
  row: string[],
  isCritical: boolean
): Promise<{ persisted: boolean; buffered: boolean; queueDepth: number }> {
  const item: QueuedTelemetryRow = { spreadsheetId, row, isCritical };
  if (activeBatch && activeBatch.spreadsheetId === spreadsheetId && activeBatch.rows.length < SHEETS_BATCH_MAX_ROWS) {
    const batchRef = activeBatch;
    batchRef.rows.push(item);
    if (batchRef.rows.length >= SHEETS_BATCH_MAX_ROWS) {
      if (batchRef.timer) clearTimeout(batchRef.timer);
      activeBatch = null;
      void flushTelemetryBatch(batchRef);
    }
    return batchRef.promise;
  }

  let resolveFn!: (res: { persisted: boolean; buffered: boolean; queueDepth: number }) => void;
  const promise = new Promise<{ persisted: boolean; buffered: boolean; queueDepth: number }>((resolve) => {
    resolveFn = resolve;
  });
  const batch: PendingBatch = {
    spreadsheetId,
    rows: [item],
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
  if (Date.now() < sheetsQuotaBlockedUntilMs) {
    enqueueRetryItems(batch.rows);
    batch.resolve({ persisted: false, buffered: true, queueDepth: retryQueue.length });
    return;
  }

  try {
    const sheets = await getGoogleSheetsClient();
    await ensureTelemetrySheet(sheets, batch.spreadsheetId);
    const appendResult = await sheets.spreadsheets.values.append({
      spreadsheetId: batch.spreadsheetId,
      range: `${SHEET_TITLE}!A:U`,
      valueInputOption: 'RAW',
      requestBody: {
        values: batch.rows.map((r) => r.row),
      },
    });
    if ((appendResult.data.updates?.updatedRows || 0) < 1) {
      console.warn('⚠️ Telemetry batch write returned zero updatedRows.');
    }
    quotaBackoffAttempt = 0;
    stats.persistedBatches++;
    stats.persistedRows += batch.rows.length;
    batch.resolve({ persisted: true, buffered: false, queueDepth: retryQueue.length });
  } catch (err: any) {
    stats.lastError = String(err?.message || err);
    if (isSheetsQuotaOrTransientError(err)) {
      const backoffMs = Math.min(
        SHEETS_QUOTA_MAX_COOLDOWN_MS,
        SHEETS_QUOTA_BASE_COOLDOWN_MS * Math.pow(2, quotaBackoffAttempt)
      );
      quotaBackoffAttempt = Math.min(quotaBackoffAttempt + 1, 3);
      sheetsQuotaBlockedUntilMs = Date.now() + backoffMs;
      stats.quotaBackoffsTriggered++;
      stats.lastQuotaBackoffAt = new Date().toISOString();
      console.warn(
        `⚠️ Google Sheets telemetry quota backoff active for ${Math.round(backoffMs / 1000)}s — queueing ${batch.rows.length} events for retry (queue=${retryQueue.length + batch.rows.length}):`,
        stats.lastError
      );
      enqueueRetryItems(batch.rows);
      batch.resolve({ persisted: false, buffered: true, queueDepth: retryQueue.length });
      return;
    }
    console.warn('⚠️ Telemetry Sheets fallback failed — queueing for retry:', stats.lastError);
    enqueueRetryItems(batch.rows);
    batch.resolve({ persisted: false, buffered: true, queueDepth: retryQueue.length });
  }
}

function enqueueRetryItems(items: QueuedTelemetryRow[]) {
  for (const item of items) {
    if (retryQueue.length >= MAX_RETRY_QUEUE_SIZE) {
      const evictIdx = retryQueue.findIndex((queued) => !queued.isCritical);
      if (evictIdx !== -1) {
        retryQueue.splice(evictIdx, 1);
        stats.droppedOverflowNonCritical++;
      } else if (!item.isCritical) {
        stats.droppedOverflowNonCritical++;
        continue;
      } else {
        retryQueue.shift();
        stats.droppedOverflowCritical++;
      }
      if ((stats.droppedOverflowNonCritical + stats.droppedOverflowCritical) % 25 === 1) {
        console.warn('⚠️ Telemetry retry queue full — oldest event evicted:', JSON.stringify(getTelemetryPersistenceStats()));
      }
    }
    retryQueue.push(item);
    stats.retryQueuedEvents++;
  }
  stats.retryQueueDepth = retryQueue.length;
  scheduleRetryDrain();
}

function scheduleRetryDrain(overrideDelayMs?: number) {
  if (retryTimer || retryQueue.length === 0) return;
  const waitUntilCooldown = Math.max(0, sheetsQuotaBlockedUntilMs - Date.now());
  const delayMs = overrideDelayMs !== undefined ? overrideDelayMs : Math.max(250, waitUntilCooldown + 250);
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void drainRetryQueue();
  }, delayMs);
}

async function drainRetryQueue(): Promise<void> {
  if (retryDraining || retryQueue.length === 0) return;
  if (Date.now() < sheetsQuotaBlockedUntilMs) {
    scheduleRetryDrain();
    return;
  }

  retryDraining = true;
  let chunk: QueuedTelemetryRow[] = [];
  try {
    const spreadsheetId = retryQueue[0].spreadsheetId;
    let i = 0;
    while (i < retryQueue.length && chunk.length < RETRY_DRAIN_CHUNK_SIZE) {
      if (retryQueue[i].spreadsheetId === spreadsheetId) {
        chunk.push(retryQueue.splice(i, 1)[0]);
      } else {
        i++;
      }
    }
    stats.retryQueueDepth = retryQueue.length;
    if (chunk.length === 0) return;

    const sheets = await getGoogleSheetsClient();
    await ensureTelemetrySheet(sheets, spreadsheetId);
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${SHEET_TITLE}!A:U`,
      valueInputOption: 'RAW',
      requestBody: { values: chunk.map((c) => c.row) },
    });
    quotaBackoffAttempt = 0;
    stats.retriedFlushesSucceeded++;
    stats.retriedRowsPersisted += chunk.length;
    stats.persistedRows += chunk.length;
    stats.persistedBatches++;
  } catch (err: any) {
    stats.lastError = String(err?.message || err);
    if (isSheetsQuotaOrTransientError(err)) {
      const backoffMs = Math.min(SHEETS_QUOTA_MAX_COOLDOWN_MS, SHEETS_QUOTA_BASE_COOLDOWN_MS * Math.pow(2, quotaBackoffAttempt));
      quotaBackoffAttempt = Math.min(quotaBackoffAttempt + 1, 3);
      sheetsQuotaBlockedUntilMs = Date.now() + backoffMs;
      stats.quotaBackoffsTriggered++;
      stats.lastQuotaBackoffAt = new Date().toISOString();
      console.warn(`⚠️ Telemetry retry backoff triggered (${Math.round(backoffMs / 1000)}s):`, stats.lastError);
    }
    const availableSlots = Math.max(0, MAX_RETRY_QUEUE_SIZE - retryQueue.length);
    const toRestore = chunk.slice(0, availableSlots);
    const overflowCount = chunk.length - toRestore.length;
    if (toRestore.length > 0) {
      retryQueue.unshift(...toRestore);
    }
    if (overflowCount > 0) {
      for (const dropped of chunk.slice(availableSlots)) {
        if (dropped.isCritical) stats.droppedOverflowCritical++;
        else stats.droppedOverflowNonCritical++;
      }
    }
    stats.retryQueueDepth = retryQueue.length;
  } finally {
    retryDraining = false;
    if (retryQueue.length > 0) {
      scheduleRetryDrain(Date.now() < sheetsQuotaBlockedUntilMs ? undefined : RETRY_CHUNK_INTERVAL_MS);
    }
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
