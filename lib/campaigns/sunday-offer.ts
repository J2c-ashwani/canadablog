import crypto from 'node:crypto';
import {
  cleanCompanyName,
  cleanIndustryName,
  cleanRegionName,
  getFirstName,
  stripPlaceholderText,
} from '@/lib/emails/mailer';
import {
  getLatestCommercialTouchMs,
  hasRecentCommercialProviderAcceptance,
  isTestOrInternalContact,
  parseCommercialActivity,
} from '@/lib/leads/commercial-eligibility';
import { CASL_SENDER_IDENTITY } from '@/lib/leads/casl-consent';
import type { SubscriberProfile } from '@/lib/leads/SubscriberRepository';
import {
  SUNDAY_PROMO_CODE,
  SUNDAY_PROMO_EXPIRES_AT_ISO,
  SUNDAY_PROMO_EXPIRES_LABEL,
  SUNDAY_PROMO_PRICE_USD,
  SUNDAY_PROMO_REGULAR_PRICE_USD,
} from '@/lib/products/sunday-promo';

export const SUNDAY_CAMPAIGN_ID = 'sunday_funding_special_2026_12_13';
export const SUNDAY_CAMPAIGN_TAG = 'sunday-funding-special-2026-12-13';
export const SUNDAY_PREFILL_EXPIRES_AT_MS =
  Date.parse(SUNDAY_PROMO_EXPIRES_AT_ISO) + 12 * 60 * 60 * 1000;
export const CASL_POSTAL_ADDRESS =
  process.env.CASL_PHYSICAL_ADDRESS?.trim() || CASL_SENDER_IDENTITY.physicalAddress;
export const CHECKOUT_SUPPORT_LINE =
  'If you face any issue with checkout or payment, simply reply to this email or email ashwani@fsidigital.ca — we would be happy to help.';

export type SubjectVariant = 'A' | 'B' | 'C';
export type TimezoneBucket = 'AT' | 'ET' | 'CT' | 'MT' | 'PT';

export const TIMEZONE_WINDOW_UTC: Record<
  TimezoneBucket,
  { label: string; startUtc: string; endPreferredUtc: string; localStartLabel: string }
> = {
  AT: {
    label: 'Atlantic / Newfoundland',
    startUtc: '2026-12-13T13:00:00.000Z',
    endPreferredUtc: '2026-12-13T15:00:00.000Z',
    localStartLabel: '9:00 AM–11:00 AM AST',
  },
  ET: {
    label: 'Eastern Time',
    startUtc: '2026-12-13T14:00:00.000Z',
    endPreferredUtc: '2026-12-13T16:00:00.000Z',
    localStartLabel: '9:00 AM–11:00 AM EST',
  },
  CT: {
    label: 'Central Time',
    startUtc: '2026-12-13T15:00:00.000Z',
    endPreferredUtc: '2026-12-13T17:00:00.000Z',
    localStartLabel: '9:00 AM–11:00 AM CST',
  },
  MT: {
    label: 'Mountain Time',
    startUtc: '2026-12-13T16:00:00.000Z',
    endPreferredUtc: '2026-12-13T18:00:00.000Z',
    localStartLabel: '9:00 AM–11:00 AM MST',
  },
  PT: {
    label: 'Pacific Time',
    startUtc: '2026-12-13T17:00:00.000Z',
    endPreferredUtc: '2026-12-13T19:00:00.000Z',
    localStartLabel: '9:00 AM–11:00 AM PST',
  },
};

const AT_REGIONS = new Set(['nb', 'ns', 'pe', 'pei', 'nl', 'nf', 'new brunswick', 'nova scotia', 'prince edward island', 'newfoundland', 'newfoundland and labrador']);
const CT_REGIONS = new Set(['mb', 'sk', 'manitoba', 'saskatchewan', 'il', 'tx', 'mn', 'wi', 'ia', 'mo', 'la', 'ar', 'tn', 'al', 'ms', 'ok', 'ks', 'ne', 'sd', 'nd', 'illinois', 'texas', 'minnesota', 'wisconsin', 'iowa', 'missouri', 'louisiana', 'tennessee', 'alabama']);
const MT_REGIONS = new Set(['ab', 'nt', 'nu', 'alberta', 'northwest territories', 'nunavut', 'co', 'az', 'ut', 'nm', 'wy', 'mt', 'id', 'colorado', 'arizona', 'utah', 'new mexico', 'wyoming', 'montana', 'idaho']);
const PT_REGIONS = new Set(['bc', 'yt', 'british columbia', 'yukon', 'ca', 'wa', 'or', 'nv', 'california', 'washington', 'oregon', 'nevada']);

const B2B_PARTNER_KEYWORD_RE =
  /(grant-x|grantx|innosight|modernmarks|modern\s*marks|solid\s*capital|accelerator|venture\s*partner|incubat|techstars|fi\.co|rsmcanada|northernenergycapital|innovatecalgary|builder-capitals|inventiv\.org|ca\.linkedin|lead\s*buyer|publishing|sponsor(?:ed)?|backlink|guest\s*post|norman|muhammad|join2campus|best\s*version\s*media)/i;

const PLACEHOLDER_VALUE_RE =
  /^(n\/a|na|none|null|undefined|not provided|unknown|founder|member|subscriber|other|general|business|company|your business|-|--)$/i;

const EMAIL_SYNTAX_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EligibilityContext {
  partnerEmails: Set<string>;
  buyerEmails: Set<string>;
  suppressedEmails: Set<string>;
  quarantinedEmails: Set<string>;
  deadMxDomains?: Set<string>;
  alreadySentEmails?: Set<string>;
  openedOrClickedEmails?: Set<string>;
  cooldownHours?: number;
}

export type ExclusionReason =
  | 'invalid_email'
  | 'unsubscribed'
  | 'test_or_internal'
  | 'existing_buyer'
  | 'b2b_or_partner'
  | 'quarantined_bot'
  | 'bounced_or_suppressed'
  | 'invalid_mx_domain'
  | 'casl_consent_expired_or_missing'
  | 'recent_48h_contact'
  | 'already_sent_campaign';

export interface EvaluatedCampaignLead {
  email: string;
  eligible: boolean;
  exclusionReason?: ExclusionReason;
  consentType?: 'EXPRESS' | 'IMPLIED_6M';
  timezoneBucket: TimezoneBucket;
  priorityScore: number;
  subscriber: SubscriberProfile;
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&#0*39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function cleanOptionalText(raw: unknown): string {
  const cleaned = decodeHtmlEntities(stripPlaceholderText(typeof raw === 'string' ? raw.trim() : ''));
  if (!cleaned || PLACEHOLDER_VALUE_RE.test(cleaned)) return '';
  return cleaned;
}

export function assignSubjectVariant(email: string, forcedVariant?: SubjectVariant): SubjectVariant {
  if (forcedVariant) return forcedVariant;
  const hash = crypto.createHash('sha256').update(email.trim().toLowerCase()).digest();
  const bucket = hash.readUInt32BE(0) % 100;
  if (bucket < 40) return 'A';
  if (bucket < 70) return 'B';
  return 'C';
}

export function getTimezoneBucketForSubscriber(sub: SubscriberProfile): TimezoneBucket {
  const raw = String(sub.region || '').trim().toLowerCase();
  if (!raw) return 'ET';
  if (AT_REGIONS.has(raw)) return 'AT';
  if (PT_REGIONS.has(raw)) return 'PT';
  if (MT_REGIONS.has(raw)) return 'MT';
  if (CT_REGIONS.has(raw)) return 'CT';
  return 'ET';
}

export function isWindowOpenForBucket(bucket: TimezoneBucket, nowMs = Date.now()): boolean {
  const expiresMs = Date.parse(SUNDAY_PROMO_EXPIRES_AT_ISO);
  if (nowMs > expiresMs) return false;
  const startMs = Date.parse(TIMEZONE_WINDOW_UTC[bucket].startUtc);
  return nowMs >= startMs;
}

export function evaluateSundayCampaignEligibility(
  sub: SubscriberProfile,
  context: EligibilityContext,
  nowMs = Date.now()
): EvaluatedCampaignLead {
  const email = String(sub.email || '').trim().toLowerCase();
  const timezoneBucket = getTimezoneBucketForSubscriber(sub);
  const exclude = (exclusionReason: ExclusionReason): EvaluatedCampaignLead => ({
    email,
    eligible: false,
    exclusionReason,
    timezoneBucket,
    priorityScore: 0,
    subscriber: sub,
  });

  if (!email || !EMAIL_SYNTAX_RE.test(email)) {
    return exclude('invalid_email');
  }

  const activity = parseCommercialActivity(sub.leadActivity);
  if (
    sub.isSubscribed === false ||
    activity.unsubscribed === true ||
    Boolean(activity.unsubscribedAt)
  ) {
    return exclude('unsubscribed');
  }

  if (
    isTestOrInternalContact(sub) ||
    email.includes('ashwani') ||
    email.includes('jhasal') ||
    email.includes('diagnostic') ||
    email.includes('sandbox') ||
    email.startsWith('test-') ||
    email.includes('+test') ||
    String(sub.source || '').toLowerCase().includes('internal_test') ||
    String(sub.source || '').toLowerCase().includes('internal_audit')
  ) {
    return exclude('test_or_internal');
  }

  if (
    sub.reportPurchased === true ||
    sub.strategyReportPurchased === true ||
    ['active', 'trial'].includes(String(sub.subscriptionStatus || '').toLowerCase()) ||
    context.buyerEmails.has(email)
  ) {
    return exclude('existing_buyer');
  }

  const partnerBlob = [
    email,
    sub.name,
    sub.companyName,
    sub.source,
    sub.businessDescription,
    sub.fundingPurpose,
    sub.website,
  ]
    .filter(Boolean)
    .join(' | ');

  if (context.partnerEmails.has(email) || B2B_PARTNER_KEYWORD_RE.test(partnerBlob)) {
    return exclude('b2b_or_partner');
  }

  if (context.quarantinedEmails.has(email)) {
    return exclude('quarantined_bot');
  }

  if (context.suppressedEmails.has(email)) {
    return exclude('bounced_or_suppressed');
  }

  const domain = email.split('@')[1] || '';
  if (context.deadMxDomains?.has(domain)) {
    return exclude('invalid_mx_domain');
  }

  if (
    context.alreadySentEmails?.has(email) ||
    activity.sundayPromoDec13SentAt
  ) {
    return exclude('already_sent_campaign');
  }

  const src = String(sub.source || '').toLowerCase();
  const createdMs = new Date(sub.timestamp || 0).getTime();
  const sixMonthsMs = 183 * 24 * 60 * 60 * 1000;
  const withinSixMonths = Number.isFinite(createdMs) && (nowMs - createdMs) <= sixMonthsMs;

  const hasExpressConsent =
    src.includes('newsletter') ||
    src.includes('alerts registration') ||
    src.includes('pdf download') ||
    src.includes('homepage pdf') ||
    src.includes('exit intent') ||
    sub.consentToPartnerContact === true ||
    activity.marketingConsent === true ||
    activity.consentGiven === true;

  const isFundingInquiry =
    src.includes('calculator') ||
    src.includes('grant finder') ||
    src.includes('eligibility checker') ||
    (src.includes('contact form') &&
      !src.includes('technical issue') &&
      !src.includes('content suggestion') &&
      !src.includes('partner'));

  let consentType: 'EXPRESS' | 'IMPLIED_6M';
  if (hasExpressConsent) {
    consentType = 'EXPRESS';
  } else if (isFundingInquiry && withinSixMonths) {
    consentType = 'IMPLIED_6M';
  } else {
    return exclude('casl_consent_expired_or_missing');
  }

  const cooldownHours =
    typeof context.cooldownHours === 'number' && Number.isFinite(context.cooldownHours)
      ? Math.max(0, context.cooldownHours)
      : 48;

  const latestTouchMs = Math.max(
    getLatestCommercialTouchMs(sub),
    sub.lastEmailFollowup ? new Date(sub.lastEmailFollowup).getTime() || 0 : 0,
    sub.lastAlertSentAt ? new Date(sub.lastAlertSentAt).getTime() || 0 : 0
  );
  if (
    cooldownHours > 0 &&
    (hasRecentCommercialProviderAcceptance(sub, cooldownHours) ||
      (Number.isFinite(latestTouchMs) && latestTouchMs > 0 && nowMs - latestTouchMs < cooldownHours * 60 * 60 * 1000))
  ) {
    return exclude('recent_48h_contact');
  }

  let priorityScore = 10;
  if (src.includes('calculator') || src.includes('grant finder')) priorityScore += 45;
  else if (src.includes('pdf download') || src.includes('alerts registration')) priorityScore += 30;
  else if (src.includes('contact form')) priorityScore += 25;
  else if (src.includes('newsletter')) priorityScore += 15;

  const triedCheckout = Boolean(activity.checkoutStartedAt || activity.cartRecoveryEmail1AcceptedAt || activity.packageSelected);
  const isRealDate = (v?: string) => Boolean(v && !/^(n\/a|none|null|undefined|)$/i.test(String(v).trim()) && !Number.isNaN(new Date(v).getTime()));
  const openedEmail =
    isRealDate(sub.lastOpenedAt) ||
    isRealDate(sub.lastAlertOpenedAt) ||
    isRealDate(sub.lastClickedAt) ||
    Boolean(context.openedOrClickedEmails?.has(email));

  if (triedCheckout) priorityScore += 50;
  if (openedEmail) priorityScore += 35;
  if (Number.isFinite(createdMs) && createdMs >= Date.parse('2026-08-01T00:00:00.000Z')) priorityScore += 25;

  if (cleanOptionalText(sub.name)) priorityScore += 12;
  if (cleanOptionalText(decodeHtmlEntities(cleanCompanyName(sub.companyName)))) priorityScore += 12;
  if (cleanOptionalText(sub.region) && cleanOptionalText(sub.region) !== 'Canada') priorityScore += 10;
  if (cleanOptionalText(sub.industry)) priorityScore += 10;
  if (cleanOptionalText(sub.fundingAmount)) priorityScore += 12;
  if (cleanOptionalText(sub.fundingPurpose)) priorityScore += 8;
  if (withinSixMonths) priorityScore += 15;

  return {
    email,
    eligible: true,
    consentType,
    timezoneBucket,
    priorityScore,
    subscriber: sub,
  };
}

function formatSectorForProse(industryRaw: string): string {
  const decoded = decodeHtmlEntities(industryRaw).trim();
  if (!decoded) return '';
  const ACRONYMS = new Set(['AI', 'IT', 'SaaS', 'B2B', 'R&D', 'SR&ED', 'EV', '3D', 'HR', 'ICT']);
  return decoded
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      return word.toLowerCase();
    })
    .join(' ');
}

function formatPurposePhrase(purposeRaw: string): string {
  const map: Record<string, string> = {
    hiring: 'hiring and team expansion',
    equipment: 'equipment purchases',
    expansion: 'business expansion',
    'r&d': 'research and development',
    rd: 'research and development',
    marketing: 'marketing and growth',
    working_capital: 'working capital',
    training: 'staff training',
  };
  const key = purposeRaw.trim().toLowerCase();
  return map[key] || purposeRaw;
}

export function buildSundayPromoEmail(input: {
  subscriber: SubscriberProfile;
  prefillToken?: string;
  unsubscribeToken: string;
  subjectVariant?: SubjectVariant;
  businessAddress?: string;
}): {
  subject: string;
  previewText: string;
  subjectVariant: SubjectVariant;
  html: string;
  text: string;
  promoUrl: string;
  unsubscribeUrl: string;
} {
  const { subscriber, prefillToken, unsubscribeToken } = input;
  const businessAddress = cleanOptionalText(input.businessAddress) || CASL_POSTAL_ADDRESS;

  const rawName = cleanOptionalText(subscriber.name);
  const firstNameDecoded = rawName ? decodeHtmlEntities(getFirstName(rawName)) : '';
  const firstName =
    firstNameDecoded && !PLACEHOLDER_VALUE_RE.test(firstNameDecoded) ? firstNameDecoded : '';
  const greeting = firstName ? `Hi ${firstName},` : 'Hi there,';

  const companyName = cleanOptionalText(decodeHtmlEntities(cleanCompanyName(subscriber.companyName)));
  const rawRegion = cleanOptionalText(subscriber.region);
  const regionDecoded = rawRegion ? decodeHtmlEntities(cleanRegionName(rawRegion)) : '';
  const regionLabel =
    regionDecoded && !/^(national|canada|usa|us|united states)$/i.test(regionDecoded)
      ? regionDecoded
      : '';

  const rawIndustry = cleanOptionalText(subscriber.industry);
  const cleanedIndustry = rawIndustry ? decodeHtmlEntities(cleanIndustryName(rawIndustry)) : '';
  const industryProse =
    cleanedIndustry && !/^(other|general|general business|business|general_business)$/i.test(cleanedIndustry)
      ? formatSectorForProse(cleanedIndustry)
      : '';

  const fundingAmount = cleanOptionalText(subscriber.fundingAmount);
  const rawPurpose = cleanOptionalText(subscriber.fundingPurpose);
  const fundingPurpose = rawPurpose ? formatPurposePhrase(rawPurpose) : '';

  const subjectVariant = assignSubjectVariant(subscriber.email || '', input.subjectVariant);

  let subject = 'Planning business funding for 2027? Today only, $9';
  if (subjectVariant === 'A') {
    subject = firstName
      ? `${firstName}, your personalized funding report — $${SUNDAY_PROMO_PRICE_USD} today only`
      : `Your personalized funding report — $${SUNDAY_PROMO_PRICE_USD} today only`;
  } else if (subjectVariant === 'B') {
    if (companyName) {
      subject = `${companyName}: Your exclusive $10 saving`;
    } else if (regionLabel) {
      subject = `${regionLabel} business funding report: Your exclusive $10 saving`;
    } else {
      subject = 'Your exclusive $10 saving on your Funding Match Report';
    }
  }

  const previewTarget = (companyName || (regionLabel ? `${regionLabel} business` : 'your business profile')).replace(/\.+$/, '');
  const previewText = `Discover funding opportunities matched to ${previewTarget}. Save 53% before midnight ET.`;

  const promoParams = new URLSearchParams({
    promo: SUNDAY_PROMO_CODE,
    utm_source: 'email',
    utm_medium: 'sunday_special',
    utm_campaign: SUNDAY_CAMPAIGN_ID,
    subv: subjectVariant,
  });
  if (prefillToken && prefillToken.startsWith('prefill_v1_')) {
    promoParams.set('token', prefillToken);
  }
  const promoUrl = `https://www.fsidigital.ca/products/funding-match-report?${promoParams.toString()}`;
  const unsubscribeUrl = `https://www.fsidigital.ca/subscribe/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

  const srcLower = String(subscriber.source || '').toLowerCase();
  const isNewsletterSource = srcLower.includes('newsletter') || srcLower.includes('alerts registration');

  let contextIntro = isNewsletterSource
    ? 'You previously subscribed to FSI Digital funding updates.'
    : 'You previously reached out to FSI Digital regarding funding opportunities.';

  if (companyName && regionLabel) {
    contextIntro = isNewsletterSource
      ? `You previously subscribed to FSI Digital funding updates for ${companyName} in ${regionLabel}.`
      : `You previously reached out to FSI Digital regarding funding opportunities for ${companyName} in ${regionLabel}.`;
  } else if (companyName) {
    contextIntro = isNewsletterSource
      ? `You previously subscribed to FSI Digital funding updates for ${companyName}.`
      : `You previously reached out to FSI Digital regarding funding opportunities for ${companyName}.`;
  } else if (regionLabel) {
    contextIntro = isNewsletterSource
      ? `You previously subscribed to FSI Digital funding updates for ${regionLabel}.`
      : `You previously reached out to FSI Digital regarding funding opportunities in ${regionLabel}.`;
  }

  const sectorClause = industryProse ? `${industryProse} ` : '';
  const growthContext = `As you plan your business's growth for 2027, understanding which funding programs are relevant to your ${sectorClause}business helps you save time and focus on realistic options.`;

  let declaredProfileLine = '';
  if (fundingAmount && fundingPurpose) {
    declaredProfileLine = `Based on your shared funding goal of ${fundingAmount} for ${fundingPurpose}, this personalized report highlights relevant financing programs, government grants, and incentives.`;
  } else if (fundingAmount) {
    declaredProfileLine = `Based on your shared funding goal of ${fundingAmount}, this personalized report highlights relevant financing programs, government grants, and incentives.`;
  } else if (fundingPurpose) {
    declaredProfileLine = `Based on your stated focus on ${fundingPurpose}, this personalized report highlights relevant financing programs, government grants, and incentives.`;
  }

  const offerLeadLine =
    'For today only, you can unlock your Personalized Funding Match Report at a special one-day price:';

  const html = `
    <div style="display:none;font-size:1px;color:#f8fafc;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
      ${escapeHtml(previewText)}&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
    </div>
    <div style="background-color:#f8fafc;padding:18px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="padding:0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color:#0f172a;">
              <tr>
                <td style="padding:14px 22px;font-size:16px;font-weight:800;color:#ffffff;letter-spacing:-0.01em;">
                  FSI <span style="color:#34d399;">Digital</span>
                </td>
                <td align="right" style="padding:14px 22px;font-size:12px;font-weight:600;color:#cbd5e1;white-space:nowrap;">
                  Sunday Funding Special
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 22px;font-size:15px;line-height:1.52;color:#334155;">
            <p style="margin:0 0 10px 0;">${escapeHtml(greeting)}</p>
            <p style="margin:0 0 10px 0;">${escapeHtml(contextIntro)}</p>
            <p style="margin:0 0 10px 0;">${escapeHtml(growthContext)}</p>
            ${declaredProfileLine ? `<p style="margin:0 0 10px 0;">${escapeHtml(declaredProfileLine)}</p>` : ''}
            <p style="margin:0 0 14px 0;font-weight:600;color:#0f172a;">${escapeHtml(offerLeadLine)}</p>

            <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;margin:0 0 16px 0;">
              <tr>
                <td style="padding:16px 18px;text-align:center;">
                  <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#065f46;">Your Exclusive Sunday Offer</p>
                  <p style="margin:0 0 2px 0;font-size:14px;color:#64748b;"><s style="text-decoration:line-through;color:#64748b;">Regular price: $${SUNDAY_PROMO_REGULAR_PRICE_USD} USD</s></p>
                  <p style="margin:0 0 2px 0;font-size:24px;font-weight:800;color:#064e3b;">Today Only: $${SUNDAY_PROMO_PRICE_USD} USD</p>
                  <p style="margin:0 0 4px 0;font-size:14px;font-weight:700;color:#047857;">Save $10 &mdash; 53% OFF</p>
                  <p style="margin:0 0 12px 0;font-size:12.5px;color:#065f46;">One-time payment &middot; No recurring subscription</p>
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                    <tr>
                      <td align="center" bgcolor="#059669" style="background-color:#059669;border-radius:8px;">
                        <a href="${promoUrl}" target="_blank" rel="noopener noreferrer"
                           style="display:inline-block;padding:13px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">
                          Get My Personalized Funding Report &rarr;
                        </a>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:10px 0 0 0;font-size:12.5px;font-weight:600;color:#064e3b;">Offer expires December 13 at 11:59 PM ET</p>
                </td>
              </tr>
            </table>

            <p style="margin:0 0 8px 0;font-weight:600;color:#0f172a;">What your personalized report includes:</p>
            <ul style="margin:0 0 14px 0;padding-left:18px;color:#334155;">
              <li style="margin-bottom:4px;">Personalized funding opportunities matched to your business profile.</li>
              <li style="margin-bottom:4px;">Relevant government grants, financing programs and potential incentives.</li>
              <li style="margin-bottom:4px;">Key eligibility criteria to help you assess your qualification.</li>
              <li>Guidance on which funding opportunities to prioritize before applying.</li>
            </ul>

            <p style="margin:0 0 12px 0;font-size:13.5px;color:#334155;">
              If you face any issue with checkout or payment, simply reply to this email or email <a href="mailto:ashwani@fsidigital.ca" style="color:#0f172a;font-weight:600;">ashwani@fsidigital.ca</a> &mdash; we would be happy to help.
            </p>

            <p style="margin:0;font-size:14px;color:#0f172a;">Best regards,<br/><strong>Ashwani K</strong><br/><span style="color:#475569;font-size:13px;">FSI Digital &middot; <a href="https://www.fsidigital.ca" style="color:#059669;">https://www.fsidigital.ca</a></span></p>
          </td>
        </tr>
        <tr>
          <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 22px;font-size:11.5px;color:#64748b;line-height:1.45;">
            <p style="margin:0 0 4px 0;">FSI Digital &middot; ${escapeHtml(businessAddress)}</p>
            <p style="margin:0;">You are receiving this email based on your previous interaction with FSI Digital. <a href="${unsubscribeUrl}" style="color:#475569;text-decoration:underline;">Unsubscribe from funding updates</a>.</p>
          </td>
        </tr>
      </table>
    </div>
  `.trim();

  const text = [
    'FSI Digital | Sunday Funding Special',
    '',
    greeting,
    contextIntro,
    growthContext,
    ...(declaredProfileLine ? [declaredProfileLine] : []),
    '',
    offerLeadLine,
    'Your Exclusive Sunday Offer',
    `Regular price: $${SUNDAY_PROMO_REGULAR_PRICE_USD} USD`,
    `Today Only: $${SUNDAY_PROMO_PRICE_USD} USD (Save $10 — 53% OFF)`,
    'One-time payment · No recurring subscription',
    '',
    `Get My Personalized Funding Report: ${promoUrl}`,
    `Offer expires December 13 at 11:59 PM ET (${SUNDAY_PROMO_EXPIRES_LABEL}).`,
    '',
    'What your personalized report includes:',
    '- Personalized funding opportunities matched to your business profile.',
    '- Relevant government grants, financing programs and potential incentives.',
    '- Key eligibility criteria to help you assess your qualification.',
    '- Guidance on which funding opportunities to prioritize before applying.',
    '',
    CHECKOUT_SUPPORT_LINE,
    '',
    'Best regards,',
    'Ashwani K',
    'FSI Digital | https://www.fsidigital.ca',
    '',
    `FSI Digital | ${businessAddress}`,
    'You are receiving this email based on your previous interaction with FSI Digital.',
    `Unsubscribe from funding updates: ${unsubscribeUrl}`,
  ].join('\n');

  return { subject, previewText, subjectVariant, html, text, promoUrl, unsubscribeUrl };
}
