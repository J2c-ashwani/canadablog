/**
 * FSI Digital — "The Funding Leak Receipt" Direct-Response Creative Engine
 * 
 * Turns an invisible financial problem into a tangible object: a deliberately designed
 * receipt artifact with the sales pitch stripped away.
 * 
 * Critical Implementation Rule (per CEO Directives):
 * {{verifiedMatchCount}} MUST be populated from genuine program-matching data.
 * If data is not available or unverified, the row is strictly removed.
 */

import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  escapeHtml,
  formatRegionPlain,
  formatIndustryPlain,
  isPlaceholderText,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
} from './mailer';
import { resolveProgramHook } from './funding-context';

export interface MatchedProgramSummary {
  programName: string;
  agency: string;
  fundingAmount: string;
  fundingType?: string;
}

export interface ProductOfferRecommendation {
  productId: 'funding-match-report' | 'funding-roadmap' | 'funding-bundle';
  productName: string;
  price: string;
  priceAmount: number;
  ctaText: string;
}

export function resolveRecommendedProduct(lead?: {
  score?: number;
  readinessScore?: number;
  fundingAmount?: string;
  annualRevenue?: string;
  industry?: string;
  tier?: string;
}): ProductOfferRecommendation {
  if (!lead) {
    return {
      productId: 'funding-match-report',
      productName: 'Funding Match Report',
      price: '$19',
      priceAmount: 19,
      ctaText: 'See the Funding Match Report ($19) →',
    };
  }

  const score = Number(lead.score || lead.readinessScore || 0);
  const revenue = String(lead.annualRevenue || '').toLowerCase();
  const amount = String(lead.fundingAmount || '').toLowerCase();
  const isHighValue = revenue.includes('500k') || revenue.includes('1m') || amount.includes('250k') || amount.includes('500k') || amount.includes('over-1m') || amount.includes('1,000,000');
  const isTierA = lead.tier === 'A' || score >= 65 || isHighValue;
  const isTierB = lead.tier === 'B' || score >= 40 || amount.includes('50k') || amount.includes('100k');

  if (isTierA) {
    return {
      productId: 'funding-bundle',
      productName: 'Complete Funding Blueprint',
      price: '$79',
      priceAmount: 79,
      ctaText: 'See the Complete Funding Blueprint ($79) →',
    };
  }

  if (isTierB) {
    return {
      productId: 'funding-roadmap',
      productName: 'Funding Strategy Action Plan',
      price: '$49',
      priceAmount: 49,
      ctaText: 'See the Funding Action Plan ($49) →',
    };
  }

  return {
    productId: 'funding-match-report',
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'See the Funding Match Report ($19) →',
  };
}

const PRODUCT_SLUG_MAP: Record<ProductOfferRecommendation['productId'], string> = {
  'funding-match-report': 'funding-match-report',
  'funding-roadmap': 'action-plan',
  'funding-bundle': 'bundle',
};

/** Build a direct self-serve checkout link using a scoped prefill token without leaking login_v3_ or plaintext email. */
export function buildDirectReactivationCheckoutUrl(input: {
  productId: ProductOfferRecommendation['productId'];
  email: string;
  loginToken?: string;
  province?: string;
  industry?: string;
  utmMedium: string;
  sourceCampaign: string;
}): string {
  const slug = PRODUCT_SLUG_MAP[input.productId] || 'funding-match-report';
  const cleanProv = !isPlaceholderText(input.province) && String(input.province || '').trim().toLowerCase() !== 'national'
    ? formatRegionPlain(input.province)
    : undefined;
  const cleanInd = !isPlaceholderText(input.industry)
    ? formatIndustryPlain(input.industry)
    : undefined;

  return buildSafeCheckoutUrl(`/products/${slug}`, input.email, {
    province: cleanProv,
    industry: cleanInd,
    utm_source: 'email',
    utm_medium: input.utmMedium,
    utm_campaign: input.sourceCampaign,
  });
}

export function buildReactivationDeliverablesBullets(offer: ProductOfferRecommendation, provLabel: string, indLabel: string): string[] {
  if (offer.productId === 'funding-bundle') {
    return [
      `Ranked ${provLabel} & federal grants/credits open now for ${indLabel}`,
      'Step-by-step application roadmap, cost-share caps, and stacking order',
      'Editable budget spreadsheets, proposal framework, and hiring plan templates (.xlsx/.docx/.pdf)',
    ];
  }
  if (offer.productId === 'funding-roadmap') {
    return [
      `Ranked ${provLabel} & federal programs matched to your ${indLabel} profile`,
      'Exact dollar caps, eligibility thresholds, and current intake deadlines',
      'Priority submission timeline, required documents checklist, and direct official links',
    ];
  }
  return [
    `Top active ${provLabel} & federal grants matching your ${indLabel} profile`,
    'Maximum award amounts, match % requirements, and upcoming intake deadlines',
    'Direct official portal links with instant browser + downloadable PDF delivery',
  ];
}

export interface FundingLeakReceiptInput {
  to: string;
  name?: string;
  companyName?: string;
  province?: string;
  industry?: string;
  verifiedMatchCount?: number | null;
  topPrograms?: MatchedProgramSummary[];
  estimatedRange?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  checkoutUrl?: string;
  sourceCampaign?: string;
  productOffer?: ProductOfferRecommendation;
  leadProfile?: {
    score?: number;
    readinessScore?: number;
    fundingAmount?: string;
    annualRevenue?: string;
    industry?: string;
    tier?: string;
  };
}

export function resolveOptionalBusinessName(companyName?: string, firstName?: string, fullName?: string): string {
  const cleaned = stripPlaceholderText(companyName);
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  const firstLower = String(firstName || '').trim().toLowerCase();
  const fullLower = String(fullName || '').trim().toLowerCase();
  if (
    (firstLower && firstLower !== 'founder' && (lower === firstLower || lower.startsWith(`${firstLower} `))) ||
    (fullLower && lower === fullLower)
  ) {
    return '';
  }
  return cleaned;
}

export function renderFundingLeakReceiptHtml({
  firstName,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
  estimatedRange,
  checkoutUrl,
  unsubscribeUrl,
  referenceId = 'FSI-SUMMARY',
  dateFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase(),
  productOffer,
}: {
  firstName: string;
  companyName?: string;
  province?: string;
  industry?: string;
  verifiedMatchCount?: number | null;
  topPrograms?: MatchedProgramSummary[];
  estimatedRange?: string;
  checkoutUrl: string;
  unsubscribeUrl: string;
  referenceId: string;
  dateFormatted: string;
  productOffer?: ProductOfferRecommendation;
}): string {
  const cleanFirst = getFirstName(firstName);
  const cleanCompany = resolveOptionalBusinessName(companyName, cleanFirst);
  const provPlain = formatRegionPlain(province);
  const indPlain = formatIndustryPlain(industry);
  const hasRealIndustry = !isPlaceholderText(industry) && indPlain.toLowerCase() !== 'business';
  const programHook = resolveProgramHook(provPlain, indPlain, province);
  const offer = productOffer || {
    productId: 'funding-match-report' as const,
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'Get Your Funding Match Report ($19) →',
  };

  const hasGenuineMatches = typeof verifiedMatchCount === 'number' && verifiedMatchCount > 0;
  const cleanRange = !isPlaceholderText(estimatedRange) ? String(estimatedRange).trim() : '';
  const safeTopPrograms = (topPrograms || [])
    .filter(p => p && p.programName && !isPlaceholderText(p.programName))
    .slice(0, 3);
  const deliverables = buildReactivationDeliverablesBullets(offer, provPlain, hasRealIndustry ? indPlain : 'your business');

  const programsPreviewHtml = safeTopPrograms.length > 0
    ? `
      <div style="margin: 18px 0 20px 0;">
        <div style="font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
          Top Matched Programs to Review First
        </div>
        ${safeTopPrograms.map(p => `
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #059669; border-radius: 6px; padding: 10px 12px; margin-bottom: 8px;">
            <div style="font-weight: 700; color: #0f172a; font-size: 13.5px;">${escapeHtml(p.programName)}</div>
            <div style="font-size: 12px; color: #475569; margin-top: 2px;">
              ${escapeHtml(p.agency)} · Potential award: <strong>${escapeHtml(p.fundingAmount)}</strong>
            </div>
          </div>
        `).join('')}
      </div>
    `
    : `
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #059669; border-radius: 6px; padding: 12px 14px; margin: 18px 0 20px 0;">
        <div style="font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
          Relevant ${escapeHtml(provPlain)} Capital Streams
        </div>
        <div style="font-size: 13px; color: #334155; line-height: 1.55;">
          Active programs commonly paired for ${hasRealIndustry ? escapeHtml(indPlain) : 'growth'} costs (${escapeHtml(programHook.costFocus)}) include: <strong>${escapeHtml(programHook.programPair)}</strong>.
        </div>
      </div>
    `;

  const greetingLine = cleanFirst !== 'Founder' ? `Hi ${escapeHtml(cleanFirst)},` : 'Hello,';
  const contextLine = cleanCompany
    ? `Here is the funding summary generated from your assessment for <strong>${escapeHtml(cleanCompany)}</strong> in <strong>${escapeHtml(provPlain)}</strong>.`
    : `Here is the funding summary generated from your recent <strong>${escapeHtml(provPlain)}</strong> assessment on FSI Digital.`;

  return `
    <div style="background-color: #f1f5f9; padding: 36px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0;">
      <div style="max-width: 560px; margin: 0 auto;">
        <div style="background-color: #ffffff; border-radius: 10px; padding: 32px 28px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); border-top: 4px solid #059669;">
          <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px;">
            <div style="font-size: 12px; font-weight: 800; color: #059669; letter-spacing: 0.6px; text-transform: uppercase;">
              FSI Digital · Funding Profile Summary
            </div>
            <div style="font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 6px;">
              ${cleanCompany ? `${escapeHtml(cleanCompany)} — ` : ''}${escapeHtml(provPlain)} Funding Snapshot
            </div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
              Ref: ${escapeHtml(referenceId)} · Updated ${escapeHtml(dateFormatted)}
            </div>
          </div>

          <div style="font-size: 14.5px; line-height: 1.65; color: #1e293b;">
            <p style="margin: 0 0 14px 0;">${greetingLine}</p>
            <p style="margin: 0 0 18px 0;">${contextLine}</p>

            <table style="width: 100%; border-collapse: collapse; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 18px; font-size: 13px;">
              ${cleanCompany ? `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 9px 12px; color: #64748b;">Business</td>
                <td style="padding: 9px 12px; text-align: right; font-weight: 700; color: #0f172a;">${escapeHtml(cleanCompany)}</td>
              </tr>` : ''}
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 9px 12px; color: #64748b;">Jurisdiction</td>
                <td style="padding: 9px 12px; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(provPlain)}</td>
              </tr>
              ${hasRealIndustry ? `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 9px 12px; color: #64748b;">Sector</td>
                <td style="padding: 9px 12px; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(indPlain)}</td>
              </tr>` : ''}
              ${cleanRange ? `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 9px 12px; color: #64748b;">Indicative Program Range</td>
                <td style="padding: 9px 12px; text-align: right; font-weight: 700; color: #0f172a;">${escapeHtml(cleanRange)}</td>
              </tr>` : ''}
              ${hasGenuineMatches ? `
              <tr>
                <td style="padding: 9px 12px; color: #64748b;">Matched Programs Identified</td>
                <td style="padding: 9px 12px; text-align: right; font-weight: 700; color: #059669;">${verifiedMatchCount} open programs</td>
              </tr>` : ''}
            </table>

            ${programsPreviewHtml}

            <p style="margin: 0 0 10px 0; font-weight: 700; color: #0f172a;">
              Unlock your ${escapeHtml(offer.productName)} (${escapeHtml(offer.price)} one-time payment):
            </p>
            <ul style="margin: 0 0 20px 0; padding-left: 18px; color: #334155; font-size: 13.5px; line-height: 1.6;">
              ${deliverables.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>

            <div style="text-align: left; margin: 24px 0 14px 0;">
              <a href="${escapeHtml(checkoutUrl)}" style="background-color: #059669; color: #ffffff; padding: 13px 26px; text-decoration: none; border-radius: 8px; font-weight: 700; display: inline-block; font-size: 14.5px;">
                ${escapeHtml(offer.ctaText)}
              </a>
            </div>
            <p style="margin: 0 0 18px 0; font-size: 12.5px; color: #64748b;">
              Instant download &amp; browser access · No recurring subscription · Want to update your inputs first? <a href="https://www.fsidigital.ca/calculator" style="color: #059669; text-decoration: underline;">Re-open the free calculator</a>.
            </p>

            <p style="margin: 0 0 18px 0; font-size: 13px; color: #475569;">
              If you have any questions about eligibility or run into any issue during checkout, reply directly to this email or write to <a href="mailto:ashwani@fsidigital.ca" style="color: #059669; text-decoration: none;">ashwani@fsidigital.ca</a>.
            </p>

            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13.5px; color: #475569; line-height: 1.5;">
              <strong style="color: #0f172a;">Ashwani K</strong><br/>
              <span style="color: #64748b; font-size: 12.5px;">Founder, FSI Digital</span>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br/>
          You received this update because you used the FSI Digital funding assessment tool.<br/>
          <a href="${escapeHtml(unsubscribeUrl)}" style="color: #475569; text-decoration: underline; margin-top: 4px; display: inline-block;">Unsubscribe from funding alerts</a>
        </div>
      </div>
    </div>
  `;
}

export function renderFundingLeakReceiptText({
  firstName,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
  estimatedRange,
  checkoutUrl,
  productOffer,
}: {
  firstName?: string;
  companyName?: string;
  province?: string;
  industry?: string;
  verifiedMatchCount?: number | null;
  topPrograms?: MatchedProgramSummary[];
  estimatedRange?: string;
  checkoutUrl: string;
  productOffer?: ProductOfferRecommendation;
}): string {
  const cleanFirst = getFirstName(firstName);
  const cleanCompany = resolveOptionalBusinessName(companyName, cleanFirst);
  const provPlain = formatRegionPlain(province);
  const indPlain = formatIndustryPlain(industry);
  const hasRealIndustry = !isPlaceholderText(industry) && indPlain.toLowerCase() !== 'business';
  const programHook = resolveProgramHook(provPlain, indPlain, province);
  const offer = productOffer || {
    productId: 'funding-match-report' as const,
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'Get Your Funding Match Report ($19) →',
  };

  const hasGenuineMatches = typeof verifiedMatchCount === 'number' && verifiedMatchCount > 0;
  const cleanRange = !isPlaceholderText(estimatedRange) ? String(estimatedRange).trim() : '';
  const safeTopPrograms = (topPrograms || [])
    .filter(p => p && p.programName && !isPlaceholderText(p.programName))
    .slice(0, 3);

  const profileLines = [
    cleanCompany ? `Business: ${cleanCompany}` : '',
    `Jurisdiction: ${provPlain}`,
    hasRealIndustry ? `Sector: ${indPlain}` : '',
    cleanRange ? `Indicative Range: ${cleanRange}` : '',
    hasGenuineMatches ? `Matched Programs: ${verifiedMatchCount} open programs` : '',
  ].filter(Boolean).join('\n');

  const programsBlock = safeTopPrograms.length > 0
    ? `Top Matched Programs:\n${safeTopPrograms.map(p => `- ${p.programName} (${p.agency}) — ${p.fundingAmount}`).join('\n')}`
    : `Relevant ${provPlain} Streams (${programHook.costFocus}):\n${programHook.programPair}`;

  const greetingLine = cleanFirst !== 'Founder' ? `Hi ${cleanFirst},` : 'Hello,';

  return `FSI DIGITAL — FUNDING PROFILE SUMMARY
--------------------------------------
${profileLines}

${greetingLine}

${cleanCompany ? `Here is your funding summary for ${cleanCompany} in ${provPlain}.` : `Here is your funding summary from your ${provPlain} assessment on FSI Digital.`}

${programsBlock}

Unlock your ${offer.productName} (${offer.price} one-time):
${buildReactivationDeliverablesBullets(offer, provPlain, hasRealIndustry ? indPlain : 'your business').map(b => `- ${b}`).join('\n')}

${offer.ctaText}
${checkoutUrl}

Need help with checkout or payment? Email ashwani@fsidigital.ca.

Ashwani K
Founder, FSI Digital
https://www.fsidigital.ca`;
}

/**
 * Dispatches Reactivation Touch 1 funding summary email
 */
export async function sendFundingLeakReceiptEmail({
  to,
  name,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
  estimatedRange,
  loginToken,
  unsubscribeToken,
  checkoutUrl,
  sourceCampaign = 'funding_leak_receipt',
  productOffer,
  leadProfile,
}: FundingLeakReceiptInput) {
  const firstName = getFirstName(name);
  const cleanCompany = resolveOptionalBusinessName(companyName, firstName, name);

  const resolvedOffer = productOffer || (leadProfile ? resolveRecommendedProduct(leadProfile) : {
    productId: 'funding-match-report' as const,
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'Get Your Funding Match Report ($19) →',
  });

  const finalCheckoutUrl = checkoutUrl || buildDirectReactivationCheckoutUrl({
    productId: resolvedOffer.productId,
    email: to,
    loginToken,
    province,
    industry,
    utmMedium: 'receipt',
    sourceCampaign,
  });

  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  const emailHash = Math.abs(
    to.split('').reduce((acc, char) => (acc << 5) - acc + char.charCodeAt(0), 0)
  ).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  const referenceId = `FSI-${emailHash}`;

  const dateFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase();

  const provLabel = formatRegionPlain(province);
  const subject = cleanCompany
    ? `${cleanCompany}: your ${provLabel} funding matches & action plan`
    : firstName !== 'Founder'
      ? `${firstName}, your ${provLabel} funding matches are ready`
      : `Your ${provLabel} business funding matches`;

  const html = renderFundingLeakReceiptHtml({
    firstName,
    companyName: cleanCompany,
    province,
    industry,
    verifiedMatchCount,
    topPrograms,
    estimatedRange,
    checkoutUrl: finalCheckoutUrl,
    unsubscribeUrl,
    referenceId,
    dateFormatted,
    productOffer: resolvedOffer,
  });

  const text = renderFundingLeakReceiptText({
    firstName,
    companyName: cleanCompany,
    province,
    industry,
    verifiedMatchCount,
    topPrograms,
    estimatedRange,
    checkoutUrl: finalCheckoutUrl,
    productOffer: resolvedOffer,
  });

  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: 'funding-leak-receipt',
    companyName: cleanCompany,
  });
}
