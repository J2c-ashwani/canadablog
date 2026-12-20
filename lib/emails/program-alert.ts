import { sendEmail, getFirstName, stripPlaceholderText, escapeHtml, buildSafeUnsubscribeUrl } from "./mailer";
import { isLoginToken } from '@/lib/auth/subscriber-tokens';

export async function sendInstantProgramAlertEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  companyName,
  programName,
  fundingAmount,
  fundingType,
  description,
  severity
}: {
  to: string;
  name?: string;
  loginToken: string;
  unsubscribeToken?: string;
  companyName?: string;
  programName: string;
  fundingAmount: string;
  fundingType: string;
  description: string;
  severity: "major" | "critical";
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const dashboardUrl = isLoginToken(loginToken, loginToken)
    ? `https://www.fsidigital.ca/portfolio?token=${encodeURIComponent(loginToken)}&source=instant_alert`
    : 'https://www.fsidigital.ca/calculator?source=instant_alert';
  const unsubUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const subject = `[High Priority] New funding matched: ${programName}`;

  const html = `
    <div style="background-color:#f8fafc;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
        <div style="padding-bottom:16px;border-bottom:1px solid #f1f5f9;margin-bottom:24px;">
          <span style="font-size:18px;font-weight:800;color:#0f172a;">FSI <span style="color:#059669;">Digital</span></span>
        </div>
        <p style="font-size:15px;color:#334155;font-weight:500;">Hi ${escapeHtml(firstName)},</p>
        <p style="font-size:15px;color:#334155;line-height:1.6;margin:16px 0;">
          A <strong>${severity.toUpperCase()}</strong> update has occurred in a program matching ${cleanCompany ? `<strong>${escapeHtml(cleanCompany)}</strong>` : 'your business'}.
        </p>

        <div style="margin:24px 0;padding:20px;background-color:#fffbeb;border:1px solid #fef3c7;border-left:4px solid #d97706;border-radius:8px;text-align:left;">
          <h3 style="font-size:16px;font-weight:800;color:#78350f;margin:0 0 8px 0;">${escapeHtml(programName)}</h3>
          <p style="font-size:13px;color:#92400e;margin:4px 0;"><strong>Funding Type:</strong> ${escapeHtml(fundingType)}</p>
          <p style="font-size:13px;color:#92400e;margin:4px 0;"><strong>Typical Yield:</strong> ${escapeHtml(fundingAmount)}</p>
          <p style="font-size:13px;color:#451a03;line-height:1.5;margin:12px 0 0 0;">${escapeHtml(description)}</p>
        </div>

        <p style="font-size:15px;color:#334155;line-height:1.6;margin:16px 0;">
          Review the pre-qualification guidelines and stacking options on your portfolio dashboard.
        </p>
        
        <div style="text-align:center;margin:28px 0;">
          <a href="${escapeHtml(dashboardUrl)}" style="background-color:#d97706;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
            View Funding Details &rarr;
          </a>
        </div>
        <div style="padding-top:20px;border-top:1px solid #f1f5f9;margin-top:28px;font-size:14px;color:#475569;">
          Best regards,<br/>
          <strong>Ashwani K</strong><br/>
          <span style="color:#64748b;font-size:13px;">Founder, FSI Digital</span>
        </div>
        <div style="margin-top:18px;padding-top:14px;border-top:1px dashed #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br/>
          <a href="${escapeHtml(unsubUrl)}" style="color:#64748b;text-decoration:underline;margin-top:6px;display:inline-block;">Unsubscribe from instant alerts</a>
        </div>
      </div>
    </div>
  `;

  const text = `Hi ${firstName},\n\nA ${severity.toUpperCase()} update has occurred in a program matching your business: ${programName}.\n\nFunding Type: ${fundingType}\nTypical Yield: ${fundingAmount}\n\nReview details on dashboard:\n${dashboardUrl}\n\nUnsubscribe: ${unsubUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: `instant-alert-${severity}`, companyName: cleanCompany });
}
