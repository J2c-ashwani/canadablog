import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  escapeHtml,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
} from './mailer';

type FollowupInput = {
  to: string;
  name: string;
  companyName: string;
  loginToken?: string;
  unsubscribeToken?: string;
  estimatedFunding: string;
};

function wrapReportFollowupHtml(innerHtml: string, badgeLabel: string, badgeStyle: string, unsubscribeUrl: string) {
  return `
    <div style="background-color:#f8fafc;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 1px 3px 0 rgba(0, 0, 0, 0.05);">
        <div style="padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; margin-bottom: 24px;">
          <span style="font-size: 18px; font-weight: 800; color: #0f172a;">FSI <span style="color: #059669;">Digital</span></span>
          <span style="float: right; ${badgeStyle} font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">${escapeHtml(badgeLabel)}</span>
        </div>
        ${innerHtml}
        <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid #f1f5f9; font-size: 13px; color: #475569;">
          Best regards,<br/>
          <strong>Ashwani K</strong><br/>
          <span style="color:#64748b;font-size:12px;">Founder, FSI Digital · ashwani@fsidigital.ca</span>
        </div>
        <div style="margin-top: 20px; padding-top: 14px; border-top: 1px dashed #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br/>
          <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:6px;display:inline-block;">Unsubscribe from follow-up emails</a>
        </div>
      </div>
    </div>
  `;
}

export function buildDay2Html({
  firstName,
  companyName,
  estimatedFunding,
  to = '',
  unsubscribeToken,
}: {
  firstName: string;
  companyName: string;
  estimatedFunding: string;
  loginToken?: string;
  to?: string;
  unsubscribeToken?: string;
}) {
  const cleanCompany = stripPlaceholderText(companyName);
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const bookingUrl = to
    ? buildSafeCheckoutUrl('/audit', to, { ref: 'followup_day2' })
    : 'https://www.fsidigital.ca/audit?ref=followup_day2';
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapReportFollowupHtml(`
    <p style="font-size:15px;color:#334155;font-weight:500;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Thank you again for purchasing your <strong>Funding Match Report</strong>${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}. Your personalized report identified <strong>${escapeHtml(estimatedFunding)}</strong> in potential active grants, tax credits, and subsidies.
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Because your report details self-serve matches, the next step if you want hands-on verification is a 1-on-1 Funding Eligibility Audit covering your entity structure, project spend, and filing sequence.
    </p>
    <div style="background-color: #f0fdf4; border: 1px dashed #4ade80; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #166534; font-weight: 600;">
        Report Purchase Credit Available:
      </p>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #1e293b; line-height: 1.5;">
        Your $19 report fee is credited toward a 1-on-1 Funding Eligibility Audit ($199 value), bringing your session total to <strong>$180</strong>.
      </p>
    </div>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);">
         Book Audit &amp; Apply $19 Credit &rarr;
      </a>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.5;margin-top:20px; text-align: center;">
      <em>If our audit confirms your business does not qualify for active programs, we refund your audit payment in full.</em>
    </p>
  `, '$19 Credit Active', 'background-color: #e0f2fe; color: #0369a1;', unsubscribeUrl);
}

export function buildDay5Html({
  firstName,
  companyName,
  to = '',
  unsubscribeToken,
}: {
  firstName: string;
  companyName: string;
  loginToken?: string;
  to?: string;
  unsubscribeToken?: string;
}) {
  const cleanCompany = stripPlaceholderText(companyName);
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const bookingUrl = to
    ? buildSafeCheckoutUrl('/audit', to, { ref: 'followup_day5' })
    : 'https://www.fsidigital.ca/audit?ref=followup_day5';
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapReportFollowupHtml(`
    <p style="font-size:15px;color:#334155;font-weight:500;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      A few days ago you purchased your Funding Match Report${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}. Have you had a chance to review the matched programs?
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Many founders we talk to have questions about:
    </p>
    <ul style="font-size:14px;color:#475569;line-height:1.6;margin:10px 0 20px 20px;">
      <li><strong>Program Stacking:</strong> How to combine training grants and tax credits cleanly.</li>
      <li><strong>Timeline Alignment:</strong> How to coordinate your project spend with intake calendars.</li>
      <li><strong>Submission Readiness:</strong> What documents are needed before budget pools fill.</li>
    </ul>
    <div style="background-color: #f0fdf4; border: 1px dashed #4ade80; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #166534; font-weight: 600;">
        Report Purchase Credit Reminder:
      </p>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #1e293b; line-height: 1.5;">
        You can apply your $19 report fee toward a 1-on-1 Funding Eligibility Audit ($199 value) for <strong>$180</strong>.
      </p>
    </div>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);">
         Schedule Audit ($180 with Credit) &rarr;
      </a>
    </div>
  `, '$19 Credit Active', 'background-color: #e0f2fe; color: #0369a1;', unsubscribeUrl);
}

export function buildDay10Html({
  firstName,
  companyName,
  to = '',
  unsubscribeToken,
}: {
  firstName: string;
  companyName: string;
  loginToken?: string;
  to?: string;
  unsubscribeToken?: string;
}) {
  const cleanCompany = stripPlaceholderText(companyName);
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const bookingUrl = to
    ? buildSafeCheckoutUrl('/audit', to, { ref: 'followup_day10' })
    : 'https://www.fsidigital.ca/audit?ref=followup_day10';
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapReportFollowupHtml(`
    <p style="font-size:15px;color:#334155;font-weight:500;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Following up on the Funding Match Report${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}: several active program intakes review applications on rolling or quarterly schedules.
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Your <strong>$19 purchase credit</strong> toward a 1-on-1 Funding Eligibility Audit remains active if you would like to verify your eligibility and next filing steps for <strong>$180</strong> (instead of $199).
    </p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);">
         Claim $19 Credit &amp; Verify Eligibility &rarr;
      </a>
    </div>
    <p style="font-size:12px;color:#64748b;text-align:center;margin-top:20px;">
      If our advisors determine you do not qualify for active programs, your audit payment is 100% refundable.
    </p>
  `, '$19 Credit Active', 'background-color: #e0f2fe; color: #0369a1;', unsubscribeUrl);
}

export async function sendFollowupEmail(
  stage: 'day2' | 'day5' | 'day10',
  { to, name, companyName, loginToken, unsubscribeToken, estimatedFunding }: FollowupInput
) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const bookingRef = `followup_${stage}`;
  const bookingUrl = buildSafeCheckoutUrl('/audit', to, { ref: bookingRef });

  let html = '';
  let text = '';
  let subject = '';

  if (stage === 'day2') {
    html = buildDay2Html({ firstName, companyName: cleanCompany, estimatedFunding, loginToken, to, unsubscribeToken });
    subject = cleanCompany
      ? `Verify the matched opportunities for ${cleanCompany}`
      : `Verify the matched opportunities in your funding report`;
    text = `Hi ${firstName},\n\nThank you for purchasing your Funding Match Report (${estimatedFunding} indicative range).\n\nYour $19 purchase credit brings a 1-on-1 Funding Eligibility Audit ($199 value) down to $180:\n${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;
  } else if (stage === 'day5') {
    html = buildDay5Html({ firstName, companyName: cleanCompany, loginToken, to, unsubscribeToken });
    subject = firstName !== 'Founder'
      ? `Questions about your funding assessment, ${firstName}?`
      : `Questions about your funding assessment?`;
    text = `Hi ${firstName},\n\nHave you reviewed your Funding Match Report? Apply your $19 credit toward a 1-on-1 Eligibility Audit ($180):\n${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;
  } else {
    html = buildDay10Html({ firstName, companyName: cleanCompany, loginToken, to, unsubscribeToken });
    subject = cleanCompany
      ? `Active program intakes & $19 credit for ${cleanCompany}`
      : `Active program intakes & your $19 Strategy Audit credit`;
    text = `Hi ${firstName},\n\nYour $19 report purchase credit remains active toward a 1-on-1 Funding Eligibility Audit ($180 instead of $199):\n${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;
  }

  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: `report-followup-${stage}`,
    companyName: cleanCompany,
  });
}
