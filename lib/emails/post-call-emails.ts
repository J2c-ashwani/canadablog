import { sendEmail, getFirstName, stripPlaceholderText, escapeHtml, buildSafeUnsubscribeUrl } from './mailer';

function wrapAuditEmailShell(contentHtml: string, badgeLabel: string, unsubscribeUrl: string) {
  return `
    <div style="background-color:#f8fafc;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 1px 3px 0 rgba(0, 0, 0, 0.05);">
        <div style="padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; margin-bottom: 24px;">
          <span style="font-size: 18px; font-weight: 800; color: #0f172a;">FSI <span style="color: #059669;">Digital</span></span>
          <span style="float: right; background-color: #d1fae5; color: #065f46; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">${escapeHtml(badgeLabel)}</span>
        </div>
        ${contentHtml}
        <div style="padding-top:20px;border-top:1px solid #f1f5f9;margin-top:28px;">
          <p style="margin:0;font-size:14px;color:#475569;line-height:1.5;">
            Best regards,<br/>
            <strong>Ashwani K</strong><br/>
            <span style="color:#64748b;font-size:13px;">Founder, FSI Digital · ashwani@fsidigital.ca</span>
          </p>
        </div>
        <div style="margin-top:20px;padding-top:14px;border-top:1px dashed #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;">
          FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br/>
          <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:6px;display:inline-block;">Unsubscribe from email updates</a>
        </div>
      </div>
    </div>
  `;
}

export function buildPostCallSummaryHtml({
  firstName,
  companyName,
  unsubscribeToken,
}: {
  firstName: string;
  companyName?: string;
  unsubscribeToken?: string;
}) {
  const servicesUrl = `https://www.fsidigital.ca/services?ref=post_call_summary`;
  const cleanCompany = stripPlaceholderText(companyName);
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapAuditEmailShell(`
    <p style="font-size:15px;color:#334155;font-weight:600;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      It was great speaking with you today regarding the funding strategy${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}.
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Based on our discussion and matching criteria, here is a summary of the next steps we mapped out:
    </p>
    <ol style="font-size:14px;color:#475569;line-height:1.6;margin:15px 0 25px 20px;">
      <li style="margin-bottom: 8px;"><strong>Review Stacking Plan:</strong> Combine eligible R&amp;D or equipment incentives with hiring and training programs without double-claiming payroll lines.</li>
      <li style="margin-bottom: 8px;"><strong>Track Upcoming Intake Windows:</strong> Submit priority applications before project spending or hiring dates begin.</li>
      <li style="margin-bottom: 8px;"><strong>Apply Your Audit Credit:</strong> Your $199 research deposit is credited 100% toward our full writing and filing services if you proceed.</li>
    </ol>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      If you would like our team to draft proposals, structure budgets, and manage submission uploads, you can review our full services below:
    </p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${servicesUrl}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(5, 150, 105, 0.25);">
         Explore Full Filing Services &rarr;
      </a>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.5;margin-top:20px; text-align: center;">
      <em>Have questions about the audit report? Reply directly to this email and we will assist you.</em>
    </p>
  `, 'Audit Summary', unsubscribeUrl);
}

export function buildFilingOfferHtml({
  firstName,
  companyName,
  unsubscribeToken,
}: {
  firstName: string;
  companyName?: string;
  unsubscribeToken?: string;
}) {
  const servicesUrl = `https://www.fsidigital.ca/services?ref=filing_offer_7d`;
  const cleanCompany = stripPlaceholderText(companyName);
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapAuditEmailShell(`
    <p style="font-size:15px;color:#334155;font-weight:600;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      It has been a week since we ran your 1-on-1 Funding Eligibility Audit${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}.
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      If you plan to apply for grants, add technical staff, or prepare R&amp;D tax claims in the coming months, starting early gives you enough lead time to prepare budgets and narratives cleanly before intake deadlines close.
    </p>
    <div style="background-color: #f0fdf4; border: 1px dashed #4ade80; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #166534; font-weight: 600;">
        Reminder: Your $199 Audit Credit Remains Active
      </p>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #1e293b; line-height: 1.5;">
        Your $199 audit deposit is credited 100% toward our grant writing and filing service if you decide to have us handle proposals and portal submissions.
      </p>
    </div>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Review our deliverables and transparent scope options below:
    </p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${servicesUrl}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);">
         Apply $199 Credit &amp; Review Filing Scope &rarr;
      </a>
    </div>
  `, '$199 Credit Active', unsubscribeUrl);
}

export async function sendPostCallSummaryEmail({
  to,
  name,
  companyName,
  unsubscribeToken,
}: {
  to: string;
  name: string;
  companyName?: string;
  unsubscribeToken?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const subject = cleanCompany
    ? `Your Funding Strategy & Next Steps — ${cleanCompany}`
    : `Your Funding Strategy & Next Steps`;
  const html = buildPostCallSummaryHtml({ firstName, companyName: cleanCompany, unsubscribeToken });
  const text = `Hi ${firstName},\n\nIt was great speaking with you today regarding your funding strategy${cleanCompany ? ` for ${cleanCompany}` : ''}.\n\nReview our writing and filing services: https://www.fsidigital.ca/services`;
  
  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: 'audit_post_call_summary',
    companyName: cleanCompany,
  });
}

export async function sendFilingOffer7dEmail({
  to,
  name,
  companyName,
  unsubscribeToken,
}: {
  to: string;
  name: string;
  companyName?: string;
  unsubscribeToken?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const subject = cleanCompany
    ? `${cleanCompany}: Apply Your $199 Audit Credit Toward Grant Filing`
    : `Apply Your $199 Audit Credit Toward Grant Filing`;
  const html = buildFilingOfferHtml({ firstName, companyName: cleanCompany, unsubscribeToken });
  const text = `Hi ${firstName},\n\nIt has been a week since your Funding Audit. Apply your $199 credit toward grant application writing: https://www.fsidigital.ca/services`;
  
  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: 'audit_filing_offer_7d',
    companyName: cleanCompany,
  });
}

export function buildBookingReminderHtml({
  firstName,
  bookingUrl,
  unsubscribeToken,
}: {
  firstName: string;
  bookingUrl: string;
  unsubscribeToken?: string;
}) {
  const safeFirstName = escapeHtml(firstName || 'Founder');
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

  return wrapAuditEmailShell(`
    <p style="font-size:15px;color:#334155;font-weight:600;">Hi ${safeFirstName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Your $199 research deposit was successfully received — thank you!
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      The next step is to <strong>book your 30-minute strategy consultation</strong>. We will walk through your custom Funding Eligibility Report together, answer your questions, and map out your application sequence.
    </p>
    <div style="background-color: #f0fdf4; border: 1px dashed #4ade80; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #166534; font-weight: 600;">
        Your calendar booking link is ready — choose a convenient slot:
      </p>
    </div>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener noreferrer" 
         style="background-color: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(5, 150, 105, 0.25);">
         Book My Strategy Session &rarr;
      </a>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.5;margin-top:20px; text-align: center;">
      <em>If you have any questions before the call, reply directly to this email or write to ashwani@fsidigital.ca.</em>
    </p>
  `, 'Payment Received', unsubscribeUrl);
}

export async function sendBookingReminderEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  recoveryId
}: {
  to: string;
  name: string;
  loginToken?: string;
  unsubscribeToken?: string;
  recoveryId?: string;
}) {
  const firstName = getFirstName(name);
  const subject = `Next step: Book your strategy session`;
  
  const bookingParams = new URLSearchParams({ success: 'true' });
  if (loginToken) bookingParams.set('token', loginToken);
  if (recoveryId) bookingParams.set('rid', recoveryId);
  bookingParams.set('source', 'booking_reminder_email');
  const bookingUrl = `https://www.fsidigital.ca/booking?${bookingParams.toString()}`;
  
  const html = buildBookingReminderHtml({ firstName, bookingUrl, unsubscribeToken });
  const text = `Hi ${firstName},\n\nYour $199 research deposit was received. Next step: book your 30-minute strategy consultation here:\n${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;
  
  return sendEmail({
    to,
    subject,
    html,
    text,
    tagType: 'audit_booking_reminder',
  });
}

