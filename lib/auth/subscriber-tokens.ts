import crypto from 'crypto';

const LOGIN_PREFIX = 'login_v3_';
const UNSUBSCRIBE_PREFIX = 'unsub_v3_';
const PREFILL_PREFIX = 'prefill_v1_';

export function createLoginToken() {
  return `${LOGIN_PREFIX}${crypto.randomBytes(32).toString('base64url')}`;
}

export function createUnsubscribeToken() {
  return `${UNSUBSCRIBE_PREFIX}${crypto.randomBytes(32).toString('base64url')}`;
}

export function isLoginToken(candidate: unknown, expected: unknown) {
  return typeof candidate === 'string' && typeof expected === 'string' &&
    candidate.startsWith(LOGIN_PREFIX) && expected.startsWith(LOGIN_PREFIX) &&
    candidate.length === expected.length && crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

export function isUnsubscribeToken(candidate: unknown, expected: unknown) {
  return typeof candidate === 'string' && typeof expected === 'string' &&
    candidate.startsWith(UNSUBSCRIBE_PREFIX) && expected.startsWith(UNSUBSCRIBE_PREFIX) &&
    candidate.length === expected.length && crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

type CheckoutPrefillPayload = {
  v: 1;
  purpose: 'checkout_prefill';
  rid: string;
  exp: number;
};

function resolvePrefillSecret(override?: string) {
  return (
    override ||
    process.env.GROWTH_ATTRIBUTION_SECRET ||
    process.env.CRON_SECRET ||
    process.env.LEAD_DASHBOARD_SECRET ||
    ''
  );
}

export function deriveCheckoutPrefillDigest(email: string, secretOverride?: string): string {
  const secret = resolvePrefillSecret(secretOverride);
  const normalized = String(email || '').trim().toLowerCase();
  if (!secret || !normalized) return '';
  return crypto.createHmac('sha256', secret).update(`checkout_prefill:${normalized}`).digest('hex').slice(0, 32);
}

/**
 * Issues a time-limited, read-only, non-PII HMAC token strictly scoped to
 * `/api/products/checkout-profile` form prefill. Never embeds raw or base64 email
 * in URLs and never grants account, restore, cancellation, or dashboard access.
 */
export function createCheckoutPrefillToken(
  email: string,
  options?: { ttlMs?: number; expiresAtMs?: number; nowMs?: number; secret?: string }
): string {
  const secret = resolvePrefillSecret(options?.secret);
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!secret || !normalizedEmail || !normalizedEmail.includes('@')) return '';

  const nowMs = typeof options?.nowMs === 'number' && Number.isFinite(options.nowMs) ? options.nowMs : Date.now();
  const exp =
    typeof options?.expiresAtMs === 'number' && Number.isFinite(options.expiresAtMs)
      ? options.expiresAtMs
      : nowMs + (options?.ttlMs ?? 24 * 60 * 60 * 1000);

  const payload: CheckoutPrefillPayload = {
    v: 1,
    purpose: 'checkout_prefill',
    rid: deriveCheckoutPrefillDigest(normalizedEmail, secret),
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${PREFILL_PREFIX}${encoded}.${sig}`;
}

export function verifyCheckoutPrefillToken(
  candidate: unknown,
  options?: { nowMs?: number; secret?: string }
): { rid: string; exp: number } | null {
  const secret = resolvePrefillSecret(options?.secret);
  if (!secret || typeof candidate !== 'string' || !candidate.startsWith(PREFILL_PREFIX)) {
    return null;
  }
  const raw = candidate.slice(PREFILL_PREFIX.length);
  const parts = raw.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [encoded, signature] = parts;

  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as CheckoutPrefillPayload;
    const nowMs = typeof options?.nowMs === 'number' && Number.isFinite(options.nowMs) ? options.nowMs : Date.now();
    if (
      parsed?.v !== 1 ||
      parsed?.purpose !== 'checkout_prefill' ||
      typeof parsed.rid !== 'string' ||
      !/^[a-f0-9]{32}$/.test(parsed.rid) ||
      typeof parsed.exp !== 'number' ||
      !Number.isFinite(parsed.exp) ||
      nowMs > parsed.exp
    ) {
      return null;
    }
    return { rid: parsed.rid, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function matchesCheckoutPrefillDigest(
  rid: string,
  subscriberEmail: unknown,
  secretOverride?: string
): boolean {
  if (typeof subscriberEmail !== 'string' || !subscriberEmail.includes('@')) return false;
  const candidate = deriveCheckoutPrefillDigest(subscriberEmail, secretOverride);
  if (!candidate || candidate.length !== rid.length) return false;
  return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(rid));
}
