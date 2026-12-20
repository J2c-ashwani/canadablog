import { stripPlaceholderText, escapeHtml, getFirstName, sendEmail, buildSafeUnsubscribeUrl } from '@/lib/emails/mailer';

export interface MCAReadinessParams {
  to: string;
  name?: string;
  companyName?: string;
  province?: string;
  recoveryToken: string;
  unsubscribeToken?: string;
}

function buildMessage(input: MCAReadinessParams, variant: 1 | 2 | 3) {
  const firstName = getFirstName(input.name);
  const cleanCompany = stripPlaceholderText(input.companyName);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fsidigital.ca').replace(/\/$/, '');
  const url = `${origin}/priority-processing?t=${encodeURIComponent(input.recoveryToken)}`;
  const unsubUrl = buildSafeUnsubscribeUrl(input.unsubscribeToken);
  const subjects = {
    1: cleanCompany
      ? `Application received — optional readiness report for ${cleanCompany}`
      : 'Application received — optional MCA readiness report',
    2: cleanCompany
      ? `A practical underwriting-preparation checklist for ${cleanCompany}`
      : 'A practical underwriting-preparation checklist for your MCA file',
    3: `Your optional MCA readiness report remains available`,
  };
  const introductions = {
    1: cleanCompany
      ? `We received the business-funding application for <strong>${escapeHtml(cleanCompany)}</strong>.`
      : `We received your business-funding application.`,
    2: `Before underwriting, it helps to confirm that the requested amount is proportionate to current revenue and that the document pack is complete.`,
    3: `Your application remains active. If useful, the optional self-serve readiness report is still available from your private application link.`,
  };
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#334155;line-height:1.6"><h2 style="color:#0f172a">FSI Digital</h2><p>Hi ${escapeHtml(firstName)},</p><p>${introductions[variant]}</p><div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:18px;margin:22px 0"><strong>MCA Funding Readiness Report — CAD $49 one time</strong><ul><li>0–100 score from declared application data</li><li>Funding-request-to-monthly-revenue ratio</li><li>Recorded document-count check</li><li>Underwriting preparation checklist</li></ul></div><p><a href="${escapeHtml(url)}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:13px 22px;border-radius:8px;font-weight:700">View the optional report →</a></p><p style="font-size:12px;color:#64748b">Transparent scope: this automated report does not inspect bank-statement contents, make a credit decision, or guarantee funding. Your application remains active whether or not you purchase it.</p><p style="font-size:11px;color:#94a3b8;margin-top:18px;">FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · <a href="${escapeHtml(unsubUrl)}" style="color:#64748b">Unsubscribe</a></p></div>`;
  const text = `Hi ${firstName},\n\n${variant === 1 ? (cleanCompany ? `We received the business-funding application for ${cleanCompany}.` : 'We received your business-funding application.') : variant === 2 ? 'Before underwriting, it helps to check the requested amount against current revenue and confirm the document pack is complete.' : 'Your application remains active, and the optional readiness report is still available.'}\n\nMCA Funding Readiness Report — CAD $49 one time:\n- 0–100 score from declared application data\n- Funding-request ratio\n- Recorded document-count check\n- Preparation checklist\n\n${url}\n\nThis automated report does not inspect bank-statement contents, make a credit decision, or guarantee funding.\n\nUnsubscribe: ${unsubUrl}`;
  return { subject: subjects[variant], html, text, company: cleanCompany };
}

async function sendVariant(input: MCAReadinessParams, variant: 1 | 2 | 3) {
  const message = buildMessage(input, variant);
  return sendEmail({
    to: input.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    tagType: `mca-readiness-${variant}`,
    companyName: message.company,
  });
}

export function sendMCAReadinessEmail1(input: MCAReadinessParams) { return sendVariant(input, 1); }
export function sendMCAReadinessEmail2(input: MCAReadinessParams) { return sendVariant(input, 2); }
export function sendMCAReadinessEmail3(input: MCAReadinessParams) { return sendVariant(input, 3); }
