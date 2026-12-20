import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  formatRegionPlain,
  isPlaceholderText,
  escapeHtml,
  buildSafeUnsubscribeUrl,
} from "./mailer";

export interface UpsellEmailParams {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  companyName?: string;
  province?: string;
  productPurchased?: string;
}

function wrapUpsellTemplate(contentHtml: string, unsubscribeToken: string | undefined, firstName: string) {
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const safeFirstName = escapeHtml(firstName || 'Founder');

  return `
    <div style="background-color:#f8fafc;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;margin:0;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05);">
        
        <!-- Header -->
        <div style="padding-bottom:18px;border-bottom:1px solid #f1f5f9;margin-bottom:24px;text-align:left;">
          <span style="font-size:18px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">FSI <span style="color:#059669;">Digital</span></span>
        </div>

        <!-- Body Content -->
        <div style="font-size:15px;color:#334155;line-height:1.6;text-align:left;">
          <p style="font-weight:600;margin-top:0;margin-bottom:16px;">Hi ${safeFirstName},</p>
          
          ${contentHtml}

        </div>

        <!-- Footer -->
        <div style="padding-top:24px;border-top:1px solid #f1f5f9;margin-top:32px;font-size:13px;color:#475569;text-align:left;line-height:1.5;">
          Best regards,<br/>
          <strong>Ashwani K</strong><br/>
          <span style="color:#64748b;font-size:12px;">Founder, FSI Digital · Replies: ashwani@fsidigital.ca</span>
          
          <div style="margin-top:24px;padding-top:16px;border-top:1px dashed #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;">
            FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br/>
            <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:8px;display:inline-block;">Unsubscribe from these emails</a>
          </div>
        </div>

      </div>
    </div>
  `;
}

// ── UPSELL EMAIL 1 (Day 2) ──
export async function sendUpsellEmail1({
  to,
  name,
  unsubscribeToken,
  companyName
}: UpsellEmailParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const bookingUrl = `https://www.fsidigital.ca/audit?utm_source=post_purchase&utm_medium=email&utm_campaign=upsell_1`;

  const html = wrapUpsellTemplate(`
    <p style="margin: 0 0 16px 0;">
      Your funding report is ready and highlights which programs match your profile. Turning matches into approvals depends on ordering applications properly and verifying specific expense rules before spending starts.
    </p>
    <p style="margin: 0 0 16px 0;">
      If you would like a hands-on walkthrough of your report, our 1-on-1 Strategy Audit reviews eligibility details, identifies potential disqualifiers, and sequences your next submissions (with your prior report purchase credited toward the session).
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${bookingUrl}" style="background-color:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(5,150,105,0.2);">
        Explore 1-on-1 Strategy Audit &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nYour funding report highlights which programs match your profile. Turning matches into approvals depends on submission sequencing and expense timing.\n\nIf you would like a walkthrough, review our 1-on-1 Strategy Audit here (with your prior report spend credited):\n${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject: `Your funding report is ready — next steps on eligibility & sequencing`, html, text, tagType: 'upsell-email-1', companyName: cleanCompany });
}

// ── UPSELL EMAIL 2 (Day 5) ──
export async function sendUpsellEmail2({
  to,
  name,
  unsubscribeToken,
  companyName,
  province
}: UpsellEmailParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const bookingUrl = `https://www.fsidigital.ca/audit?utm_source=post_purchase&utm_medium=email&utm_campaign=upsell_2`;
  const hasProvince = !isPlaceholderText(province);
  const displayProvince = hasProvince ? formatRegionPlain(province) : 'your jurisdiction';

  const html = wrapUpsellTemplate(`
    <p style="margin: 0 0 16px 0;">
      Many businesses in ${escapeHtml(displayProvince)} qualify for more than one program — for example pairing an equipment financing facility or tax credit with a hiring or training incentive.
    </p>
    <p style="margin: 0 0 16px 0;">
      Because federal and regional cost-sharing caps interact closely, our 1-on-1 Strategy Audit maps out which programs can be stacked cleanly for your exact timeline and payroll plan.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${bookingUrl}" style="background-color:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(5,150,105,0.2);">
        Schedule your 1-on-1 Strategy Audit &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nMany businesses in ${displayProvince} qualify to pair multiple programs when cost centers are sequenced properly.\n\nReview our 1-on-1 Strategy Audit here: ${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject: `How ${displayProvince} founders sequence complementary grants`, html, text, tagType: 'upsell-email-2', companyName: cleanCompany });
}

// ── UPSELL EMAIL 3 (Day 10) ──
export async function sendUpsellEmail3({
  to,
  name,
  unsubscribeToken,
  companyName
}: UpsellEmailParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const bookingUrl = `https://www.fsidigital.ca/audit?utm_source=post_purchase&utm_medium=email&utm_campaign=upsell_3`;

  const html = wrapUpsellTemplate(`
    <p style="margin: 0 0 16px 0;">
      Most government grant streams require applications before hiring or major project spending begins, so planning ahead of upcoming fiscal deadlines matters.
    </p>
    <p style="margin: 0 0 16px 0;">
      As a report customer, you can book a 1-on-1 Strategy Audit for <strong>$149</strong> instead of $199 using code <strong>REPORT50</strong>.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${bookingUrl}" style="background-color:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(5,150,105,0.2);">
        Book Strategy Audit with REPORT50 &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nAs a report customer, you can book a 1-on-1 Strategy Audit for $149 instead of $199 using code REPORT50.\n\nBook here: ${bookingUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject: `Report customer credit: $50 off your Strategy Audit`, html, text, tagType: 'upsell-email-3', companyName: cleanCompany });
}

// ── CUSTOMER FEEDBACK & SATISFACTION EMAIL (Day 14) ──
export async function sendFeedbackEmail({
  to,
  name,
  unsubscribeToken,
  companyName
}: UpsellEmailParams) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const feedbackUrl = `https://www.fsidigital.ca/contact?subject=Customer+Feedback`;

  const html = wrapUpsellTemplate(`
    <p style="margin: 0 0 16px 0;">
      It's been two weeks since you received your Funding Match Report. I'm reaching out directly to ask: <strong>How was your experience?</strong>
    </p>
    <p style="margin: 0 0 16px 0;">
      As the founder of FSI Digital, I personally review every piece of feedback to improve our reports, data accuracy, and tools.
    </p>
    <ul style="margin: 0 0 20px 0; padding-left: 20px;">
      <li>Did the report help you identify relevant funding options?</li>
      <li>Were there any specific features or grant programs you wish we covered?</li>
      <li>Did you encounter any issues with report delivery or data accuracy?</li>
    </ul>
    <p style="margin: 0 0 16px 0;">
      Simply reply directly to this email or click below to share your thoughts. Your feedback directly shapes our product roadmap.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${feedbackUrl}" style="background-color:#0f172a;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
        Share Brief Feedback &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nIt's been two weeks since you received your Funding Match Report. I'm reaching out directly to ask: How was your experience?\n\nAs the founder of FSI Digital, I personally review every piece of feedback to improve our reports, data accuracy, and tools.\n\nSimply reply directly to this email or share your thoughts here: ${feedbackUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject: `Quick question about your funding report (Founder check-in)`, html, text, tagType: 'customer-feedback', companyName: cleanCompany });
}
