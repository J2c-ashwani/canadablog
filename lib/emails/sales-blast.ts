import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  formatRegionPlain,
  formatIndustryPlain,
  isPlaceholderText,
  escapeHtml,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
} from "./mailer";

export interface SalesBlastParams {
  to: string;
  name?: string;
  companyName?: string;
  region?: string;
  industry?: string;
  loginToken?: string;
  unsubscribeToken?: string;
}

// ── Wave 1: Founder Follow-up ──
export async function sendSalesBlast1({
  to,
  name,
  companyName,
  region,
  industry,
  unsubscribeToken,
}: SalesBlastParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const regionLabel = !isPlaceholderText(region) ? formatRegionPlain(region) : '';
  const industryLabel = !isPlaceholderText(industry) && formatIndustryPlain(industry).toLowerCase() !== 'business'
    ? formatIndustryPlain(industry)
    : '';

  const reportUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: regionLabel || undefined,
    industry: industryLabel || undefined,
    source: 'august_blast',
  });

  let profileContext = 'your business';
  if (regionLabel && industryLabel) {
    profileContext = `${industryLabel} businesses in ${regionLabel}`;
  } else if (regionLabel) {
    profileContext = `businesses in ${regionLabel}`;
  } else if (industryLabel) {
    profileContext = `${industryLabel} businesses`;
  }

  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  const html = `
    <div style="background-color:#ffffff;padding:32px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:580px;margin:0 auto;">
      
      <div style="font-size:15px;color:#1a1a1a;line-height:1.7;text-align:left;">
        <p style="margin:0 0 16px 0;">Hi ${escapeHtml(firstName)},</p>
        
        <p style="margin:0 0 16px 0;">
          I noticed you completed our funding eligibility check recently${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''} but didn't get a chance to access your personalized report.
        </p>

        <p style="margin:0 0 16px 0;">
          Most founders use our eligibility checker to answer one question: <em><strong>"Which funding programs are actually relevant for ${escapeHtml(profileContext)}?"</strong></em>
        </p>

        <p style="margin:0 0 16px 0;">
          Based on the information you entered, your report highlights relevant open programs, award caps, application requirements, and practical next steps.
        </p>

        <p style="margin:0 0 6px 0;font-weight:600;color:#1a1a1a;">Your report includes:</p>
        <p style="margin:0 0 4px 0;color:#1a1a1a;">✓ Programs matched to your profile</p>
        <p style="margin:0 0 4px 0;color:#1a1a1a;">✓ Award caps and cost-share limits</p>
        <p style="margin:0 0 4px 0;color:#1a1a1a;">✓ Key eligibility rules</p>
        <p style="margin:0 0 16px 0;color:#1a1a1a;">✓ Direct official portal links</p>

        <div style="text-align:center;margin:28px 0;">
          <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:13px 26px;text-decoration:none;border-radius:6px;font-weight:600;display:inline-block;font-size:14px;">
            View My Funding Match Report ($19)
          </a>
        </div>

        <p style="margin:0 0 16px 0;">
          If you have any questions or checkout issues, reply directly to this email or write to ashwani@fsidigital.ca.
        </p>

        <p style="margin:0 0 4px 0;">Thanks,</p>
        <p style="margin:0 0 2px 0;font-weight:600;">Ashwani K</p>
        <p style="margin:0;font-size:13px;color:#6b7280;">Founder · FSI Digital</p>

        <div style="margin-top:24px;padding-top:14px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · <a href="${escapeHtml(unsubUrl)}" style="color:#6b7280;">Unsubscribe</a>
        </div>
      </div>

    </div>
  `;

  const text = `Hi ${firstName},\n\nI noticed you completed our funding eligibility check recently${cleanCompany ? ` for ${cleanCompany}` : ''} but didn't access your personalized report for ${profileContext}.\n\nView My Funding Match Report ($19): ${reportUrl}\n\nQuestions or checkout issues? Email ashwani@fsidigital.ca.\n\nThanks,\nAshwani K\nFounder · FSI Digital\nUnsubscribe: ${unsubUrl}`;

  return sendEmail({
    to,
    subject: firstName !== 'Founder'
      ? `${firstName}, your ${regionLabel ? `${regionLabel} ` : ''}funding matches are saved`
      : `Your ${regionLabel ? `${regionLabel} ` : ''}funding matches are saved`,
    html,
    text,
    tagType: 'sales-blast-august-1',
    companyName: cleanCompany
  });
}

// ── Wave 2: Follow-up (Non-buyers) ──
export async function sendSalesBlast2({
  to,
  name,
  companyName,
  region,
  industry,
  unsubscribeToken,
}: SalesBlastParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const regionLabel = !isPlaceholderText(region) ? formatRegionPlain(region) : '';
  const industryLabel = !isPlaceholderText(industry) && formatIndustryPlain(industry).toLowerCase() !== 'business'
    ? formatIndustryPlain(industry)
    : '';

  const reportUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: regionLabel || undefined,
    industry: industryLabel || undefined,
    source: 'august_blast_2',
  });
  const bundleUrl = buildSafeCheckoutUrl('/products/action-plan', to, {
    province: regionLabel || undefined,
    industry: industryLabel || undefined,
    source: 'august_blast_2',
  });
  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  const html = `
    <div style="background-color:#ffffff;padding:32px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:580px;margin:0 auto;">
      
      <div style="font-size:15px;color:#1a1a1a;line-height:1.7;text-align:left;">
        <p style="margin:0 0 16px 0;">Hi ${escapeHtml(firstName)},</p>
        
        <p style="margin:0 0 16px 0;">
          Following up on my earlier note regarding your funding eligibility check${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}${regionLabel ? ` in <strong>${escapeHtml(regionLabel)}</strong>` : ''}.
        </p>

        <p style="margin:0 0 16px 0;">
          Your personalized report highlights matching programs, award limits, and application criteria in one downloadable summary whenever you're ready to review them.
        </p>

        <div style="text-align:center;margin:28px 0;">
          <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:13px 26px;text-decoration:none;border-radius:6px;font-weight:600;display:inline-block;font-size:14px;">
            View My Funding Match Report ($19)
          </a>
        </div>

        <p style="margin:16px 0 16px 0;font-size:14px;color:#374151;line-height:1.6;">
          If you also want a prioritized submission sequence and document checklist, explore the <a href="${escapeHtml(bundleUrl)}" style="color:#059669;font-weight:600;">Funding Action Plan ($49)</a>.
        </p>

        <p style="margin:0 0 16px 0;">
          Questions or checkout issues? Reply directly to this email or write to ashwani@fsidigital.ca.
        </p>

        <p style="margin:0 0 4px 0;">Thanks,</p>
        <p style="margin:0 0 2px 0;font-weight:600;">Ashwani K</p>
        <p style="margin:0;font-size:13px;color:#6b7280;">Founder · FSI Digital</p>

        <div style="margin-top:24px;padding-top:14px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · <a href="${escapeHtml(unsubUrl)}" style="color:#6b7280;">Unsubscribe</a>
        </div>
      </div>

    </div>
  `;

  const text = `Hi ${firstName},\n\nFollowing up on your funding eligibility check${cleanCompany ? ` for ${cleanCompany}` : ''}${regionLabel ? ` in ${regionLabel}` : ''}.\n\nView My Funding Match Report ($19): ${reportUrl}\nOr get the prioritized Funding Action Plan ($49): ${bundleUrl}\n\nQuestions or checkout issues? Email ashwani@fsidigital.ca.\n\nThanks,\nAshwani K\nFounder · FSI Digital\nUnsubscribe: ${unsubUrl}`;

  return sendEmail({
    to,
    subject: cleanCompany
      ? `Quick follow-up about ${cleanCompany}'s funding matches`
      : `Quick follow-up about your funding search`,
    html,
    text,
    tagType: 'sales-blast-august-2',
    companyName: cleanCompany
  });
}
