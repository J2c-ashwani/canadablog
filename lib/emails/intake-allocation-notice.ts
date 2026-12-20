/**
 * FSI Digital — Pre-Fiscal Intake & Program Breakdown (Touch 2 Reactivation Email)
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

export interface IntakeAllocationNoticeInput {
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

export function renderIntakeAllocationNoticeHtml({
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
  const greeting = cleanFirst !== 'Founder' ? `Hi ${escapeHtml(cleanFirst)},` : 'Hello,';

  const contextHtml = cleanCompany
    ? `When businesses in <strong>${escapeHtml(provPlain)}</strong> look for non-dilutive capital for <strong>${escapeHtml(cleanCompany)}</strong>, relying on a single grant means leaving significant co-funding on the table.`
    : `When founders in <strong>${escapeHtml(provPlain)}</strong> explore non-dilutive capital, relying on a single program often leaves 30%–50% of eligible co-funding untouched.`;

  const programsHtml = safeTopPrograms.length > 0
    ? `
      <div style="background-color: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; padding: 14px 16px; border-radius: 6px; margin: 18px 0;">
        <div style="font-size: 11px; font-weight: 800; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
          Priority Programs Identified For Your Profile
        </div>
        <ul style="margin: 0; padding-left: 18px; color: #0f172a; font-size: 13px; line-height: 1.6;">
          ${safeTopPrograms.map(p => `<li><strong>${escapeHtml(p.programName)}</strong> (${escapeHtml(p.agency)}) — ${escapeHtml(p.fundingAmount)}</li>`).join('')}
        </ul>
      </div>
    `
    : `
      <div style="background-color: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; padding: 14px 16px; border-radius: 6px; margin: 18px 0;">
        <div style="font-size: 11px; font-weight: 800; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
          Example ${escapeHtml(provPlain)} Funding Stack (${escapeHtml(hasRealIndustry ? indPlain : 'Growth')})
        </div>
        <div style="font-size: 13px; color: #0f172a; line-height: 1.55;">
          ${escapeHtml(programHook.programPair)} — usable toward ${escapeHtml(programHook.costFocus)}.
        </div>
      </div>
    `;

  return `
    <div style="background-color: #f1f5f9; padding: 36px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0;">
      <div style="max-width: 560px; margin: 0 auto;">
        <div style="background-color: #ffffff; border-radius: 8px; padding: 32px 28px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); border-top: 4px solid #0284c7;">
          <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px;">
            <div style="font-size: 11px; font-weight: 800; color: #0284c7; letter-spacing: 0.6px; text-transform: uppercase;">
              FSI Digital · Program Stacking Brief
            </div>
            <div style="font-size: 19px; font-weight: 800; color: #0f172a; margin-top: 6px;">
              ${cleanCompany ? `${escapeHtml(cleanCompany)}: ` : ''}Active ${escapeHtml(provPlain)} Intake &amp; Stacking Windows
            </div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
              Ref: ${escapeHtml(referenceId)} · ${escapeHtml(dateFormatted)}
            </div>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 13px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;">
            ${cleanCompany ? `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 12px; color: #64748b;">Business</td>
              <td style="padding: 8px 12px; text-align: right; font-weight: 700; color: #0f172a;">${escapeHtml(cleanCompany)}</td>
            </tr>` : ''}
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 12px; color: #64748b;">Jurisdiction</td>
              <td style="padding: 8px 12px; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(provPlain)}</td>
            </tr>
            ${hasRealIndustry ? `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 12px; color: #64748b;">Sector</td>
              <td style="padding: 8px 12px; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(indPlain)}</td>
            </tr>` : ''}
            ${cleanRange ? `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 12px; color: #64748b;">Indicative Program Range</td>
              <td style="padding: 8px 12px; text-align: right; font-weight: 700; color: #0f172a;">${escapeHtml(cleanRange)}</td>
            </tr>` : ''}
            ${hasGenuineMatches ? `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 12px; color: #64748b;">Open Programs Matched</td>
              <td style="padding: 8px 12px; text-align: right; font-weight: 700; color: #0284c7;">${verifiedMatchCount} programs</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 9px 12px; color: #0f172a; font-weight: 700;">Prepared Report</td>
              <td style="padding: 9px 12px; text-align: right; font-weight: 800; color: #0f172a;">${escapeHtml(offer.productName)} (${escapeHtml(offer.price)})</td>
            </tr>
          </table>

          <div style="font-size: 14px; line-height: 1.65; color: #334155;">
            <p style="margin: 0 0 14px 0; font-weight: 600; color: #0f172a;">${greeting}</p>
            <p style="margin: 0 0 14px 0;">${contextHtml}</p>
            ${programsHtml}
            <p style="margin: 0 0 10px 0; font-weight: 700; color: #0f172a;">
              What you get in your ${escapeHtml(offer.productName)} (${escapeHtml(offer.price)} one-time):
            </p>
            <ul style="margin: 0 0 20px 0; padding-left: 18px; color: #334155; font-size: 13.5px; line-height: 1.6;">
              ${deliverables.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>

            <div style="text-align: left; margin: 22px 0;">
              <a href="${escapeHtml(checkoutUrl)}"
                 style="display: inline-block; background-color: #0284c7; color: #ffffff; padding: 13px 24px; font-weight: 700; font-size: 14px; text-decoration: none; border-radius: 6px;">
                ${escapeHtml(offer.ctaText)}
              </a>
            </div>

            <p style="margin: 0 0 18px 0; font-size: 12.5px; color: #64748b;">
              Questions on eligibility or checkout? Reply directly to this email or write to <a href="mailto:ashwani@fsidigital.ca" style="color: #0284c7; text-decoration: none;">ashwani@fsidigital.ca</a>.
            </p>

            <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b;">
              <div style="font-weight: 700; color: #0f172a;">Ashwani K</div>
              <div>Founder, FSI Digital</div>
            </div>
          </div>
        </div>

        <div style="text-align: center; margin-top: 20px; font-size: 11px; color: #64748b; line-height: 1.5;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br>
          You received this funding update because you submitted an assessment on FSI Digital.<br>
          <a href="${escapeHtml(unsubscribeUrl)}" style="color: #475569; text-decoration: underline;">Unsubscribe from funding alerts</a>
        </div>
      </div>
    </div>
  `;
}

export function renderIntakeAllocationNoticeText({
  firstName,
  companyName,
  province,
  industry,
  verifiedMatchCount,
  topPrograms,
  estimatedRange,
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
  estimatedRange?: string;
  checkoutUrl: string;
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
  const greeting = cleanFirst !== 'Founder' ? `Hi ${cleanFirst},` : 'Hello,';

  const metaLines = [
    cleanCompany ? `Business: ${cleanCompany}` : '',
    `Jurisdiction: ${provPlain}`,
    hasRealIndustry ? `Sector: ${indPlain}` : '',
    cleanRange ? `Indicative Range: ${cleanRange}` : '',
    hasGenuineMatches ? `Open Programs Matched: ${verifiedMatchCount}` : '',
    `Prepared Report: ${offer.productName} (${offer.price})`,
  ].filter(Boolean).join('\n');

  const programLines = safeTopPrograms.length > 0
    ? safeTopPrograms.map(p => `- ${p.programName} (${p.agency}) — ${p.fundingAmount}`).join('\n')
    : `${programHook.programPair} (${programHook.costFocus})`;

  return `FSI DIGITAL · PROGRAM STACKING BRIEF (${referenceId} · ${dateFormatted})
---------------------------------------------------------------
${metaLines}
---------------------------------------------------------------

${greeting}

${cleanCompany ? `For ${cleanCompany} in ${provPlain},` : `In ${provPlain},`} combining complementary federal and regional programs often unlocks significantly more non-dilutive capital than applying to a single grant.

Key Programs to Review:
${programLines}

Unlock your ${offer.productName} (${offer.price} one-time):
${checkoutUrl}

Need help with checkout or eligibility? Email ashwani@fsidigital.ca.

Ashwani K
Founder, FSI Digital
https://www.fsidigital.ca
`;
}

/**
 * Dispatches Touch 2 Reactivation Email
 */
export async function sendIntakeAllocationNoticeEmail({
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
  sourceCampaign = 'intake_allocation_notice_touch2',
  productOffer,
  leadProfile,
}: IntakeAllocationNoticeInput) {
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
    utmMedium: 'courier_slip',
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
    ? `What's inside ${cleanCompany}'s ${resolvedOffer.price} funding report (${provLabel})`
    : `Active ${provLabel} grant stacking breakdown (${resolvedOffer.price})`;

  const html = renderIntakeAllocationNoticeHtml({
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

  const text = renderIntakeAllocationNoticeText({
    firstName,
    companyName: cleanCompany,
    province,
    industry,
    verifiedMatchCount,
    topPrograms,
    estimatedRange,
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
    tagType: 'intake-allocation-notice',
    companyName: cleanCompany,
  });
}
