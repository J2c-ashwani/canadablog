import { createHmac, timingSafeEqual } from 'crypto';
import { getGoogleSheetsClient } from '@/lib/google-sheets';
import { resolveIsolatedSpreadsheetId } from '@/lib/payments/sandbox-isolation';

const SHEET_TITLE = 'Email Events';
const HEADERS = [
  'Event ID',
  'Provider',
  'Provider Message ID',
  'Event Type',
  'Recipient',
  'Occurred At',
  'Received At',
];

export type DeliveryEvent = {
  eventId: string;
  provider: 'resend' | 'brevo';
  providerMessageId: string;
  eventType: string;
  recipient: string;
  occurredAt: string;
};

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

/** Verifies the standard Svix signature used by Resend webhooks. */
export function verifyResendWebhook(headers: Headers, rawBody: string): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return false;

  const id = headers.get('svix-id') || '';
  const timestamp = headers.get('svix-timestamp') || '';
  const signatureHeader = headers.get('svix-signature') || '';
  if (!id || !timestamp || !signatureHeader) return false;
  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds) || Math.abs(Date.now() / 1000 - timestampSeconds) > 5 * 60) return false;

  const encodedSecret = secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : secret;
  let signingKey: Buffer;
  try {
    signingKey = Buffer.from(encodedSecret, 'base64');
  } catch {
    return false;
  }
  const expected = createHmac('sha256', signingKey)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest('base64');

  return signatureHeader.split(' ').some((part) => {
    const [, signature] = part.split(',');
    return Boolean(signature) && safeEqual(signature, expected);
  });
}

export function normalizeResendDeliveryEvent(payload: any): DeliveryEvent | null {
  const data = payload?.data || {};
  const eventType = String(payload?.type || '');
  const eventId = String(payload?.created_at || data?.id || `${eventType}:${data?.email_id || ''}`);
  const recipientValue = Array.isArray(data?.to) ? data.to[0] : data?.to;
  const recipient = typeof recipientValue === 'string' ? recipientValue.toLowerCase() : '';
  const providerMessageId = String(data?.email_id || data?.id || '');
  if (!eventType || !providerMessageId) return null;

  return {
    eventId,
    provider: 'resend',
    providerMessageId,
    eventType,
    recipient,
    occurredAt: String(data?.created_at || payload?.created_at || new Date().toISOString()),
  };
}

async function ensureEmailEventsSheet(sheets: Awaited<ReturnType<typeof getGoogleSheetsClient>>, spreadsheetId: string) {
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties.title' });
  const exists = spreadsheet.data.sheets?.some((sheet: any) => sheet.properties?.title === SHEET_TITLE);
  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: [{ addSheet: { properties: { title: SHEET_TITLE } } }] },
    });
  }
  const current = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${SHEET_TITLE}!A1:G1` });
  if ((current.data.values?.[0] || []).join('|') !== HEADERS.join('|')) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${SHEET_TITLE}!A1:G1`,
      valueInputOption: 'RAW',
      requestBody: { values: [HEADERS] },
    });
  }
}

/** Appends an external provider event; a successful HTTP webhook is not enough. */
export async function persistDeliveryEvent(event: DeliveryEvent): Promise<void> {
  await persistDeliveryEvents([event]);
}

/** Persists a provider-authenticated batch with one dedupe read and one append. */
export async function persistDeliveryEvents(events: DeliveryEvent[]): Promise<number> {
  if (events.length === 0) return 0;
  const spreadsheetId = resolveIsolatedSpreadsheetId();
  const sheets = await getGoogleSheetsClient();
  await ensureEmailEventsSheet(sheets, spreadsheetId);

  const existing = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${SHEET_TITLE}!A2:A` });
  const existingIds = new Set((existing.data.values || []).map((row) => String(row[0] || '')).filter(Boolean));
  const pending = Array.from(new Map(events
    .filter((event) => event.eventId && !existingIds.has(event.eventId))
    .map((event) => [event.eventId, event])).values());
  if (pending.length === 0) return 0;

  const result = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEET_TITLE}!A:G`,
    valueInputOption: 'RAW',
    requestBody: { values: pending.map((event) => [
      event.eventId,
      event.provider,
      event.providerMessageId,
      event.eventType,
      event.recipient,
      event.occurredAt,
      new Date().toISOString(),
    ]) },
  });
  if ((result.data.updates?.updatedRows || 0) !== pending.length) {
    throw new Error('Email-event write was not confirmed by Google Sheets.');
  }
  return pending.length;
}

function mapBrevoEventType(raw: string): string | null {
  const ev = raw.toLowerCase().trim();
  if (ev === 'delivered') return 'email.delivered';
  if (ev === 'opened' || ev === 'unique_opened' || ev === 'uniqueopened') return 'email.opened';
  if (ev === 'click' || ev === 'clicks' || ev === 'unique_click' || ev === 'unique clicks') return 'email.clicked';
  if (
    ev === 'hard_bounce' ||
    ev === 'hardbounce' ||
    ev === 'hardbounces' ||
    ev === 'soft_bounce' ||
    ev === 'softbounce' ||
    ev === 'softbounces' ||
    ev === 'blocked' ||
    ev === 'invalid' ||
    ev === 'invalid_email'
  ) {
    return 'email.bounced';
  }
  if (ev === 'spam' || ev === 'complaint') return 'email.complained';
  if (ev === 'unsubscribed') return 'email.unsubscribed';
  return null;
}

export interface BrevoEventDetail {
  email: string;
  messageId: string;
  eventType: string;
  occurredAt: string;
  subject: string;
  tag: string;
}

export interface ProviderSendRecord {
  email: string;
  sentAt: string;
  subject: string;
  tag: string;
  messageId: string;
  provider: 'brevo' | 'resend';
}

export function normalizeBrevoEvent(payload: any): DeliveryEvent | null {
  const rawEvent = String(payload?.event || '');
  const eventType = mapBrevoEventType(rawEvent);
  const recipient = String(payload?.email || '').toLowerCase().trim();
  const messageId = String(payload?.messageId || payload?.['message-id'] || payload?.id || '');
  const dateRaw = payload?.date || (payload?.ts_event ? new Date(Number(payload.ts_event) * 1000).toISOString() : new Date().toISOString());
  if (!eventType || !recipient) return null;

  const normalizedId = `brevo:${recipient}:${messageId || 'nomsgid'}:${eventType}:${dateRaw}`;
  return {
    eventId: normalizedId,
    provider: 'brevo',
    providerMessageId: messageId,
    eventType,
    recipient,
    occurredAt: String(dateRaw),
  };
}

/**
 * Fetches rich Brevo event metadata (subject, tag, messageId, open/click count context)
 * directly from Brevo's SMTP statistics API so follow-up agents stay strictly relative
 * to the exact email thread each recipient opened or clicked.
 */
export async function fetchRecentBrevoEventDetails(limit = 100): Promise<BrevoEventDetail[]> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) return [];
  try {
    const safeLimit = Math.min(200, Math.max(10, Math.floor(limit)));
    const res = await fetch(
      `https://api.brevo.com/v3/smtp/statistics/events?limit=${safeLimit}&sort=desc`,
      { headers: { 'api-key': apiKey, accept: 'application/json' } }
    );
    if (!res.ok) return [];
    const data: any = await res.json();
    const events = Array.isArray(data?.events) ? data.events : [];
    const details: BrevoEventDetail[] = [];
    for (const ev of events) {
      const normalized = normalizeBrevoEvent(ev);
      if (!normalized) continue;
      details.push({
        email: normalized.recipient,
        messageId: normalized.providerMessageId,
        eventType: normalized.eventType,
        occurredAt: normalized.occurredAt,
        subject: String(ev?.subject || '').trim(),
        tag: String(ev?.tag || '').trim(),
      });
    }
    return details;
  } catch {
    return [];
  }
}

/**
 * Fetches recent outbound send history from Brevo (`requests` + `delivered`) and Resend
 * so cooldown/anti-spam guards verify actual provider deliveries regardless of Sheet cache state.
 */
export async function fetchRecentProviderSendHistory(limit = 200): Promise<ProviderSendRecord[]> {
  const out: ProviderSendRecord[] = [];
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();

  await Promise.all([
    (async () => {
      if (!brevoKey) return;
      try {
        const safeLimit = Math.min(200, Math.max(20, Math.floor(limit)));
        const res = await fetch(
          `https://api.brevo.com/v3/smtp/statistics/events?limit=${safeLimit}&sort=desc`,
          { headers: { 'api-key': brevoKey, accept: 'application/json' } }
        );
        if (!res.ok) return;
        const data: any = await res.json().catch(() => ({}));
        for (const ev of Array.isArray(data?.events) ? data.events : []) {
          const evType = String(ev?.event || '').toLowerCase().trim();
          if (evType !== 'requests' && evType !== 'delivered') continue;
          const email = String(ev?.email || '').toLowerCase().trim();
          const sentAt = String(ev?.date || '');
          if (!email || !sentAt) continue;
          out.push({
            email,
            sentAt,
            subject: String(ev?.subject || '').trim(),
            tag: String(ev?.tag || '').trim(),
            messageId: String(ev?.messageId || ev?.['message-id'] || ''),
            provider: 'brevo',
          });
        }
      } catch {}
    })(),
    (async () => {
      if (!resendKey) return;
      try {
        const safeLimit = Math.min(100, Math.max(10, Math.floor(limit)));
        const res = await fetch(
          `https://api.resend.com/emails?limit=${safeLimit}`,
          { headers: { Authorization: `Bearer ${resendKey}`, accept: 'application/json' } }
        );
        if (!res.ok) return;
        const data: any = await res.json().catch(() => ({}));
        for (const item of Array.isArray(data?.data) ? data.data : []) {
          if (String(item?.last_event || '').toLowerCase() === 'suppressed') continue;
          const recipients: string[] = Array.isArray(item?.to)
            ? item.to
            : typeof item?.to === 'string'
              ? [item.to]
              : [];
          const sentAt = String(item?.created_at || '');
          if (!sentAt || recipients.length === 0) continue;
          for (const rawTo of recipients) {
            const email = String(rawTo || '').toLowerCase().trim();
            if (!email) continue;
            out.push({
              email,
              sentAt,
              subject: String(item?.subject || '').trim(),
              tag: '',
              messageId: String(item?.id || ''),
              provider: 'resend',
            });
          }
        }
      } catch {}
    })(),
  ]);

  return out;
}

export async function fetchRecentBrevoEvents(limit = 100): Promise<DeliveryEvent[]> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) return [];
  try {
    const res = await fetch(`https://api.brevo.com/v3/smtp/statistics/events?limit=${Math.min(100, Math.max(10, limit))}`, {
      headers: { 'api-key': apiKey },
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    const rawEvents: any[] = Array.isArray(data?.events) ? data.events : [];
    return rawEvents.map(normalizeBrevoEvent).filter((e): e is DeliveryEvent => Boolean(e));
  } catch (err: any) {
    console.warn('Could not poll Brevo SMTP statistics events:', err?.message || err);
    return [];
  }
}
