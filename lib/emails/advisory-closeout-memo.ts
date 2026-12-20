/**
 * FSI Digital — Founder Follow-Up Note (Touch 3 Reactivation Email)
 */

import {
  sendEmail,
  getFirstName,
  escapeHtml,
  formatRegionPlain,
  formatIndustryPlain,
  isPlaceholderText,
  buildSafeUnsubscribeUrl,
} from './mailer';
import {
  ProductOfferRecommendation,
  MatchedProgramSummary,
  resolveRecommendedProduct,
  resolveOptionalBusinessName,
  buildDirectReactivationCheckoutUrl,
  buildReactivationDeliverablesBullets,
} from './funding-leak-receipt';
import { resolveProgramHook } from './funding-context';

export interface AdvisoryCloseoutMemoInput {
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

export function renderAdvisoryCloseoutMemoHtml({
  firstName,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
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
  const greeting = cleanFirst !== 'Founder' ? `Hi ${escapeHtml(cleanFirst)},` : 'Hello,';
  const offer = productOffer || {
    productId: 'funding-match-report' as const,
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'Get Your Funding Match Report ($19) →',
  };

  const safeTopPrograms = (topPrograms || [])
    .filter(p => p && p.programName && !isPlaceholderText(p.programName))
    .slice(0, 3);
  const hasGenuineMatches = typeof verifiedMatchCount === 'number' && verifiedMatchCount > 0;
  const deliverables = buildReactivationDeliverablesBullets(offer, provPlain, hasRealIndustry ? indPlain : 'your business');

  const leadParagraph = cleanCompany
    ? `I wanted to send one quick personal note following up on the <strong>${escapeHtml(provPlain)}</strong> funding assessment for <strong>${escapeHtml(cleanCompany)}</strong>${hasGenuineMatches ? ` (${verifiedMatchCount} matching programs identified)` : ''}.`
    : `I wanted to send one quick personal note following up on your recent <strong>${escapeHtml(provPlain)}</strong> business funding assessment on FSI Digital${hasGenuineMatches ? ` (${verifiedMatchCount} matching programs identified)` : ''}.`;

  const highlightHtml = safeTopPrograms.length > 0
    ? `<p style="margin: 0 0 16px 0;">Programs such as <strong>${safeTopPrograms.map(p => escapeHtml(p.programName)).join(', ')}</strong> stand out as practical starting points based on your profile.</p>`
    : `<p style="margin: 0 0 16px 0;">In <strong>${escapeHtml(provPlain)}</strong>, relevant options for ${escapeHtml(programHook.costFocus)} typically center on <strong>${escapeHtml(programHook.programPair)}</strong>.</p>`;

  return `
    <div style="background-color: #f8fafc; padding: 36px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0;">
      <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; padding: 32px 28px; border: 1px solid #e2e8f0;">
        <div style="border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 22px;">
          <div style="font-size: 11px; font-weight: 700; color: #64748b; letter-spacing: 0.8px; text-transform: uppercase;">
            FSI Digital · Founder Follow-Up
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px;">
            Your Saved ${escapeHtml(provPlain)} Funding Summary
          </div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">
            Ref: ${escapeHtml(referenceId)} · ${escapeHtml(dateFormatted)}
          </div>
        </div>

        <div style="font-size: 14.5px; line-height: 1.65; color: #334155;">
          <p style="margin: 0 0 14px 0;">${greeting}</p>
          <p style="margin: 0 0 14px 0;">${leadParagraph}</p>
          ${highlightHtml}

          <p style="margin: 0 0 10px 0; font-weight: 700; color: #0f172a;">
            Inside your ${escapeHtml(offer.productName)} (${escapeHtml(offer.price)} one-time):
          </p>
          <ul style="margin: 0 0 20px 0; padding-left: 18px; color: #334155; font-size: 13.5px; line-height: 1.6;">
            ${deliverables.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>

          <div style="background-color: #f1f5f9; border-left: 4px solid #0f172a; padding: 18px 20px; margin: 22px 0; border-radius: 4px;">
            <div style="font-weight: 700; font-size: 14px; color: #0f172a; margin-bottom: 6px;">
              Ready whenever your planning window opens
            </div>
            <div style="font-size: 13px; color: #475569; margin-bottom: 14px;">
              Download your full report with eligibility checks, funding caps, and official application portals:
            </div>
            <div>
              <a href="${escapeHtml(checkoutUrl)}"
                 style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 12px 22px; font-weight: 700; font-size: 13.5px; text-decoration: none; border-radius: 6px;">
                ${escapeHtml(offer.ctaText)}
              </a>
            </div>
          </div>

          <p style="margin: 0 0 16px 0; font-size: 13px; color: #64748b;">
            If you already secured financing or need help checking a specific program before ordering, just reply to this email or write to <a href="mailto:ashwani@fsidigital.ca" style="color: #0f172a; text-decoration: underline;">ashwani@fsidigital.ca</a>.
          </p>

          <div style="margin-top: 26px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13px;">
            <div style="font-weight: 700; color: #0f172a;">Ashwani K</div>
            <div style="color: #64748b;">Founder, FSI Digital · Toronto, Ontario</div>
          </div>
        </div>

        <div style="margin-top: 26px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br>
          <a href="${escapeHtml(unsubscribeUrl)}" style="color: #475569; text-decoration: underline;">Unsubscribe from funding notifications</a>
        </div>
      </div>
    </div>
  `;
}

export function renderAdvisoryCloseoutMemoText({
  firstName,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
  checkoutUrl,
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
  checkoutUrl: string;
  referenceId: string;
  dateFormatted: string;
  productOffer?: ProductOfferRecommendation;
}): string {
  const cleanFirst = getFirstName(firstName);
  const cleanCompany = resolveOptionalBusinessName(companyName, cleanFirst);
  const provPlain = formatRegionPlain(province);
  const indPlain = formatIndustryPlain(industry);
  const programHook = resolveProgramHook(provPlain, indPlain, province);
  const greeting = cleanFirst !== 'Founder' ? `Hi ${cleanFirst},` : 'Hello,';
  const offer = productOffer || {
    productId: 'funding-match-report' as const,
    productName: 'Funding Match Report',
    price: '$19',
    priceAmount: 19,
    ctaText: 'Get Your Funding Match Report ($19) →',
  };

  const safeTopPrograms = (topPrograms || [])
    .filter(p => p && p.programName && !isPlaceholderText(p.programName))
    .slice(0, 3);
  const hasGenuineMatches = typeof verifiedMatchCount === 'number' && verifiedMatchCount > 0;

  return `FSI DIGITAL · FOUNDER FOLLOW-UP (${referenceId} · ${dateFormatted})
---------------------------------------------------------------

${greeting}

${cleanCompany
    ? `Following up on the ${provPlain} funding assessment for ${cleanCompany}${hasGenuineMatches ? ` (${verifiedMatchCount} matching programs identified)` : ''}.`
    : `Following up on your recent ${provPlain} funding assessment on FSI Digital${hasGenuineMatches ? ` (${verifiedMatchCount} matching programs identified)` : ''}.`}

${safeTopPrograms.length > 0
    ? `Notable matches: ${safeTopPrograms.map(p => `${p.programName} (${p.fundingAmount})`).join('; ')}.`
    : `Key ${provPlain} programs for ${programHook.costFocus}: ${programHook.programPair}.`}

Unlock your ${offer.productName} (${offer.price} one-time):
${checkoutUrl}

If you have questions or checkout issues, reply or email ashwani@fsidigital.ca.

Ashwani K
Founder, FSI Digital · Toronto, Ontario
`;
}

/**
 * Dispatches Touch 3 Follow-Up Memo
 */
export async function sendAdvisoryCloseoutMemoEmail({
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
  sourceCampaign = 'advisory_closeout_memo_touch3',
  productOffer,
  leadProfile,
}: AdvisoryCloseoutMemoInput) {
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
    utmMedium: 'closeout_memo',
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
    ? `Quick follow-up: ${cleanCompany}'s ${provLabel} grant summary`
    : `Quick follow-up on your ${provLabel} grant matches`;

  const html = renderAdvisoryCloseoutMemoHtml({
    firstName,
    companyName: cleanCompany,
    province,
    industry,
    verifiedMatchCount,
    topPrograms,
    checkoutUrl: finalCheckoutUrl,
    unsubscribeUrl,
    referenceId,
    dateFormatted,
    productOffer: resolvedOffer,
  });

  const text = renderAdvisoryCloseoutMemoText({
    firstName,
    companyName: cleanCompany,
    province,
    industry,
    verifiedMatchCount,
    topPrograms,
    checkoutUrl: finalCheckoutUrl,
    referenceId,
    dateFormatted,
    productOffer: resolvedOffer,
  });

  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: 'advisory-closeout-memo',
    companyName: cleanCompany,
  });
}
