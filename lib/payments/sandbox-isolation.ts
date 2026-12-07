/**
 * Hard runtime firewall isolating PayPal Sandbox execution from
 * production Google Sheets ledgers, customer lists, Redis keys, PayPal credentials, and live emails.
 */

const KNOWN_PRODUCTION_SPREADSHEET_ID = '1GAt0DTPzPAQXI9j4JwtlFLhLw4fTzf2XmMHttytu9To';
const KNOWN_PRODUCTION_PAYPAL_WEBHOOK_ID = '4G9066876H0231258';

export function isPayPalSandboxMode(): boolean {
  return String(process.env.PAYPAL_ENV || '').trim().toLowerCase() === 'sandbox';
}

export function resolveOptionalIsolatedSpreadsheetId(): string | null {
  const configured = (process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '').trim();
  if (!isPayPalSandboxMode()) {
    return configured || null;
  }

  const sandboxSheetId = (process.env.SANDBOX_GOOGLE_SHEET_ID || '').trim();
  if (!sandboxSheetId) {
    throw new Error(
      '[Sandbox Isolation] PAYPAL_ENV=sandbox requires SANDBOX_GOOGLE_SHEET_ID so sandbox transactions cannot touch production records.'
    );
  }
  if (
    sandboxSheetId === KNOWN_PRODUCTION_SPREADSHEET_ID ||
    (configured && sandboxSheetId === configured)
  ) {
    throw new Error(
      '[Sandbox Isolation] SANDBOX_GOOGLE_SHEET_ID must be a dedicated test workbook distinct from production GOOGLE_SHEET_ID.'
    );
  }
  return sandboxSheetId;
}

export function resolveIsolatedSpreadsheetId(): string {
  const resolved = resolveOptionalIsolatedSpreadsheetId();
  if (!resolved) {
    throw new Error('GOOGLE_SHEET_ID environment variable is missing');
  }
  return resolved;
}

export function resolvePayPalServerCredentials(): { clientId: string; clientSecret: string } {
  if (!isPayPalSandboxMode()) {
    const clientId = (process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '').trim();
    const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
    if (!clientId || !clientSecret) {
      throw new Error('PayPal checkout is not available right now.');
    }
    return { clientId, clientSecret };
  }

  const sandboxClientId = (
    process.env.PAYPAL_SANDBOX_CLIENT_ID ||
    process.env.NEXT_PUBLIC_PAYPAL_SANDBOX_CLIENT_ID ||
    ''
  ).trim();
  const sandboxSecret = (process.env.PAYPAL_SANDBOX_CLIENT_SECRET || '').trim();

  if (!sandboxClientId || !sandboxSecret) {
    throw new Error(
      '[Sandbox Isolation] PAYPAL_ENV=sandbox requires PAYPAL_SANDBOX_CLIENT_ID and PAYPAL_SANDBOX_CLIENT_SECRET (live PayPal credentials are never reused).'
    );
  }

  const prodClientIds = new Set(
    [process.env.PAYPAL_CLIENT_ID, process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID]
      .map((v) => String(v || '').trim())
      .filter(Boolean)
  );
  const prodSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();

  if (prodClientIds.has(sandboxClientId) || (prodSecret && sandboxSecret === prodSecret)) {
    throw new Error(
      '[Sandbox Isolation] Sandbox PayPal credentials must not match production PayPal credentials.'
    );
  }

  return { clientId: sandboxClientId, clientSecret: sandboxSecret };
}

export function resolvePayPalWebhookId(): string {
  if (!isPayPalSandboxMode()) {
    return (process.env.PAYPAL_WEBHOOK_ID || '').trim();
  }

  const sandboxWebhookId = (process.env.PAYPAL_SANDBOX_WEBHOOK_ID || '').trim();
  const prodWebhookId = (process.env.PAYPAL_WEBHOOK_ID || '').trim();
  if (!sandboxWebhookId) {
    throw new Error(
      '[Sandbox Isolation] PAYPAL_ENV=sandbox requires PAYPAL_SANDBOX_WEBHOOK_ID.'
    );
  }
  if (
    sandboxWebhookId === KNOWN_PRODUCTION_PAYPAL_WEBHOOK_ID ||
    (prodWebhookId && sandboxWebhookId === prodWebhookId)
  ) {
    throw new Error(
      '[Sandbox Isolation] PAYPAL_SANDBOX_WEBHOOK_ID must be distinct from the production PayPal webhook ID.'
    );
  }
  return sandboxWebhookId;
}

export function isSandboxEmailAllowed(recipientEmail: string): boolean {
  if (!isPayPalSandboxMode()) return true;

  const clean = recipientEmail.trim().toLowerCase();
  const explicitAllow = (process.env.SANDBOX_TEST_RECIPIENT_EMAIL || '').trim().toLowerCase();
  return Boolean(
    (explicitAllow && clean === explicitAllow) ||
      clean.endsWith('@resend.dev') ||
      clean.endsWith('@sandbox.fsidigital.ca') ||
      clean.endsWith('.test') ||
      clean.endsWith('@example.com') ||
      clean.endsWith('.example.com')
  );
}

export function assertSandboxEmailAllowed(recipientEmail: string): void {
  if (!isSandboxEmailAllowed(recipientEmail)) {
    throw new Error(
      `[Sandbox Isolation] Refusing to send email to non-test recipient "${recipientEmail.trim().toLowerCase()}" while PAYPAL_ENV=sandbox.`
    );
  }
}

export function getIsolatedRedisKeyPrefix(basePrefix = 'fsi:growthos:v1'): string {
  if (!isPayPalSandboxMode()) return basePrefix;
  return basePrefix.startsWith('fsi:sandbox:')
    ? basePrefix
    : `fsi:sandbox:${basePrefix.replace(/^fsi:/, '')}`;
}
