import {
  instrumentCommercialEmail,
  recordGrowthActionEvent,
  type GrowthActionContext,
} from '@/lib/growth-os/action-attribution';
import { isSandboxEmailAllowed } from '@/lib/payments/sandbox-isolation';
import { createCheckoutPrefillToken } from '@/lib/auth/subscriber-tokens';

export function escapeHtml(value: string) {
  if (!value) return '';
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function extractEmailAddress(value?: string): string {
  if (!value) return '';
  const angleBracketMatch = value.match(/<\s*([^<>\s]+@[^<>\s]+)\s*>/);
  const candidate = (angleBracketMatch?.[1] || value).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : '';
}

/**
 * Permanent transport-level suppression list (Zero emails under any circumstance)
 */
export const GLOBAL_SUPPRESSED_EMAILS = new Set([
  'artit@egoblockchain.com',
]);

export const GLOBAL_SUPPRESSED_DOMAINS = [
  '@egoblockchain.com',
];

export function isPermanentlySuppressed(email?: string): boolean {
  if (!email) return false;
  const lower = email.toLowerCase().trim();
  if (GLOBAL_SUPPRESSED_EMAILS.has(lower)) return true;
  return GLOBAL_SUPPRESSED_DOMAINS.some(domain => lower.endsWith(domain));
}

const PLACEHOLDERS = new Set([
  'n/a', 'n/a.', 'not provided', 'not_provided', 'not-provided',
  'unknown', 'none', 'null', 'undefined', 'n/a province', 'na',
  'other', 'blank', 'not_specified', 'not specified', 'not established',
  'not applicable', 'tbd', 'tba', 'pending', 'your company', 'your enterprise',
  'your business', 'your organization', 'your startup', 'company name',
  'business name', 'general business', 'industry:', 'revenue:', 'province:',
  'country:', 'stage:', 'goal:', 'amount:', 'name:', 'email:', '-', '--', '?',
]);

/** Returns true when a lead profile value is empty or placeholder text such as "Not provided". */
export function isPlaceholderText(value?: string): boolean {
  if (!value) return true;
  const cleaned = value.trim();
  if (!cleaned) return true;
  const lower = cleaned.toLowerCase();
  return (
    PLACEHOLDERS.has(lower) ||
    lower.startsWith('n/a') ||
    lower.startsWith('not provided') ||
    lower.startsWith('not ')
  );
}

/** Returns trimmed plain text or an empty string when the input is missing or a placeholder. */
export function stripPlaceholderText(value?: string): string {
  if (isPlaceholderText(value)) return '';
  return String(value).replace(/:\s*$/, '').trim() || '';
}

export function getFirstName(name?: string): string {
  const cleaned = stripPlaceholderText(name);
  if (!cleaned) return 'Founder';
  const firstWord = cleaned.split(/\s+/)[0];
  if (isPlaceholderText(firstWord)) {
    return 'Founder';
  }
  return escapeHtml(firstWord);
}

export function cleanCompanyName(companyName?: string): string {
  const cleaned = stripPlaceholderText(companyName);
  return cleaned ? escapeHtml(cleaned) : '';
}

const US_STATE_MAP: Record<string, string> = {
  'al': 'Alabama', 'alabama': 'Alabama',
  'ak': 'Alaska', 'alaska': 'Alaska',
  'az': 'Arizona', 'arizona': 'Arizona',
  'ar': 'Arkansas', 'arkansas': 'Arkansas',
  'ca': 'California', 'california': 'California',
  'co': 'Colorado', 'colorado': 'Colorado',
  'ct': 'Connecticut', 'connecticut': 'Connecticut',
  'de': 'Delaware', 'delaware': 'Delaware',
  'fl': 'Florida', 'florida': 'Florida',
  'ga': 'Georgia', 'georgia': 'Georgia',
  'hi': 'Hawaii', 'hawaii': 'Hawaii',
  'id': 'Idaho', 'idaho': 'Idaho',
  'il': 'Illinois', 'illinois': 'Illinois',
  'in': 'Indiana', 'indiana': 'Indiana',
  'ia': 'Iowa', 'iowa': 'Iowa',
  'ks': 'Kansas', 'kansas': 'Kansas',
  'ky': 'Kentucky', 'kentucky': 'Kentucky',
  'la': 'Louisiana', 'louisiana': 'Louisiana',
  'me': 'Maine', 'maine': 'Maine',
  'md': 'Maryland', 'maryland': 'Maryland',
  'ma': 'Massachusetts', 'massachusetts': 'Massachusetts',
  'mi': 'Michigan', 'michigan': 'Michigan',
  'mn': 'Minnesota', 'minnesota': 'Minnesota',
  'ms': 'Mississippi', 'mississippi': 'Mississippi',
  'mo': 'Missouri', 'missouri': 'Missouri',
  'mt': 'Montana', 'montana': 'Montana',
  'ne': 'Nebraska', 'nebraska': 'Nebraska',
  'nv': 'Nevada', 'nevada': 'Nevada',
  'new-hampshire': 'New Hampshire', 'nh': 'New Hampshire', 'new hampshire': 'New Hampshire',
  'nj': 'New Jersey', 'new-jersey': 'New Jersey', 'new jersey': 'New Jersey',
  'nm': 'New Mexico', 'new-mexico': 'New Mexico', 'new mexico': 'New Mexico',
  'ny': 'New York', 'new-york': 'New York', 'new york': 'New York',
  'nc': 'North Carolina', 'new-carolina': 'North Carolina', 'north-carolina': 'North Carolina', 'north carolina': 'North Carolina',
  'nd': 'North Dakota', 'north-dakota': 'North Dakota', 'north dakota': 'North Dakota',
  'oh': 'Ohio', 'ohio': 'Ohio',
  'ok': 'Oklahoma', 'oklahoma': 'Oklahoma',
  'or': 'Oregon', 'oregon': 'Oregon',
  'pa': 'Pennsylvania', 'pennsylvania': 'Pennsylvania',
  'ri': 'Rhode Island', 'rhode-island': 'Rhode Island', 'rhode island': 'Rhode Island',
  'sc': 'South Carolina', 'south-carolina': 'South Carolina', 'south carolina': 'South Carolina',
  'sd': 'South Dakota', 'south-dakota': 'South Dakota', 'south dakota': 'South Dakota',
  'tn': 'Tennessee', 'tennessee': 'Tennessee',
  'tx': 'Texas', 'texas': 'Texas',
  'ut': 'Utah', 'utah': 'Utah',
  'vt': 'Vermont', 'vermont': 'Vermont',
  'va': 'Virginia', 'virginia': 'Virginia',
  'wa': 'Washington', 'washington': 'Washington',
  'wv': 'West Virginia', 'west-virginia': 'West Virginia', 'west virginia': 'West Virginia',
  'wi': 'Wisconsin', 'wisconsin': 'Wisconsin',
  'wy': 'Wyoming', 'wyoming': 'Wyoming',
  'dc': 'Washington, D.C.', 'district-of-columbia': 'Washington, D.C.', 'district of columbia': 'Washington, D.C.',
  'us': 'United States', 'usa': 'United States', 'united-states': 'United States', 'united states': 'United States'
};

const CA_PROVINCE_MAP: Record<string, string> = {
  'on': 'Ontario', 'ontario': 'Ontario',
  'ab': 'Alberta', 'alberta': 'Alberta',
  'bc': 'British Columbia', 'british-columbia': 'British Columbia', 'british columbia': 'British Columbia',
  'qc': 'Quebec', 'quebec': 'Quebec',
  'mb': 'Manitoba', 'manitoba': 'Manitoba',
  'sk': 'Saskatchewan', 'saskatchewan': 'Saskatchewan',
  'ns': 'Nova Scotia', 'nova-scotia': 'Nova Scotia', 'nova scotia': 'Nova Scotia',
  'nb': 'New Brunswick', 'new-brunswick': 'New Brunswick', 'new brunswick': 'New Brunswick',
  'nl': 'Newfoundland and Labrador', 'newfoundland-and-labrador': 'Newfoundland and Labrador', 'newfoundland': 'Newfoundland and Labrador',
  'pe': 'Prince Edward Island', 'pei': 'Prince Edward Island', 'prince-edward-island': 'Prince Edward Island', 'prince edward island': 'Prince Edward Island',
  'yt': 'Yukon', 'yukon': 'Yukon',
  'nt': 'Northwest Territories', 'northwest-territories': 'Northwest Territories', 'northwest territories': 'Northwest Territories',
  'nu': 'Nunavut', 'nunavut': 'Nunavut',
  'canada': 'Canada', 'federal': 'Canada', 'national': 'Canada', 'canada-wide': 'Canada'
};

export function isUSMarket(region?: string): boolean {
  if (!region) return false;
  const lower = region.trim().toLowerCase();
  // Direct country indicator
  if (lower === 'us' || lower === 'usa' || lower === 'united states' || lower === 'united states of america') {
    return true;
  }
  // Check if it's explicitly Canadian
  if (lower === 'ca' || lower === 'canada' || CA_PROVINCE_MAP[lower]) {
    return false;
  }
  return Boolean(US_STATE_MAP[lower]);
}

const INDUSTRY_LABEL_MAP: Record<string, string> = {
  'ai-ml': 'AI & ML',
  'ai_ml': 'AI & ML',
  'ai': 'AI & Automation',
  'saas': 'SaaS',
  'r&d': 'R&D',
  'r-d': 'R&D',
  'r_d': 'R&D',
  'rd': 'R&D',
  'it': 'IT',
  'b2b': 'B2B',
  'b2c': 'B2C',
  'cleantech': 'CleanTech',
  'clean-tech': 'CleanTech',
  'clean-energy': 'Clean Energy',
  'clean_energy': 'Clean Energy',
  'agtech': 'AgTech',
  'ag-tech': 'AgTech',
  'biotech': 'BioTech',
  'bio-tech': 'BioTech',
  'fintech': 'FinTech',
  'medtech': 'MedTech',
  'edtech': 'EdTech',
  'ecommerce': 'E-Commerce',
  'e-commerce': 'E-Commerce',
  'food-beverage': 'Food & Beverage',
  'food_beverage': 'Food & Beverage',
  'food & beverage': 'Food & Beverage',
  'food and beverage': 'Food & Beverage',
  'food &amp; beverage': 'Food & Beverage',
  'expansion_equipment': 'Equipment & Expansion',
  'equipment_machinery': 'Equipment & Machinery',
  'hiring_training': 'Hiring & Training',
  'export_market': 'Export & Market Expansion',
  'working_capital': 'Working Capital',
  'manufacturing': 'Manufacturing',
  'construction': 'Construction',
  'healthcare': 'Healthcare',
  'agriculture': 'Agriculture',
  'technology': 'Technology',
  'retail': 'Retail',
  'software': 'Software',
  'logistics': 'Logistics',
  'tourism': 'Tourism',
  'hospitality': 'Hospitality',
  'real-estate': 'Real Estate',
  'professional-services': 'Professional Services',
  'nonprofit': 'Non-Profit',
  'non-profit': 'Non-Profit',
};

function normalizeRegionCandidate(region?: string): string {
  return String(region || '')
    .trim()
    .toLowerCase()
    .replace(/,\s*(canada|usa|united states|us)$/i, '')
    .trim();
}

export function formatRegionPlain(region?: string): string {
  if (isPlaceholderText(region)) {
    return 'Canada';
  }
  const cleaned = String(region).trim();
  const normalized = normalizeRegionCandidate(cleaned);

  if (CA_PROVINCE_MAP[normalized]) return CA_PROVINCE_MAP[normalized];
  if (US_STATE_MAP[normalized]) return US_STATE_MAP[normalized];

  // Title-case hyphenated/underscored lowercase slugs such as "northern-ontario"
  if (/^[a-z0-9_-]+$/.test(cleaned) && (cleaned.includes('-') || cleaned.includes('_'))) {
    return cleaned
      .split(/[-_]+/)
      .filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  return cleaned.replace(/&amp;/gi, '&');
}

export function cleanRegionName(region?: string): string {
  return escapeHtml(formatRegionPlain(region));
}

export function formatIndustryPlain(industry?: string): string {
  if (isPlaceholderText(industry)) {
    return 'business';
  }
  const cleaned = String(industry).replace(/&amp;/gi, '&').trim();
  const lower = cleaned.toLowerCase();
  if (lower === 'general' || lower === 'general business') {
    return 'business';
  }
  if (INDUSTRY_LABEL_MAP[lower]) {
    return INDUSTRY_LABEL_MAP[lower];
  }
  if (/^[a-z0-9&/_-]+$/.test(lower)) {
    return lower
      .split(/[-_]+/)
      .filter(Boolean)
      .map(part => {
        if (INDUSTRY_LABEL_MAP[part]) return INDUSTRY_LABEL_MAP[part];
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(' ');
  }
  return cleaned;
}

export function cleanIndustryName(industry?: string): string {
  return escapeHtml(formatIndustryPlain(industry));
}

/** Extracts a clean brand/company label from scraped page titles for B2B outreach. */
export function sanitizeB2BCompanyName(rawName?: string, domain?: string): string {
  const fromDomain = () => {
    const host = String(domain || '').trim().toLowerCase().replace(/^www\./, '');
    const core = host.split('.')[0] || '';
    if (!core || core.length < 2) return '';
    return core.charAt(0).toUpperCase() + core.slice(1);
  };

  const cleanedRaw = stripPlaceholderText(rawName)
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanedRaw) return fromDomain();

  const segments = cleanedRaw
    .split(/\s*(?:\||—|–|::|:|\s-\s)\s*/)
    .map(s => s.trim())
    .filter(Boolean);

  const genericPageWords = /^(home|welcome|index|about|blog|pricing|reviews|contact|resource page|how it works|guides?|articles?)$/i;
  let candidate = segments[0] || cleanedRaw;

  // If the first segment is generic/long SEO title and the trailing segment looks like a short brand (e.g. "... - Apify")
  if (segments.length > 1) {
    const last = segments[segments.length - 1];
    if (
      genericPageWords.test(candidate) ||
      /scraper|how it works|best practices|guide|top \d+/i.test(candidate) ||
      (candidate.length > 36 && last.length >= 2 && last.length <= 28)
    ) {
      candidate = last;
    }
  }

  if (
    !candidate ||
    genericPageWords.test(candidate) ||
    candidate.length > 48 ||
    /scraper|link building|governance indicators/i.test(candidate)
  ) {
    return fromDomain();
  }

  return candidate;
}

/** Builds an unsubscribe URL that only ever carries a scoped unsub_v3_ token (never login_v3_). */
export function buildSafeUnsubscribeUrl(unsubscribeToken?: string): string {
  const token = String(unsubscribeToken || '').trim();
  if (token && token.startsWith('unsub_v3_')) {
    return `https://www.fsidigital.ca/subscribe/unsubscribe?token=${encodeURIComponent(token)}`;
  }
  return 'https://www.fsidigital.ca/subscribe/unsubscribe';
}

/** Builds a product or audit URL using a short-lived prefill_v1_ token without leaking login_v3_ or raw email=. */
export function buildSafeCheckoutUrl(
  path: string,
  email?: string,
  params?: Record<string, string | undefined>,
  ttlDays = 14
): string {
  const safePath = String(path || '').trim() || '/products/funding-match-report';
  const normalizedPath = safePath.startsWith('http')
    ? safePath
    : `https://www.fsidigital.ca${safePath.startsWith('/') ? safePath : `/${safePath}`}`;
  const url = new URL(normalizedPath);

  const cleanEmail = extractEmailAddress(email);
  if (cleanEmail) {
    const prefillToken = createCheckoutPrefillToken(cleanEmail, {
      ttlMs: ttlDays * 24 * 60 * 60 * 1000,
    });
    if (prefillToken) {
      url.searchParams.set('token', prefillToken);
    }
  }

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (key.toLowerCase() === 'email' || value === undefined || value === null) continue;
      const trimmed = String(value).trim();
      if (!trimmed) continue;
      url.searchParams.set(key, trimmed);
    }
  }

  return url.toString();
}

const ADMIN_EXEMPT_TAG_PREFIXES = [
  'founder-',
  'ceo-daily-',
  'security-alert',
  'system-alert',
  'growth-os-health',
  'growth-os-alert',
];

const ADMIN_EXEMPT_TAGS = new Set([
  'advertising-inquiry-alert',
  'advertising-order-admin-alert',
  'advertising-brief-admin-alert',
  'advertising-editorial-release-queue',
  'affiliate-application-admin',
  'partner-inquiry-admin-alert',
  'inbound-reply-forward',
]);

export function validateCustomerEmailContent({
  to,
  subject,
  html,
  text,
  tagType,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tagType: string;
}): { valid: boolean; reason?: string } {
  const normalizedTag = String(tagType || '').trim().toLowerCase();
  const isAdminTag =
    ADMIN_EXEMPT_TAGS.has(normalizedTag) ||
    ADMIN_EXEMPT_TAG_PREFIXES.some(prefix => normalizedTag.startsWith(prefix)) ||
    normalizedTag.includes('-admin');
  if (isAdminTag) {
    return { valid: true };
  }

  if (!String(subject || '').trim()) {
    return { valid: false, reason: 'Empty email subject' };
  }

  const htmlWithoutStyleOrScript = String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '');
  const visibleHtmlLines = htmlWithoutStyleOrScript
    .replace(/<[^>]+>/g, '')
    .replace(/^[ \t]+/gm, '');

  const combinedChecks: Array<[string, RegExp | string]> = [
    ['placeholder "Your Company"', /\bYour Company\b/],
    ['placeholder "Your Enterprise"', /\bYour Enterprise\b/],
    ['placeholder "Your Business"', /\bYour Business\b/],
    ['negative label "Not established"', /\bNot established\b/],
    ['negative label "Money lost by not applying"', /Money lost by not applying/i],
    ['negative label "TOTAL FUNDING LEFT UNCHECKED"', /TOTAL FUNDING LEFT UNCHECKED/i],
    ['placeholder label "UNKNOWN"', /\bUNKNOWN\b/],
    ['fabricated audit claim "personally audited your company"', /personally audited your company/i],
    ['fabricated custody notice "TEMPORARY CUSTODY HOLD"', /TEMPORARY CUSTODY HOLD/i],
    ['unhelpful table text "Depends on each program"', /Depends on each program/i],
    ['unhelpful table text "Check program-specific dates"', /Check program-specific dates/i],
    ['JS serialization leak [object Object]', '[object Object]'],
    ['unresolved undefined value', /\bundefined\b/],
    ['unresolved NaN value', /\bNaN\b/],
    ['login credential leaked in unsubscribe link', /\/subscribe\/unsubscribe\?token=login_v3_/i],
    ['raw email query param on checkout URL', /\/products\/[^"'\s>]+[?&]email=/i],
    ['login credential leaked in checkout URL', /\/products\/[^"'\s>]+[?&]token=login_v3_/i],
    ['empty emphasized tag in HTML', /<(?:strong|b|em)>\s*<\/(?:strong|b|em)>/i],
  ];

  const allContent = `${String(subject || '')}\n${String(html || '')}\n${String(text || '')}`;
  const visibleContent = `${String(subject || '')}\n${visibleHtmlLines}\n${String(text || '')}`;

  for (const [label, pattern] of combinedChecks) {
    const matches =
      typeof pattern === 'string'
        ? allContent.includes(pattern)
        : pattern.test(allContent);
    if (matches) {
      return { valid: false, reason: `Blocked customer email to ${to} [tag:${tagType}]: detected ${label}` };
    }
  }

  if (
    /\bfor +\.(?!\.)/.test(visibleContent) ||
    /\bfor {2,}\(/.test(visibleContent) ||
    /\bfor {2,}(?:is|almost|funding)/i.test(visibleContent)
  ) {
    return { valid: false, reason: `Blocked customer email to ${to} [tag:${tagType}]: empty interpolation gap in copy` };
  }

  // Raw Markdown bold leaked inside HTML body
  if (/\*\*[^*\n]{2,120}\*\*/.test(htmlWithoutStyleOrScript)) {
    return { valid: false, reason: `Blocked customer email to ${to} [tag:${tagType}]: raw Markdown **bold** detected inside HTML` };
  }

  // Raw HTML markup leaked into plain-text body
  if (text && /<(?:strong|em|div|p|span|a\s|table|tr|td|br\s*\/?)>/i.test(text)) {
    return { valid: false, reason: `Blocked customer email to ${to} [tag:${tagType}]: raw HTML tags leaked into plain text body` };
  }

  return { valid: true };
}

type BrevoSender = { email?: string; name?: string; active?: boolean };
let brevoSenderCache: { expiresAt: number; email: string; name: string } | null = null;
let brevoDomainRejectCache: { expiresAt: number; message: string } | null = null;

/** Resolves only a provider-confirmed active & authenticated domain sender; unverified domains fail closed so Brevo cannot rewrite From to @brevosend.com. */
async function resolveBrevoSender(apiKey: string, configuredFrom?: string) {
  if (brevoSenderCache && brevoSenderCache.expiresAt > Date.now()) return brevoSenderCache;
  if (process.env.ALLOW_UNAUTHENTICATED_BREVO !== 'true' && brevoDomainRejectCache && brevoDomainRejectCache.expiresAt > Date.now()) {
    throw new Error(brevoDomainRejectCache.message);
  }
  const configuredEmail = extractEmailAddress(configuredFrom);
  const [response, domainResponse] = await Promise.all([
    fetch('https://api.brevo.com/v3/senders', {
      headers: { 'api-key': apiKey, Accept: 'application/json' },
      cache: 'no-store',
    }),
    fetch('https://api.brevo.com/v3/senders/domains/fsidigital.ca', {
      headers: { 'api-key': apiKey, Accept: 'application/json' },
      cache: 'no-store',
    }),
  ]);
  const payload = await response.json().catch(() => ({})) as { senders?: BrevoSender[]; message?: string };
  const domainPayload = await domainResponse.json().catch(() => ({})) as { authenticated?: boolean; verified?: boolean; message?: string };
  if (!response.ok) throw new Error(payload.message || `Brevo sender lookup failed with HTTP ${response.status}.`);
  if (process.env.ALLOW_UNAUTHENTICATED_BREVO !== 'true' && (!domainPayload.authenticated || !domainPayload.verified)) {
    const message = domainPayload.message || 'Brevo sending domain fsidigital.ca is not provider-authenticated/verified.';
    brevoDomainRejectCache = { expiresAt: Date.now() + 10 * 60 * 1000, message };
    throw new Error(message);
  }

  const activeSenders = (payload.senders || []).filter((sender) => sender.active && extractEmailAddress(sender.email));
  const configuredMatch = activeSenders.find((sender) => extractEmailAddress(sender.email) === configuredEmail);
  const domainMatch = activeSenders.find((sender) => extractEmailAddress(sender.email).endsWith('@fsidigital.ca'));
  const sender = configuredMatch || domainMatch;
  const email = extractEmailAddress(sender?.email);
  if (!email) throw new Error('Brevo has no active FSI Digital sender.');
  brevoSenderCache = {
    expiresAt: Date.now() + 15 * 60 * 1000,
    email,
    name: process.env.BREVO_FROM_NAME || sender?.name || 'Ashwani K',
  };
  return brevoSenderCache;
}

async function sendViaBrevo({
  to,
  subject,
  html,
  text,
  tagType,
  from
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tagType: string;
  from?: string;
}): Promise<{ success: boolean; error?: string; skipped?: boolean; provider?: string; providerMessageId?: string }> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { success: false, skipped: true };
  const replyToEmail = process.env.BREVO_REPLY_TO_EMAIL || 'ashwani@fsidigital.ca';

  try {
    const sender = await resolveBrevoSender(
      apiKey,
      process.env.BREVO_FROM_EMAIL || from || process.env.RESEND_FROM_EMAIL
    );
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: sender.name, email: sender.email },
        to: [{ email: to }],
        replyTo: { email: replyToEmail, name: sender.name },
        subject,
        htmlContent: html,
        textContent: text,
        tags: [tagType],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn(`Brevo email failed [${tagType}]: ${errorText}`);
      return { success: false, error: errorText };
    }

    const payload = await response.json().catch(() => ({})) as { messageId?: string };
    if (!payload.messageId) return { success: false, error: 'Brevo accepted the request without a message ID.' };
    console.log(`✉️ Email accepted by Brevo [${tagType}] [provider:${payload.messageId}]`);
    return { success: true, provider: 'brevo', providerMessageId: payload.messageId };
  } catch (error) {
    console.warn(`Brevo email exception [${tagType}]: ${error}`);
    return { success: false, error: String(error) };
  }
}

async function sendViaResend({
  to,
  subject,
  html,
  text,
  tagType,
  companyName,
  from
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tagType: string;
  companyName?: string;
  from?: string;
}): Promise<{ success: boolean; error?: string; skipped?: boolean; provider?: string; providerMessageId?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = from || process.env.RESEND_FROM_EMAIL || 'Ashwani K <ashwani@funding.fsidigital.ca>';
  const replyToEmail = process.env.RESEND_REPLY_TO_EMAIL || 'ashwani@fsidigital.ca';

  if (!apiKey) {
    console.warn(`Resend email skipped [${tagType}] — RESEND_API_KEY is not set.`);
    return { success: false, skipped: true };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        reply_to: replyToEmail,
        subject,
        html,
        text,
        tags: [
          { name: 'type', value: tagType },
          { name: 'company', value: (cleanCompanyName(companyName) || 'Unknown').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 50) },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Resend email failed [${tagType}]:`, errorText);
      return { success: false, error: errorText };
    }

    const payload = await response.json().catch(() => ({})) as { id?: string };
    if (!payload.id) return { success: false, error: 'Resend accepted the request without a message ID.' };
    console.log(`✉️ Email accepted by Resend [${tagType}] [provider:${payload.id}]`);
    return { success: true, provider: 'resend', providerMessageId: payload.id };
  } catch (error) {
    console.error(`Resend email exception [${tagType}]:`, error);
    return { success: false, error: String(error) };
  }
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  tagType,
  companyName,
  from,
  forceResend = false,
  preferProvider,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tagType: string;
  companyName?: string;
  from?: string;
  forceResend?: boolean;
  preferProvider?: 'resend' | 'brevo';
}): Promise<{ success: boolean; error?: string; skipped?: boolean; provider?: string; providerMessageId?: string; actionId?: string }> {
  // Transport-level permanent suppression guard
  const targetEmail = extractEmailAddress(to) || to.toLowerCase().trim();
  if (!isSandboxEmailAllowed(targetEmail)) {
    const error = `[Sandbox Isolation] Blocked outbound email to non-test recipient "${targetEmail}" [tag:${tagType}] while PAYPAL_ENV=sandbox.`;
    console.warn(`🛑 ${error}`);
    return { success: false, skipped: true, error };
  }
  if (isPermanentlySuppressed(targetEmail)) {
    console.warn(`🛑 [SUPPRESSION] Permanently blocked outbound email to ${targetEmail} [tag:${tagType}]`);
    return { success: false, skipped: true, error: 'Recipient is permanently suppressed (DO NOT CONTACT).' };
  }

  const qualityCheck = validateCustomerEmailContent({
    to: targetEmail,
    subject,
    html,
    text,
    tagType,
  });
  if (!qualityCheck.valid) {
    console.error(`🛑 [EMAIL QUALITY GUARD] ${qualityCheck.reason}`);
    return { success: false, skipped: true, error: qualityCheck.reason };
  }

  // Check for global mock (used to compile previews in Next.js ESM context)
  if (typeof global !== "undefined" && (global as any).mockSendEmailActive) {
    if ((global as any).mockSendEmailCallback) {
      try {
        (global as any).mockSendEmailCallback({ to, subject, html, text, tagType, companyName, from });
      } catch (e) {
        console.error("Error in mockSendEmailCallback:", e);
      }
    }
    return { success: true, provider: 'mock' };
  }

  const instrumented = instrumentCommercialEmail({ html, text, to, tagType });
  const persistAcceptance = async (
    result: { success: boolean; provider?: string; providerMessageId?: string },
    context: GrowthActionContext | null
  ) => {
    if (!result.success || !result.providerMessageId || !context) return;
    await recordGrowthActionEvent({
      eventId: `accepted:${result.provider}:${result.providerMessageId}`,
      ...context,
      eventType: 'provider_accepted',
      provider: result.provider || '',
      providerMessageId: result.providerMessageId,
      productId: '',
      revenueUSD: 0,
      revenueCAD: 0,
      mrrUSD: 0,
      referenceId: result.providerMessageId,
      metadata: { tagType },
    }).catch((error) => console.error('Commercial email acceptance attribution could not be persisted:', error));
  };

  // 1. OPTIONAL: Only use Brevo if explicitly requested (Resend remains the verified default)
  const shouldPreferBrevo = preferProvider === 'brevo';
  if (shouldPreferBrevo && process.env.BREVO_API_KEY && !forceResend) {
    const brevoResult = await sendViaBrevo({
      to,
      subject,
      html: instrumented.html,
      text: instrumented.text,
      tagType,
      from,
    });
    if (brevoResult.success) {
      await persistAcceptance(brevoResult, instrumented.context);
      return { ...brevoResult, actionId: instrumented.context?.actionId };
    }
    console.log('🔄 Brevo send deferred/failed. Falling back to Resend.');
  }

  // 2. PRIMARY: Try Resend (Clean, unbranded, professional signature for client acquisition)
  const resendResult = await sendViaResend({
    to,
    subject,
    html: instrumented.html,
    text: instrumented.text,
    tagType,
    companyName,
    from,
  });
  if (resendResult.success) {
    await persistAcceptance(resendResult, instrumented.context);
    return { ...resendResult, actionId: instrumented.context?.actionId };
  }

  // 3. FALLBACK: If Resend fails, skipped, or daily quota (100) is reached -> Failover to Brevo
  if (process.env.BREVO_API_KEY && !shouldPreferBrevo) {
    console.log('🔄 Resend skipped/error encountered. Attempting authenticated Brevo fallback.');
    const brevoResult = await sendViaBrevo({
      to,
      subject,
      html: instrumented.html,
      text: instrumented.text,
      tagType,
      from,
    });
    if (brevoResult.success) {
      await persistAcceptance(brevoResult, instrumented.context);
      return { ...brevoResult, actionId: instrumented.context?.actionId };
    }
  }

  // Resend and Brevo are the only active production providers. Do not turn an
  // inactive third-party credential into a false delivery attempt.
  return {
    success: false,
    skipped: Boolean(resendResult.skipped),
    error: resendResult.error || 'Resend and Brevo could not accept the message.',
  };
}
