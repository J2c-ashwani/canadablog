import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  escapeHtml,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
} from "./mailer";

export interface MCAAbandonmentParams {
  to: string;
  name?: string;
  companyName?: string;
  province?: string;
  unsubscribeToken?: string;
}

function wrapMcaEmail(bodyHtml: string, unsubscribeUrl: string) {
  return `
    <div style="background-color:#f8fafc;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;margin:0;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05);">
        <div style="padding-bottom:18px;border-bottom:1px solid #f1f5f9;margin-bottom:24px;text-align:left;">
          <span style="font-size:18px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">FSI <span style="color:#0284c7;">Digital</span></span>
        </div>
        <div style="font-size:15px;color:#334155;line-height:1.6;text-align:left;">
          ${bodyHtml}
        </div>
        <div style="padding-top:24px;border-top:1px solid #f1f5f9;margin-top:32px;font-size:13px;color:#475569;text-align:left;line-height:1.5;">
          Best regards,<br/>
          <strong>Ashwani K</strong><br/>
          <span style="color:#64748b;font-size:12px;">FSI Digital · ashwani@fsidigital.ca</span>
          <div style="margin-top:18px;padding-top:14px;border-top:1px dashed #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;">
            FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br>
            <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:6px;display:inline-block;">Unsubscribe from application reminders</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── Email #1: Immediate (Within 1 Hour) ──
export async function sendMCAAbandonmentEmail({
  to,
  name,
  companyName,
  unsubscribeToken,
}: MCAAbandonmentParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const resumeUrl = buildSafeCheckoutUrl('/apply', to, { step: '3' });
  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const companyPhraseHtml = cleanCompany ? `for <strong>${escapeHtml(cleanCompany)}</strong>` : 'on FSI Digital';
  const companyPhraseText = cleanCompany ? `for ${cleanCompany}` : 'on FSI Digital';

  const html = wrapMcaEmail(`
    <p style="font-weight:600;margin-top:0;margin-bottom:16px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin: 0 0 16px 0;">
      We noticed you started your business funding application ${companyPhraseHtml} but didn't complete the final step.
    </p>
    <div style="background-color:#f0f9ff;border-left:4px solid #0284c7;padding:16px;margin:20px 0;border-radius:4px;font-size:14px;color:#0369a1;">
      <strong>Good news:</strong> You do <em>not</em> need to upload bank statements to submit your initial profile. You can finish in a couple of steps.
    </div>
    <p style="margin: 0 0 16px 0;">
      Complete your details below so matching lending partners can review your options.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(resumeUrl)}" style="background-color:#0284c7;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(2,132,199,0.2);">
        Resume Application &rarr;
      </a>
    </div>
  `, unsubUrl);

  const text = `Hi ${firstName},\n\nWe noticed you started your business funding application ${companyPhraseText} but didn't complete the final step.\n\nYou do NOT need to upload bank statements to complete your profile.\n\nResume Application: ${resumeUrl}\n\nUnsubscribe: ${unsubUrl}\n\nBest regards,\nAshwani K\nFSI Digital`;

  return sendEmail({
    to,
    subject: cleanCompany
      ? `Finish your funding application for ${cleanCompany}`
      : `Finish your business funding application`,
    html,
    text,
    tagType: 'mca-abandonment-1',
    companyName: cleanCompany
  });
}

// ── Email #2: Day 1 (24 Hours) ──
export async function sendMCAAbandonmentEmail2({
  to,
  name,
  companyName,
  unsubscribeToken,
}: MCAAbandonmentParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const resumeUrl = buildSafeCheckoutUrl('/apply', to, { step: '3' });
  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const companyPhraseHtml = cleanCompany ? `for <strong>${escapeHtml(cleanCompany)}</strong> ` : '';
  const companyPhraseText = cleanCompany ? `for ${cleanCompany} ` : '';

  const html = wrapMcaEmail(`
    <p style="font-weight:600;margin-top:0;margin-bottom:16px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin: 0 0 16px 0;">
      Your business funding profile ${companyPhraseHtml}is still pending completion.
    </p>
    <p style="margin: 0 0 16px 0;">
      Completing the final step lets us match your revenue and time-in-business against current Canadian working capital partners without impacting your credit score for initial screening.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(resumeUrl)}" style="background-color:#0284c7;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(2,132,199,0.2);">
        Complete Your Profile &rarr;
      </a>
    </div>
  `, unsubUrl);

  const text = `Hi ${firstName},\n\nYour business funding profile ${companyPhraseText}is still pending completion.\n\nComplete your profile: ${resumeUrl}\n\nUnsubscribe: ${unsubUrl}\n\nBest regards,\nAshwani K\nFSI Digital`;

  return sendEmail({
    to,
    subject: cleanCompany
      ? `Funding application pending for ${cleanCompany}`
      : `Your business funding application is still pending`,
    html,
    text,
    tagType: 'mca-abandonment-2',
    companyName: cleanCompany
  });
}

// ── Email #3: Day 3 (72 Hours) ──
export async function sendMCAAbandonmentEmail3({
  to,
  name,
  companyName,
  unsubscribeToken,
}: MCAAbandonmentParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const resumeUrl = buildSafeCheckoutUrl('/apply', to, { step: '3' });
  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const companyPhraseHtml = cleanCompany ? `for <strong>${escapeHtml(cleanCompany)}</strong>` : 'on FSI Digital';
  const companyPhraseText = cleanCompany ? `for ${cleanCompany}` : 'on FSI Digital';

  const html = wrapMcaEmail(`
    <p style="font-weight:600;margin-top:0;margin-bottom:16px;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin: 0 0 16px 0;">
      Following up one last time regarding your incomplete funding application ${companyPhraseHtml}.
    </p>
    <p style="margin: 0 0 16px 0;">
      If you are still evaluating working capital or equipment financing this month, you can finalize your request in about a minute below. If not, no further action is needed.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(resumeUrl)}" style="background-color:#0f172a;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
        Finalize Application &rarr;
      </a>
    </div>
  `, unsubUrl);

  const text = `Hi ${firstName},\n\nFollowing up one last time regarding your incomplete funding application ${companyPhraseText}.\n\nFinalize Application: ${resumeUrl}\n\nUnsubscribe: ${unsubUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({
    to,
    subject: cleanCompany
      ? `Still looking for working capital for ${cleanCompany}?`
      : `Still looking for business working capital?`,
    html,
    text,
    tagType: 'mca-abandonment-3',
    companyName: cleanCompany
  });
}
