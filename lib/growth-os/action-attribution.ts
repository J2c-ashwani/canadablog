import { createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { appendOperationalRow, appendOperationalRowsBatch, readOperationalRows } from '@/lib/growth-os/operations-store';
import {
  getRedisGrowthActionEvents,
  hasOperationalRedis,
  persistRedisGrowthActionEvent,
} from '@/lib/growth-os/redis-operations';

export type GrowthActionEventType =
  | 'provider_accepted'
  | 'click'
  | 'checkout_started'
  | 'purchase_verified'
  | 'subscription_verified'
  | 'membership_payment_verified';

export interface GrowthActionContext {
  actionId: string;
  channel: string;
  campaign: string;
  recipientId: string;
}

export interface GrowthActionEvent extends GrowthActionContext {
  eventId: string;
  eventType: GrowthActionEventType;
  occurredAt: string;
  provider: string;
  providerMessageId: string;
  productId: string;
  revenueUSD: number;
  revenueCAD: number;
  mrrUSD: number;
  referenceId: string;
  metadata: Record<string, unknown>;
}

type LinkPayload = GrowthActionContext & {
  version: 1;
  target: string;
  issuedAt: string;
};

const EVENT_HEADERS = [
  'Event ID', 'Action ID', 'Channel', 'Campaign', 'Recipient ID', 'Event Type',
  'Occurred At', 'Provider', 'Provider Message ID', 'Product ID', 'Revenue USD',
  'Revenue CAD', 'MRR USD', 'Reference ID', 'Metadata JSON',
];
const MAX_KNOWN_EVENT_IDS = 10_000;
let knownEventIds: Set<string> | null = null;

function rememberKnownEventId(eventId: string) {
  if (!eventId) return;
  if (!knownEventIds) knownEventIds = new Set();
  knownEventIds.add(eventId);
  while (knownEventIds.size > MAX_KNOWN_EVENT_IDS) {
    const oldest = knownEventIds.values().next().value;
    if (!oldest) break;
    knownEventIds.delete(oldest);
  }
}

const COMMERCIAL_TAG_PREFIXES = [
  'advisory-closeout-',
  'alert-nurture',
  'authority_outreach',
  'b2b_day',
  'calc-recovery',
  'cart-recovery',
  'closed-loop-',
  'customer-upgrade-',
  'funding-leak-',
  'funding-watch-',
  'growth-os-alert',
  'growth-os-newsletter',
  'inactivity-recovery',
  'intake-allocation-',
  'mca-abandonment',
  'mca-readiness',
  'mca-recovery',
  'newsletter-match',
  'newsletter-missing',
  'newsletter-new',
  'partner-block',
  'reactivation-',
  'report-not-viewed',
  'revenue-sprint-',
  'revenue-hunter-',
  'sales-blast',
  'screener-recovery',
  'sponsored-media-',
  'sunday-funding-special-',
  'trial-expiry',
  'weekly-alerts',
];

function attributionSecret() {
  return process.env.GROWTH_ATTRIBUTION_SECRET
    || process.env.CRON_SECRET
    || process.env.LEAD_DASHBOARD_SECRET
    || '';
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'unknown';
}

const PROXY_OR_BOT_TIMEZONES = new Set([
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Chongqing',
  'Asia/Hong_Kong',
  'Asia/Ho_Chi_Minh',
  'Asia/Saigon',
  'Asia/Jakarta',
  'Asia/Bangkok',
  'Asia/Manila',
  'Europe/Moscow',
  'UTC',
  'Etc/UTC',
  'Etc/GMT',
]);

const AUTOMATED_COUNTRY_CODES = new Set([
  'SG', 'CN', 'HK', 'VN', 'ID', 'TH', 'KZ', 'UZ', 'RU', 'BY',
]);

const AUTOMATED_IP_PREFIX_RE = /^(?:4\.204\.|8\.(?:20[89]|21\d|22[0-3])\.|43\.17[0-5]\.|47\.(?:5\d|7[4-9]|[89]\d|1[01]\d|2[3-5]\d)\.|101\.(?:3[2-9]|4\d)\.|114\.119\.|119\.2[89]\.|129\.226\.|150\.(?:5|109)\.|159\.75\.|178\.90\.|213\.230\.|2a03:2880:)/i;

export function isLikelyAutomatedUserAgent(value: unknown) {
  const userAgent = String(value || '').toLowerCase();
  if (!userAgent) return true;
  return [
    'bot', 'crawler', 'spider', 'slurp', 'headless', 'lightpanda', 'lighthouse', 'phantomjs',
    'selenium', 'playwright', 'puppeteer', 'python-requests', 'python/', 'axios',
    'curl/', 'wget/', 'go-http-client', 'facebookexternalhit', 'meta-externalagent',
    'meta-externalfetcher', 'bingpreview', 'adsbot', 'mediapartners-google',
    'google-inspectiontool', 'bytespider', 'gptbot', 'claudebot', 'oai-searchbot',
    'perplexitybot', 'amazonbot', 'ccbot', 'petalbot', 'ahrefsbot', 'semrushbot',
    'applebot', 'yandexbot', 'baiduspider', 'dataprovider', 'screaming frog',
    'safelinks', 'mimecast', 'proofpoint', 'urlscan', 'virustotal', 'slackbot',
    'discordbot', 'whatsapp', 'linkedinbot', 'twitterbot', 'micromessenger',
    'undici', 'node-fetch', 'okhttp', 'postmanruntime',
  ].some((signal) => userAgent.includes(signal));
}

export function isLikelyProxyTimezone(value: unknown) {
  const tz = String(value || '').trim();
  return Boolean(tz && PROXY_OR_BOT_TIMEZONES.has(tz));
}

export function isLikelyProxyOrCrawlerIp(value: unknown) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  const normalized = raw.replace(/^::ffff:/i, '');
  if (normalized === '127.0.0.1' || normalized === '::1') return false;
  return AUTOMATED_IP_PREFIX_RE.test(normalized);
}

export function extractRequestIpCandidates(headers: Pick<Headers, 'get'>) {
  const candidates: string[] = [];
  const cfIp = headers.get('cf-connecting-ip');
  if (cfIp) candidates.push(cfIp.trim());
  const forwarded = headers.get('x-forwarded-for') || '';
  for (const part of forwarded.split(',')) {
    const trimmed = part.trim();
    if (trimmed && !candidates.includes(trimmed)) {
      candidates.push(trimmed);
    }
  }
  const realIp = headers.get('x-real-ip');
  if (realIp && !candidates.includes(realIp.trim())) {
    candidates.push(realIp.trim());
  }
  return candidates;
}

export function isLikelyAutomatedRequest(
  request: { headers: Pick<Headers, 'get'> },
  options?: { timezone?: unknown; classification?: unknown },
) {
  const userAgent = request.headers.get('user-agent') || '';
  if (isLikelyAutomatedUserAgent(userAgent)) {
    return { automated: true, reason: 'ua_bot' } as const;
  }

  const purpose = (
    request.headers.get('sec-purpose') ||
    request.headers.get('purpose') ||
    ''
  ).toLowerCase();
  if (purpose.includes('prefetch') || purpose.includes('preview')) {
    return { automated: true, reason: 'prefetch' } as const;
  }

  const ips = extractRequestIpCandidates(request.headers);
  if (ips.some((ip) => isLikelyProxyOrCrawlerIp(ip))) {
    return { automated: true, reason: 'proxy_or_cloud_ip' } as const;
  }

  const acceptLanguage = (request.headers.get('accept-language') || '').trim();
  const country = (
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-appengine-country') ||
    request.headers.get('x-vercel-ip-country') ||
    ''
  ).trim().toUpperCase();
  const hasGeoOrTimezoneRisk =
    Boolean(country && AUTOMATED_COUNTRY_CODES.has(country)) ||
    Boolean(options?.timezone && isLikelyProxyTimezone(options.timezone));

  const quality = String(options?.classification || '').trim();
  if (quality === 'Likely Bot') {
    return { automated: true, reason: 'suspicious_quality' } as const;
  }

  // Require corroborating browser anomaly before filtering non-NA countries/timezones
  if (hasGeoOrTimezoneRisk && (!acceptLanguage || quality === 'Suspicious')) {
    return { automated: true, reason: 'multi_signal_proxy_risk' } as const;
  }

  if (quality === 'Suspicious') {
    return { automated: true, reason: 'suspicious_quality' } as const;
  }

  return { automated: false, reason: 'clean' } as const;
}

function isAllowedTarget(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && ['fsidigital.ca', 'www.fsidigital.ca'].includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isCommercialDistributionTag(tagType: string) {
  const normalized = String(tagType || '').toLowerCase();
  return COMMERCIAL_TAG_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function buildEmailActionContext(tagType: string, recipientEmail: string, now = new Date()): GrowthActionContext {
  const secret = attributionSecret();
  const normalizedEmail = recipientEmail.trim().toLowerCase();
  const recipientId = secret
    ? createHmac('sha256', secret).update(normalizedEmail).digest('hex').slice(0, 24)
    : '';
  const campaign = slug(tagType);
  return {
    actionId: `act_email_${campaign}_${now.toISOString().slice(0, 10)}`,
    channel: 'email',
    campaign,
    recipientId,
  };
}

export function actionContextFromAttribution(value: unknown): GrowthActionContext | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Record<string, unknown>;
  const actionId = String(source.actionId || source.goActionId || '').trim().slice(0, 160);
  const channel = String(source.actionChannel || source.goChannel || '').trim().slice(0, 80);
  const campaign = String(source.actionCampaign || source.goCampaign || '').trim().slice(0, 120);
  const recipientId = String(source.actionRecipientId || source.goRecipientId || '').trim().slice(0, 80);
  if (!actionId || !channel || !campaign || !recipientId) return null;
  return { actionId, channel, campaign, recipientId };
}

export function createTrackedGrowthUrl(target: string, context: GrowthActionContext, issuedAt = new Date().toISOString()) {
  const secret = attributionSecret();
  const normalizedTarget = target.replace(/&amp;/g, '&');
  if (!secret || !isAllowedTarget(normalizedTarget) || /(?:\/unsubscribe|unsubscribe=)/i.test(normalizedTarget)) return target;
  const payload: LinkPayload = { version: 1, target: normalizedTarget, issuedAt, ...context };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fsidigital.ca').replace(/\/$/, '');
  return `${origin}/api/growth-os/click?t=${encodeURIComponent(`${encoded}.${signature}`)}`;
}

export function parseTrackedGrowthToken(token: string): LinkPayload | null {
  const secret = attributionSecret();
  const [encoded, signature, extra] = String(token || '').split('.');
  if (!secret || !encoded || !signature || extra) return null;
  const expected = createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!safeEqual(signature, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as LinkPayload;
    const issuedAt = new Date(payload.issuedAt).getTime();
    if (payload.version !== 1 || !payload.actionId || !payload.recipientId || !isAllowedTarget(payload.target)) return null;
    if (!Number.isFinite(issuedAt) || issuedAt > Date.now() + 5 * 60 * 1000 || issuedAt < Date.now() - 120 * 24 * 60 * 60 * 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

export function instrumentCommercialEmail(input: {
  html: string;
  text: string;
  to: string;
  tagType: string;
}) {
  if (!isCommercialDistributionTag(input.tagType) || !attributionSecret()) {
    return { ...input, context: null as GrowthActionContext | null };
  }
  const context = buildEmailActionContext(input.tagType, input.to);
  const transform = (target: string) => createTrackedGrowthUrl(target, context);
  const html = input.html.replace(
    /(href\s*=\s*["'])(https:\/\/(?:www\.)?fsidigital\.ca[^"']*)(["'])/gi,
    (_match, prefix, target, suffix) => `${prefix}${transform(target)}${suffix}`
  );
  const text = input.text.replace(
    /https:\/\/(?:www\.)?fsidigital\.ca[^\s<>"']+/gi,
    (target) => {
      const punctuation = target.match(/[),.;!?]+$/)?.[0] || '';
      const cleanTarget = punctuation ? target.slice(0, -punctuation.length) : target;
      return `${transform(cleanTarget)}${punctuation}`;
    }
  );
  return { ...input, html, text, context };
}

function parseMetadata(value: string) {
  try { return JSON.parse(value || '{}') as Record<string, unknown>; } catch { return {}; }
}

function parseEvent(row: string[]): GrowthActionEvent {
  return {
    eventId: row[0] || '',
    actionId: row[1] || '',
    channel: row[2] || '',
    campaign: row[3] || '',
    recipientId: row[4] || '',
    eventType: (row[5] || 'click') as GrowthActionEventType,
    occurredAt: row[6] || '',
    provider: row[7] || '',
    providerMessageId: row[8] || '',
    productId: row[9] || '',
    revenueUSD: Number(row[10] || 0),
    revenueCAD: Number(row[11] || 0),
    mrrUSD: Number(row[12] || 0),
    referenceId: row[13] || '',
    metadata: parseMetadata(row[14] || '{}'),
  };
}

type QueuedActionRow = { eventId: string; row: unknown[]; isCritical: boolean };
const ACTION_BATCH_WINDOW_MS = 3_500;
const ACTION_BATCH_MAX_ROWS = 50;
const ACTION_RETRY_COOLDOWN_MS = 35_000;
const MAX_ACTION_RETRY_QUEUE = 1_000;
let actionBatchRows: QueuedActionRow[] = [];
let actionBatchTimer: ReturnType<typeof setTimeout> | null = null;
const actionRetryQueue: QueuedActionRow[] = [];
let actionRetryBlockedUntil = 0;
let actionRetryTimer: ReturnType<typeof setTimeout> | null = null;
let actionDraining = false;

function isActionQuotaError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  const status = (err as any)?.code ?? (err as any)?.status ?? (err as any)?.response?.status;
  return status === 429 || status === 503 || /Quota exceeded|Resource has been exhausted|Write requests|rate limit/i.test(msg);
}

function scheduleActionRetryDrain() {
  if (actionRetryTimer || actionRetryQueue.length === 0) return;
  const delay = Math.max(500, actionRetryBlockedUntil - Date.now() + 250);
  actionRetryTimer = setTimeout(() => {
    actionRetryTimer = null;
    void drainActionRetryQueue();
  }, delay);
}

function enqueueActionRetry(items: QueuedActionRow[]) {
  for (const item of items) {
    if (actionRetryQueue.length >= MAX_ACTION_RETRY_QUEUE) {
      const idx = actionRetryQueue.findIndex((q) => !q.isCritical);
      if (idx !== -1) actionRetryQueue.splice(idx, 1);
      else if (!item.isCritical) continue;
      else actionRetryQueue.shift();
    }
    actionRetryQueue.push(item);
  }
  scheduleActionRetryDrain();
}

async function drainActionRetryQueue(): Promise<void> {
  if (actionDraining || actionRetryQueue.length === 0 || Date.now() < actionRetryBlockedUntil) {
    if (actionRetryQueue.length > 0) scheduleActionRetryDrain();
    return;
  }
  actionDraining = true;
  const chunk = actionRetryQueue.splice(0, ACTION_BATCH_MAX_ROWS);
  try {
    await appendOperationalRowsBatch('Growth Action Events', EVENT_HEADERS, chunk.map((c) => c.row));
  } catch (err: any) {
    if (isActionQuotaError(err)) {
      actionRetryBlockedUntil = Date.now() + ACTION_RETRY_COOLDOWN_MS;
    }
    actionRetryQueue.unshift(...chunk.slice(0, MAX_ACTION_RETRY_QUEUE - actionRetryQueue.length));
  } finally {
    actionDraining = false;
    if (actionRetryQueue.length > 0) scheduleActionRetryDrain();
  }
}

async function flushActionBatch(): Promise<void> {
  if (!actionBatchRows.length) return;
  const batch = actionBatchRows;
  actionBatchRows = [];
  if (Date.now() < actionRetryBlockedUntil) {
    enqueueActionRetry(batch);
    return;
  }
  try {
    await appendOperationalRowsBatch('Growth Action Events', EVENT_HEADERS, batch.map((b) => b.row));
  } catch (err: any) {
    if (isActionQuotaError(err)) {
      actionRetryBlockedUntil = Date.now() + ACTION_RETRY_COOLDOWN_MS;
    }
    enqueueActionRetry(batch);
  }
}

export async function recordGrowthActionEvent(input: Omit<GrowthActionEvent, 'eventId' | 'occurredAt'> & {
  eventId?: string;
  occurredAt?: string;
}) {
  if (!input.actionId) return null;
  const event: GrowthActionEvent = {
    ...input,
    eventId: input.eventId || randomUUID(),
    occurredAt: input.occurredAt || new Date().toISOString(),
  };
  if (hasOperationalRedis()) {
    try {
      return await persistRedisGrowthActionEvent(event);
    } catch (redisErr: any) {
      console.warn('⚠️ Operational Redis action event persist failed, falling back to Sheets:', redisErr?.message || redisErr);
    }
  }
  const shouldCheckHistoricalIds = Boolean(input.eventId) && event.eventType !== 'click';
  if (shouldCheckHistoricalIds && !knownEventIds) {
    try {
      const rows = await readOperationalRows('Growth Action Events', EVENT_HEADERS);
      const tail = rows.slice(-MAX_KNOWN_EVENT_IDS);
      knownEventIds = new Set(tail.map((row) => row[0]).filter(Boolean));
      const existing = rows.find((row) => row[0] === event.eventId);
      if (existing) return parseEvent(existing);
    } catch {
      knownEventIds = knownEventIds || new Set();
    }
  } else if (knownEventIds?.has(event.eventId)) {
    return event;
  }

  rememberKnownEventId(event.eventId);
  const row = [
    event.eventId,
    event.actionId,
    event.channel,
    event.campaign,
    event.recipientId,
    event.eventType,
    event.occurredAt,
    event.provider,
    event.providerMessageId,
    event.productId,
    event.revenueUSD,
    event.revenueCAD,
    event.mrrUSD,
    event.referenceId,
    JSON.stringify(event.metadata || {}),
  ];
  const isCritical = event.eventType !== 'click' && event.eventType !== 'checkout_started';

  if (isCritical && Date.now() >= actionRetryBlockedUntil) {
    try {
      await appendOperationalRow('Growth Action Events', EVENT_HEADERS, row);
      return event;
    } catch (err: any) {
      if (isActionQuotaError(err)) {
        actionRetryBlockedUntil = Date.now() + ACTION_RETRY_COOLDOWN_MS;
      }
      enqueueActionRetry([{ eventId: event.eventId, row, isCritical: true }]);
      return event;
    }
  }

  actionBatchRows.push({ eventId: event.eventId, row, isCritical });
  if (actionBatchRows.length >= ACTION_BATCH_MAX_ROWS) {
    if (actionBatchTimer) {
      clearTimeout(actionBatchTimer);
      actionBatchTimer = null;
    }
    void flushActionBatch();
  } else if (!actionBatchTimer) {
    actionBatchTimer = setTimeout(() => {
      actionBatchTimer = null;
      void flushActionBatch();
    }, ACTION_BATCH_WINDOW_MS);
  }
  return event;
}

export async function getGrowthActionEvents(options?: { sinceTimestamp?: string | number }) {
  const sinceMsRaw = options?.sinceTimestamp !== undefined ? new Date(options.sinceTimestamp).getTime() : NaN;
  const hasCutoff = Number.isFinite(sinceMsRaw);
  const sheetPromise = readOperationalRows('Growth Action Events', EVENT_HEADERS).then((rows) => {
    if (!hasCutoff) return rows.map(parseEvent);
    const filtered: GrowthActionEvent[] = [];
    for (const row of rows) {
      const occurredMs = new Date(row[6] || '').getTime();
      if (Number.isFinite(occurredMs) && occurredMs >= sinceMsRaw) {
        filtered.push(parseEvent(row));
      }
    }
    return filtered;
  });
  if (!hasOperationalRedis()) return sheetPromise;
  const [sheetEvents, redisEvents] = await Promise.all([
    sheetPromise,
    getRedisGrowthActionEvents<GrowthActionEvent>().catch((err) => {
      console.warn('⚠️ Operational Redis action events read failed:', err?.message || err);
      return [];
    }),
  ]);
  const merged = new Map<string, GrowthActionEvent>();
  for (const event of [...sheetEvents, ...redisEvents]) {
    if (hasCutoff) {
      const occurredMs = new Date(event.occurredAt || '').getTime();
      if (!Number.isFinite(occurredMs) || occurredMs < sinceMsRaw) continue;
    }
    if (event.eventId) merged.set(event.eventId, event);
  }
  return [...merged.values()].sort((left, right) =>
    new Date(left.occurredAt).getTime() - new Date(right.occurredAt).getTime()
  );
}
