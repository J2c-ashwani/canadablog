import { escapeHtml, stripPlaceholderText, getFirstName, sendEmail } from '@/lib/emails/mailer';

export async function sendMCAReadinessReportDelivery(input: {
  to: string;
  name: string;
  companyName: string;
  reportUrl: string;
  applicationId: string;
}) {
  const cleanName = getFirstName(input.name);
  const cleanCompany = stripPlaceholderText(input.companyName);
  const safeApplicationId = escapeHtml(input.applicationId);
  const companyLineHtml = cleanCompany
    ? `Your automated readiness report for <strong>${escapeHtml(cleanCompany)}</strong> is now available.`
    : `Your automated readiness report is now available.`;
  const companyLineText = cleanCompany
    ? `Your automated MCA Funding Readiness Report for ${cleanCompany} is ready:`
    : `Your automated MCA Funding Readiness Report is ready:`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.6">
      <h1 style="font-size:24px;color:#0f172a">Your MCA Funding Readiness Report is ready</h1>
      <p>Hi ${escapeHtml(cleanName)},</p>
      <p>${companyLineHtml}</p>
      <p><a href="${escapeHtml(input.reportUrl)}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:13px 22px;border-radius:8px;font-weight:700">Open my private report</a></p>
      <p style="font-size:13px;color:#64748b">Application: ${safeApplicationId}. This private link provides access to the report, so please do not forward it.</p>
      <p style="font-size:13px;color:#64748b">The report scores declared application data and document inventory only. It does not inspect bank-statement contents, make a credit decision, or guarantee funding.</p>
    </div>`;
  const text = `Hi ${cleanName},\n\n${companyLineText}\n${input.reportUrl}\n\nApplication: ${input.applicationId}. Keep this private link secure. The report scores declared application data and document inventory only; it does not inspect bank-statement contents or guarantee funding.`;

  return sendEmail({
    to: input.to,
    subject: `Your MCA Funding Readiness Report is ready — ${input.applicationId}`,
    html,
    text,
    tagType: 'mca-product-delivery',
    companyName: stripPlaceholderText(input.companyName),
  });
}
