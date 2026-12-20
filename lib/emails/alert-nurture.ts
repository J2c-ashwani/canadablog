import {
  sendEmail,
  getFirstName,
  formatRegionPlain,
  formatIndustryPlain,
  isPlaceholderText,
  escapeHtml,
  isUSMarket,
  buildSafeUnsubscribeUrl,
  buildSafeCheckoutUrl,
} from "./mailer";
import { isLoginToken } from "@/lib/auth/subscriber-tokens";

function buildPortfolioOrCalculatorUrl(loginToken?: string, source?: string): string {
  const path = isLoginToken(loginToken, loginToken) && loginToken
    ? `https://www.fsidigital.ca/portfolio?token=${encodeURIComponent(loginToken)}`
    : 'https://www.fsidigital.ca/calculator';
  const sep = path.includes('?') ? '&' : '?';
  return source ? `${path}${sep}source=${encodeURIComponent(source)}` : path;
}

function wrapAlertNurtureTemplate(contentHtml: string, unsubscribeToken: string | undefined, firstName: string) {
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const safeFirstName = escapeHtml(firstName || 'Founder');

  return `
    <div style="background-color:#0f172a;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;margin:0;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px -5px rgba(0,0,0,0.3);">
        
        <!-- Header -->
        <div style="background-color:#020617;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;">
          <span style="font-size:20px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">FSI <span style="color:#10b981;">DIGITAL</span></span>
          <span style="float:right;font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:1px;padding:4px 10px;background-color:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);border-radius:6px;margin-top:2px;">
            Funding Intelligence
          </span>
        </div>

        <!-- Body Content -->
        <div style="padding:32px 32px 24px 32px;font-size:15px;color:#1e293b;line-height:1.65;text-align:left;">
          <p style="font-size:16px;font-weight:700;margin-top:0;margin-bottom:18px;color:#0f172a;">Hi ${safeFirstName},</p>
          
          ${contentHtml}

        </div>

        <!-- Footer -->
        <div style="padding:24px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:13px;color:#475569;text-align:left;line-height:1.5;">
          <div style="margin-bottom:12px;">
            <strong>Ashwani K</strong><br/>
            <span style="color:#64748b;font-size:12px;">Founder · FSI Digital · Replies: ashwani@fsidigital.ca</span>
          </div>
          
          <div style="margin-top:20px;padding-top:16px;border-top:1px dashed #cbd5e1;font-size:11px;color:#94a3b8;text-align:center;">
            FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br>
            This alert update was sent to your subscribed founder email.<br>
            <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:8px;display:inline-block;">Unsubscribe from funding alerts</a>
          </div>
        </div>

      </div>
    </div>
  `;
}

/**
 * Day 1: Welcome to Deadline Alerts
 */
export async function sendAlertWelcomeEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const cleanProv = formatRegionPlain(province);
  const cleanInd = formatIndustryPlain(industry);
  const isUS = isUSMarket(province);

  const reportUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: cleanProv !== 'Canada' ? cleanProv : undefined,
    industry: !isPlaceholderText(industry) && cleanInd.toLowerCase() !== 'business' ? cleanInd : undefined,
    source: 'alert_nurture_welcome_upgrade',
  });
  const targetUrl = buildPortfolioOrCalculatorUrl(loginToken, 'alert_nurture_welcome');

  const subject = isUS
    ? `IRC §41 payroll tax offsets & SBIR programs in ${cleanProv}`
    : `How NRC-IRAP & SR&ED offset R&D payroll in ${cleanProv}`;

  const leadCopy = isUS ? `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Many tech founders overlook non-dilutive R&amp;D and hiring incentives while funding payroll entirely out of pocket.
    </p>
    <p style="margin: 0 0 16px 0;">
      Under <strong>IRC Section 41</strong>, qualified early-stage US companies can offset up to <strong>$500,000 in FICA payroll taxes</strong> against research expenses alongside federal SBIR/STTR grants.
    </p>
    <p style="margin: 0 0 16px 0;">
      We track active government solicitations across federal agencies and <strong>${escapeHtml(cleanProv)}</strong> for the <strong>${escapeHtml(cleanInd)}</strong> sector.
    </p>
  ` : `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Developer and R&amp;D payroll don't have to be paid 100 cents on the dollar out of operating cash.
    </p>
    <p style="margin: 0 0 16px 0;">
      Canadian federal ministries such as <strong>NRC-IRAP</strong> and <strong>SR&amp;ED</strong> reimburse up to <strong>64% of eligible technical salaries</strong> alongside provincial hiring and equipment incentives.
    </p>
    <p style="margin: 0 0 16px 0;">
      We track active non-dilutive programs across federal ministries and <strong>${escapeHtml(cleanProv)}</strong> for the <strong>${escapeHtml(cleanInd)}</strong> sector.
    </p>
  `;

  const html = wrapAlertNurtureTemplate(`
    ${leadCopy}
    
    <p style="margin: 0 0 20px 0; font-weight:600; color:#0f172a;">
      Want to inspect the active non-dilutive programs matched to your profile? Get your personalized <strong>Funding Match Report ($19)</strong>:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Unlock My Funding Match Report ($19) &rarr;
      </a>
    </div>

    <p style="margin: 0; font-size:13px; color:#64748b; text-align:center;">
      Or review your baseline matches in our <a href="${escapeHtml(targetUrl)}" style="color:#059669;text-decoration:underline;">funding assessment portal</a>.
    </p>
  `, unsubscribeToken, firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nUnder IRC §41, qualified US companies can offset up to $500k in payroll taxes alongside SBIR/STTR programs in ${cleanProv} (${cleanInd}).\n\nUnlock Funding Match Report ($19):\n${reportUrl}\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nNRC-IRAP and SR&ED alongside ${cleanProv} programs help refund eligible R&D and hiring expenses for ${cleanInd} businesses.\n\nUnlock Funding Match Report ($19):\n${reportUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-welcome' });
}

/**
 * Day 3: Funding Opportunity Highlight
 */
export async function sendAlertOpportunityEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const cleanProv = formatRegionPlain(province);
  const cleanInd = formatIndustryPlain(industry);
  const isUS = isUSMarket(province);

  const reportUrl = buildPortfolioOrCalculatorUrl(loginToken, 'alert_nurture_opportunity');
  
  const subject = isUS
    ? `Non-dilutive funding windows for ${cleanInd} in ${cleanProv}`
    : `Pre-approval deadlines for ${cleanInd} grants in ${cleanProv}`;

  const opportunityBody = isUS ? `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Government solicitations follow strict pre-approval deadlines.
    </p>
    <p style="margin: 0 0 16px 0;">
      Active federal and state solicitations for the <strong>${escapeHtml(cleanInd)}</strong> sector in <strong>${escapeHtml(cleanProv)}</strong> have quarterly or rolling cutoffs.
    </p>
    <p style="margin: 0 0 16px 0;">
      Many programs require approval before expenses are incurred — checking eligibility before hiring or equipment purchases makes a material difference.
    </p>
  ` : `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Government funding programs run on strict fiscal calendar deadlines.
    </p>
    <p style="margin: 0 0 16px 0;">
      Major provincial and federal programs for <strong>${escapeHtml(cleanInd)}</strong> businesses in <strong>${escapeHtml(cleanProv)}</strong> review allocations throughout the fiscal cycle.
    </p>
    <p style="margin: 0 0 16px 0;">
      If you plan to hire, buy equipment, or expand into new markets in the next 3 to 6 months, verifying eligibility before incurring expenses helps protect your claim.
    </p>
  `;

  const html = wrapAlertNurtureTemplate(`
    ${opportunityBody}
    
    <p style="margin: 0 0 20px 0; font-weight:600; color:#0f172a;">
      Review your personalized <strong>Funding Match Report</strong> to check deadline windows, match limits, and official links:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Get My Match Report ($19) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nApproaching deadlines for ${cleanInd} in ${cleanProv}. Most federal solicitations require pre-approval before expenses occur.\n\nGet Funding Match Report ($19):\n${reportUrl}\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nFiscal windows are active for ${cleanInd} in ${cleanProv}. Checking eligibility before hiring helps protect grant claims.\n\nGet Funding Match Report ($19):\n${reportUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-opportunity' });
}

export async function sendAlertMatchReportEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const cleanProv = formatRegionPlain(province);
  const isUS = isUSMarket(province);

  const reportUrl = buildPortfolioOrCalculatorUrl(loginToken, 'alert_nurture_pitch');
  
  const subject = isUS
    ? `Comparing your non-dilutive options in ${cleanProv}`
    : `Comparing federal & ${cleanProv} grants without guesswork`;

  const html = wrapAlertNurtureTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Navigating government funding shouldn't mean spending weeks sifting through outdated PDFs.
    </p>
    <p style="margin: 0 0 16px 0;">
      Instead of guessing which programs fit or applying to closed streams, you can review a structured shortlist matched against your sector, region, and spend focus.
    </p>
    <p style="margin: 0 0 20px 0;">
      For <strong>$19 (one-time)</strong>, our <strong>Funding Match Report</strong> organizes the active non-dilutive programs matching your inputs in <strong>${escapeHtml(cleanProv)}</strong>:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Claim My Match Report ($19) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nSave hours sorting through government portals. For $19 (one-time), view active non-dilutive grants and subsidies matching your business in ${cleanProv}.\n\nGet Funding Match Report ($19):\n${reportUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-pitch' });
}

export async function sendAlertActionPlanEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const cleanProv = formatRegionPlain(province);
  const cleanInd = formatIndustryPlain(industry);

  const planUrl = buildPortfolioOrCalculatorUrl(loginToken, 'alert_nurture_plan');
  const subject = `90-day funding execution sequence for ${cleanInd} (${cleanProv})`;

  const html = wrapAlertNurtureTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Knowing which grants exist is only half the picture — the sequencing determines what you can stack.
    </p>
    <p style="margin: 0 0 16px 0;">
      Applying in the wrong order or double-counting payroll lines can limit total co-funding eligibility.
    </p>
    <p style="margin: 0 0 20px 0;">
      Our <strong>Funding Strategy &amp; Action Plan ($49)</strong> gives you a prioritized 90-day submission sequence tailored to <strong>${escapeHtml(cleanProv)}</strong> (${escapeHtml(cleanInd)}):
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(planUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Unlock Action Plan ($49) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nSequencing matters in non-dilutive funding. Unlock your prioritized 90-day Funding Action Plan for ${cleanProv} (${cleanInd}):\n${planUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-plan' });
}

export async function sendAlertAuditEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const bundleUrl = buildSafeCheckoutUrl('/products/bundle', to, {
    source: 'alert_nurture_bundle',
  });
  const subject = `How founders combine grants & tax credits: Stacking Blueprint ($79 USD)`;

  const html = wrapAlertNurtureTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Strong non-dilutive strategies rarely rely on a single grant — they combine complementary federal and regional programs.
    </p>
    <p style="margin: 0 0 16px 0;">
      When properly separated by cost category, wage subsidies, R&amp;D tax credits, and equipment incentives can support a significant portion of eligible project budgets without equity dilution.
    </p>
    <p style="margin: 0 0 20px 0;">
      Our <strong>Complete Funding Bundle ($79 USD)</strong> includes the full program blueprint, proposal structure templates, and budget allocation spreadsheets:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(bundleUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Get Complete Funding Bundle ($79 USD) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nCombine complementary grants and tax credits cleanly with our Complete Funding Bundle ($79 USD):\n${bundleUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-audit' });
}

export async function sendAlertSuccessEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const dashboardUrl = buildPortfolioOrCalculatorUrl(loginToken, 'alert_nurture_success');
  const subject = `Your funding match dashboard is active`;

  const html = wrapAlertNurtureTemplate(`
    <p style="margin: 0 0 16px 0;">
      Your matched funding dashboard is active and ready to review.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(dashboardUrl)}" style="background-color:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
        Access My Dashboard &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nYour dashboard is active: ${dashboardUrl}\n\nBest,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-success' });
}

export async function sendAlertAuditFollowupEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const cleanProv = formatRegionPlain(province);
  const isUS = isUSMarket(province);

  const bundleUrl = buildSafeCheckoutUrl('/products/bundle', to, {
    source: 'alert_nurture_bundle_followup',
  });
  const subject = isUS
    ? `Cost-center rules for stacking SBIR & IRC §41`
    : `CRA compliance rules: stacking grants without clawbacks`;

  const complianceMemo = isUS ? `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Following up regarding your non-dilutive roadmap in <strong>${escapeHtml(cleanProv)}</strong>.
    </p>
    <p style="margin: 0 0 16px 0;">
      Pairing federal SBIR awards with state matching funds and IRC §41 payroll tax offsets works best when project hours and cost centers are kept clearly separated.
    </p>
  ` : `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Following up regarding your non-dilutive roadmap in <strong>${escapeHtml(cleanProv)}</strong>.
    </p>
    <p style="margin: 0 0 16px 0;">
      Pairing NRC-IRAP wage support with SR&amp;ED tax credits requires tracking separate project sprints and proxy assistance deductions on Form T661.
    </p>
  `;

  const html = wrapAlertNurtureTemplate(`
    ${complianceMemo}
    <p style="margin: 0 0 20px 0;">
      Our <strong>Complete Funding Bundle ($79 USD)</strong> includes the cost-allocation spreadsheets, proposal templates, and co-funding checklists:
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(bundleUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Get Complete Funding Bundle ($79 USD) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nKeep SBIR and IRC §41 cost centers separated cleanly with our Complete Funding Bundle ($79 USD):\n${bundleUrl}\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nManage IRAP and SR&ED stacking rules cleanly with our Complete Funding Bundle ($79 USD):\n${bundleUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-audit-followup' });
}

export async function sendAlertReferralEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
}) {
  const firstName = getFirstName(name);
  const shareUrl = `https://www.fsidigital.ca/calculator?source=referral`;
  
  const subject = `Share our free Funding Eligibility Calculator`;

  const html = wrapAlertNurtureTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Know another founder planning hiring, R&amp;D, or equipment investments this year?
    </p>
    <p style="margin: 0 0 20px 0;">
      Feel free to share our free Funding Eligibility Calculator so they can check which non-dilutive grants and tax credits match their business:
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(shareUrl)}" style="background-color:#0f172a;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
        Check Your Funding Eligibility &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nKnow another founder planning hiring or R&D investments? Share our free Funding Eligibility Calculator:\n${shareUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'alert-nurture-referral' });
}
