import {
  sendEmail,
  getFirstName,
  escapeHtml,
  formatRegionPlain,
  formatIndustryPlain,
  isPlaceholderText,
  isUSMarket,
  buildSafeUnsubscribeUrl,
  buildSafeCheckoutUrl,
} from "./mailer";
import { generateFundingRecommendationPlatform } from "../products/report-generator";

function wrapCalculatorRecoveryTemplate(contentHtml: string, unsubscribeToken: string | undefined, firstName: string) {
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const safeFirstName = escapeHtml(firstName || 'Founder');

  return `
    <div style="background-color:#0f172a;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;margin:0;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px -5px rgba(0,0,0,0.3);">
        
        <!-- Header -->
        <div style="background-color:#020617;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;">
          <span style="font-size:20px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">FSI <span style="color:#10b981;">DIGITAL</span></span>
          <span style="float:right;font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:1px;padding:4px 10px;background-color:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);border-radius:6px;margin-top:2px;">
            Capital Intelligence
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
            You received this update after completing our Funding Decision Tool.<br>
            <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:8px;display:inline-block;">Unsubscribe from these memos</a>
          </div>
        </div>

      </div>
    </div>
  `;
}

/**
 * Calculator Recovery Email 1: Assessment Follow-Up (4h)
 */
export async function sendCalculatorRecoveryEmail1({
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
  const provPlain = formatRegionPlain(province);
  const indPlain = formatIndustryPlain(industry);
  const hasRealIndustry = !isPlaceholderText(industry) && indPlain.toLowerCase() !== 'business';
  const isUS = isUSMarket(province);

  const checkoutUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: provPlain !== 'Canada' ? provPlain : undefined,
    industry: hasRealIndustry ? indPlain : undefined,
    utm_source: 'calculator_recovery',
    utm_medium: 'email',
    utm_campaign: 'calc_recovery_day0_4h',
  });

  const subject = isUS
    ? `Your ${provPlain} R&D tax credit & SBIR funding summary`
    : `Your ${provPlain} payroll subsidy & grant matches are ready`;

  const hookHtml = isUS ? `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Many US businesses assume growth capital has to come from equity dilution or high-interest debt.
    </p>
    <p style="margin: 0 0 16px 0;">
      In practice, under <strong>IRC Section 41</strong>, eligible US companies can elect up to <strong>$500,000 in R&amp;D payroll tax offsets</strong>, alongside non-dilutive federal SBIR/STTR solicitations and state-level training or equipment incentives.
    </p>
    <p style="margin: 0 0 16px 0;">
      Earlier today, you ran your profile through our Funding Eligibility Calculator for <strong>${escapeHtml(provPlain)}</strong>${hasRealIndustry ? ` (${escapeHtml(indPlain)})` : ''}. We matched active federal and state programs aligned with your inputs.
    </p>
  ` : `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Paying 100 cents on the dollar for technical payroll or expansion often means missing non-dilutive reimbursements.
    </p>
    <p style="margin: 0 0 16px 0;">
      Depending on project scope, Canadian federal programs such as <strong>NRC-IRAP</strong> and <strong>SR&amp;ED</strong> reimburse a substantial share of eligible salaries, while regional streams in <strong>${escapeHtml(provPlain)}</strong> cover hiring, training, and equipment.
    </p>
    <p style="margin: 0 0 16px 0;">
      Earlier today, you completed our Funding Eligibility Calculator for <strong>${escapeHtml(provPlain)}</strong>${hasRealIndustry ? ` (${escapeHtml(indPlain)})` : ''}, identifying active government programs matching your profile.
    </p>
  `;

  const html = wrapCalculatorRecoveryTemplate(`
    ${hookHtml}
    
    <p style="margin: 0 0 20px 0; font-weight:600; color:#0f172a;">
      Your personalized Funding Match Report ($19 one-time) compiles each matching program's award range, eligibility rules, and direct application links:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Unlock My Funding Match Report ($19) &rarr;
      </a>
    </div>

    <p style="margin: 0; font-size:13px; color:#64748b; text-align:center;">
      Instant self-serve download · No recurring subscription · Questions? Reply or email ashwani@fsidigital.ca.
    </p>
  `, unsubscribeToken || '', firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nEarlier today you completed our Funding Eligibility Calculator for ${provPlain}. Under IRC Section 41 and federal SBIR/STTR programs, eligible businesses can offset payroll taxes or secure non-dilutive capital.\n\nUnlock your Funding Match Report ($19 one-time):\n${checkoutUrl}\n\nQuestions or checkout issues? Email ashwani@fsidigital.ca.\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nEarlier today you completed our Funding Eligibility Calculator for ${provPlain}. Federal programs like NRC-IRAP and SR&ED alongside provincial incentives can reimburse eligible hiring, R&D, and expansion expenses.\n\nUnlock your Funding Match Report ($19 one-time):\n${checkoutUrl}\n\nQuestions or checkout issues? Email ashwani@fsidigital.ca.\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'calc-recovery-email1' });
}

/**
 * Calculator Recovery Email 2: Saved Profile & Intake Breakdown (24h)
 */
export async function sendCalculatorRecoveryEmail2({
  to,
  name,
  loginToken,
  unsubscribeToken,
  province,
  industry,
  revenue,
  goal,
  estimatedMin,
  estimatedMax
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  province?: string;
  industry?: string;
  revenue?: string;
  goal?: string;
  estimatedMin: number;
  estimatedMax: number;
}) {
  const firstName = getFirstName(name);
  const provPlain = formatRegionPlain(province);
  const indPlain = formatIndustryPlain(industry);
  const hasRealIndustry = !isPlaceholderText(industry) && indPlain.toLowerCase() !== 'business';
  const revPlain = !isPlaceholderText(revenue) ? formatIndustryPlain(revenue) : '';
  const goalPlain = !isPlaceholderText(goal) ? formatIndustryPlain(goal) : '';
  const isUS = isUSMarket(province);

  const checkoutUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: provPlain !== 'Canada' ? provPlain : undefined,
    industry: hasRealIndustry ? indPlain : undefined,
    utm_source: 'calculator_recovery',
    utm_medium: 'email',
    utm_campaign: 'calc_recovery_day1_24h',
  });
  
  const subject = isUS
    ? `Your ${provPlain} funding estimate: $${estimatedMin.toLocaleString()}–$${estimatedMax.toLocaleString()}`
    : `Saved ${provPlain} funding breakdown: $${estimatedMin.toLocaleString()}–$${estimatedMax.toLocaleString()}`;

  const leadCopy = isUS ? `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Every year, federal and state agencies award billions in non-dilutive R&amp;D, equipment, and workforce funding without taking equity.
    </p>
    <p style="margin: 0 0 16px 0;">
      Most founders who miss these programs don't fail on merit — they discover the open solicitation after key project expenses have already been incurred.
    </p>
  ` : `
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Government grant and subsidy budgets operate on fixed intake windows throughout the fiscal year.
    </p>
    <p style="margin: 0 0 16px 0;">
      The main reason qualified businesses miss non-dilutive capital is applying after project milestones start or missing provincial intake cutoffs.
    </p>
  `;

  const html = wrapCalculatorRecoveryTemplate(`
    ${leadCopy}
    
    <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin:24px 0;">
      <div style="display:flex;justify-content:space-between;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
        <span style="font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Saved Assessment Profile</span>
        <span style="font-size:11px;font-weight:700;color:#059669;">PROGRAMS MATCHED</span>
      </div>
      <table style="width:100%;font-size:14px;color:#334155;">
        <tr>
          <td style="padding:4px 0;"><strong>Jurisdiction:</strong></td>
          <td style="text-align:right;color:#0f172a;font-weight:600;">${escapeHtml(provPlain)}</td>
        </tr>
        ${hasRealIndustry ? `
        <tr>
          <td style="padding:4px 0;"><strong>Sector Focus:</strong></td>
          <td style="text-align:right;color:#0f172a;font-weight:600;">${escapeHtml(indPlain)}</td>
        </tr>` : ''}
        ${revPlain ? `
        <tr>
          <td style="padding:4px 0;"><strong>Operating Stage:</strong></td>
          <td style="text-align:right;color:#0f172a;">${escapeHtml(revPlain)}</td>
        </tr>` : ''}
        ${goalPlain ? `
        <tr>
          <td style="padding:4px 0;"><strong>Primary Allocation:</strong></td>
          <td style="text-align:right;color:#0f172a;">${escapeHtml(goalPlain)}</td>
        </tr>` : ''}
        <tr>
          <td style="padding:10px 0 0 0;font-size:14px;color:#059669;border-top:1px solid #e2e8f0;"><strong>Indicative Program Range:</strong></td>
          <td style="padding:10px 0 0 0;text-align:right;font-size:16px;font-weight:900;color:#059669;border-top:1px solid #e2e8f0;">$${estimatedMin.toLocaleString()} – $${estimatedMax.toLocaleString()}</td>
        </tr>
      </table>
    </div>

    <p style="margin: 0 0 20px 0;">
      Your assessment is saved. Unlock your complete <strong>Funding Match Report ($19 one-time)</strong> to view each matched program, allowable expense rules, and official application links:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Unlock My Funding Matches ($19) &rarr;
      </a>
    </div>
  `, unsubscribeToken || '', firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nEvery year, US federal and state agencies award billions in non-dilutive capital without equity dilution.\n\nYour saved profile in ${provPlain} matched an indicative range of $${estimatedMin.toLocaleString()} - $${estimatedMax.toLocaleString()}.\n\nUnlock your Funding Match Report ($19):\n${checkoutUrl}\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nGovernment grant and subsidy budgets operate on fixed intake windows. Your saved profile in ${provPlain} matched an indicative range of $${estimatedMin.toLocaleString()} - $${estimatedMax.toLocaleString()}.\n\nUnlock your Funding Match Report ($19):\n${checkoutUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'calc-recovery-email2' });
}

/**
 * Calculator Recovery Email 3: Top matching programs + Bonus Checklists (72h)
 */
export async function sendCalculatorRecoveryEmail3({
  to,
  name,
  loginToken,
  unsubscribeToken,
  provinceCode,
  industryCode,
  revenueCode,
  goalCode
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  provinceCode?: string;
  industryCode?: string;
  revenueCode?: string;
  goalCode?: string;
}) {
  const firstName = getFirstName(name);
  const isUS = isUSMarket(provinceCode);
  const provParam = !isPlaceholderText(provinceCode) ? formatRegionPlain(provinceCode) : undefined;
  const indParam = !isPlaceholderText(industryCode) ? formatIndustryPlain(industryCode) : undefined;
  const checkoutUrl = buildSafeCheckoutUrl('/products/funding-match-report', to, {
    province: provParam,
    industry: indParam && indParam.toLowerCase() !== 'business' ? indParam : undefined,
    utm_source: 'calculator_recovery',
    utm_medium: 'email',
    utm_campaign: 'calc_recovery_day3_72h',
    bonus: 'cro_value_pack',
  });
  
  const subject = isUS
    ? `Top non-dilutive programs matched to your US profile`
    : `Top government funding programs matched to your profile`;

  const platformResult = generateFundingRecommendationPlatform({
    province: provinceCode || 'on',
    industry: industryCode || 'technology',
    revenue: revenueCode || 'pre-revenue',
    goal: goalCode || 'hiring'
  });

  const topPrograms = platformResult.primaryRecommendations.slice(0, 3);
  let programsHtml = "";
  let programsText = "";

  if (topPrograms.length > 0) {
    programsHtml = `<ul style="list-style-type:none;padding-left:0;margin:18px 0;font-size:14px;color:#334155;">`;
    topPrograms.forEach((p) => {
      programsHtml += `
        <li style="margin-bottom:10px;padding-left:24px;position:relative;">
          <span style="color:#059669;font-weight:bold;position:absolute;left:0;top:0;">✔</span>
          <strong>${escapeHtml(p.programName)}</strong><br>
          <span style="font-size:12px;color:#64748b;">${escapeHtml(p.agency)} · Type: ${escapeHtml(p.fundingType)} · Award Range: ${escapeHtml(p.fundingAmount)}</span>
        </li>
      `;
      programsText += `\n* ${p.programName} (Agency: ${p.agency}, Award Range: ${p.fundingAmount})`;
    });
    programsHtml += `</ul>`;
  } else {
    programsHtml = `
      <p style="margin: 16px 0; color:#475569;">
        We matched your profile against our active database of non-dilutive grant streams, wage subsidies, and tax credits.
      </p>
    `;
    programsText = `We matched your profile against non-dilutive grant streams, wage subsidies, and tax credits.`;
  }

  const provPlain = formatRegionPlain(platformResult.profile.provinceName || provinceCode);

  const html = wrapCalculatorRecoveryTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Generic grant lists waste time. Eligibility, timing, and cost-sharing rules determine which programs actually fit.
    </p>
    <p style="margin: 0 0 16px 0;">
      Our Funding Eligibility Calculator filtered active programs in <strong>${escapeHtml(provPlain)}</strong> based on your operating inputs.
    </p>
    
    <p style="margin: 16px 0 8px 0; font-weight:600; color:#0f172a;">
      Top matching programs identified for your profile:
    </p>

    ${programsHtml}

    <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:16px;margin:20px 0;font-size:13px;color:#1e3a8a;">
      <strong>Included Companion Resources (with your $19 report):</strong>
      <ul style="margin:8px 0 0 0;padding-left:20px;line-height:1.5;">
        <li style="margin-bottom:4px;"><strong>Capital Stacking Plan Checklist:</strong> Understand which grants and tax credits can legally combine.</li>
        <li style="margin-bottom:4px;"><strong>Pre-Submission Reviewer Checklist:</strong> Check your project summary against common scoring criteria.</li>
        <li style="margin-bottom:4px;"><strong>Filing Timeline Template:</strong> Sequence applications before hiring or equipment purchase dates.</li>
      </ul>
    </div>

    <p style="margin: 16px 0 20px 0;">
      Unlock your complete report for <strong>$19</strong> (one-time) with the checklists included automatically:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Unlock My Match Report ($19) &rarr;
      </a>
    </div>
  `, unsubscribeToken || '', firstName);

  const text = `Hi ${firstName},\n\nWe matched your business to top active programs in ${provPlain}:${programsText}\n\nUnlock your complete Funding Match Report ($19 one-time) with our Stacking, Reviewer Checklists, and Filing Timeline templates included:\n${checkoutUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'calc-recovery-email3' });
}

/**
 * Calculator Recovery Email 4: Stacking rules & compliance guide (7d Final)
 */
export async function sendCalculatorRecoveryEmail4({
  to,
  name,
  loginToken,
  unsubscribeToken,
  provinceCode,
  industryCode,
  revenueCode,
  goalCode
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
  provinceCode?: string;
  industryCode?: string;
  revenueCode?: string;
  goalCode?: string;
}) {
  const firstName = getFirstName(name);
  const isUS = isUSMarket(provinceCode);
  
  const subject = isUS
    ? `How US tech founders combine SBIR awards and IRC §41 credits`
    : `How to stack Canadian government grants (CRA compliance guide)`;
    
  const readMoreUrl = `https://www.fsidigital.ca/blog/irap-industrial-research-assistance-program-government-grants?utm_source=calculator_recovery&utm_medium=email&utm_campaign=calc_recovery_day7_educational`;

  const compliancePoints = isUS ? `
    <ul style="margin:8px 0 0 0;padding-left:20px;">
      <li style="margin-bottom:6px;"><strong>IRC §41 Payroll Tax Offset:</strong> Qualified small businesses (under $5M gross receipts, under 5 years old) can elect to apply up to $500,000 of R&amp;D credits directly against the employer portion of FICA payroll taxes.</li>
      <li style="margin-bottom:6px;"><strong>SBIR Cost Accounting:</strong> Federal grants (NSF, NIH, DOD) require strict indirect rate accounting. Direct project hours cannot overlap with general administrative payroll.</li>
      <li style="margin-bottom:6px;"><strong>State Matching Grants:</strong> Many states (e.g., NC, KY, OH, VA) offer 50%–100% matching grants for SBIR Phase I winners without surrendering equity.</li>
    </ul>
  ` : `
    <ul style="margin:8px 0 0 0;padding-left:20px;">
      <li style="margin-bottom:6px;"><strong>Proxy Tax Offsets:</strong> If you receive an IRAP wage subsidy for a developer, that funding amount reduces your eligible expenditure base for SR&amp;ED tax claims on Form T661.</li>
      <li style="margin-bottom:6px;"><strong>Separate Cost Centers:</strong> Track separate development sprints. Program A funds commercial adoption, while SR&amp;ED claims focus on technological uncertainty.</li>
      <li style="margin-bottom:6px;"><strong>Cost Share Ceilings:</strong> Most federal programs limit total stacked public co-funding (federal + provincial + municipal) to 75% or 85% of project costs.</li>
    </ul>
  `;

  const html = wrapCalculatorRecoveryTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      When combining non-dilutive government funding, the most critical compliance rule is <strong>capital stacking</strong>.
    </p>
    <p style="margin: 0 0 16px 0;">
      Claiming the exact same payroll dollar twice without proper cost-center tracking triggers audit adjustments or clawbacks.
    </p>
    
    <div style="background-color:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:16px;margin:20px 0;font-size:13.5px;color:#78350f;line-height:1.5;">
      <strong>Key Non-Dilutive Stacking &amp; Compliance Rules:</strong>
      ${compliancePoints}
    </div>

    <p style="margin: 16px 0 20px 0;">
      We documented the compliance framework and cost-center setup in our guide below:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(readMoreUrl)}" style="background-color:#1e293b;color:white;padding:13px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;">
        Read the Full Compliance Guide &rarr;
      </a>
    </div>
  `, unsubscribeToken || '', firstName);

  const text = isUS
    ? `Hi ${firstName},\n\nUnderstanding non-dilutive capital stacking (SBIR + IRC §41) prevents audit clawbacks.\n\nRead our compliance guide here:\n${readMoreUrl}\n\nBest,\nAshwani K\nFSI Digital`
    : `Hi ${firstName},\n\nUnderstanding stacking compliance rules (IRAP + SR&ED) is vital to avoid clawbacks.\n\nRead our full compliance guide here:\n${readMoreUrl}\n\nBest,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'calc-recovery-email4' });
}

/**
 * LTV Customer Success Trigger followup (Sent 7 days after purchase)
 */
export async function sendCustomerSuccessFollowup({
  to,
  name,
  loginToken,
  unsubscribeToken,
}: {
  to: string;
  name?: string;
  loginToken?: string;
  unsubscribeToken?: string;
}) {
  const firstName = getFirstName(name);
  const subject = `Have you started your government funding applications yet?`;
  
  const yesUrl = buildSafeCheckoutUrl('/products/toolkit', to, {
    utm_source: 'customer_success',
    utm_medium: 'email',
    utm_campaign: 'success_started_yes',
  });
  const noUrl = buildSafeCheckoutUrl('/products/bundle', to, {
    utm_source: 'customer_success',
    utm_medium: 'email',
    utm_campaign: 'success_started_no',
  });

  const html = wrapCalculatorRecoveryTemplate(`
    <p style="margin: 0 0 16px 0;">
      It has been a week since you unlocked your government funding matches. I wanted to follow up and check on your progress.
    </p>
    <p style="margin: 0 0 20px 0; font-weight: bold; text-align: center; color: #0f172a;">
      Have you started preparing your grant applications yet?
    </p>
    
    <table style="width: 100%; border-spacing: 12px; border-collapse: separate; margin: 10px 0 20px 0;">
      <tr>
        <td style="width: 50%; text-align: center; background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; color: #166534; font-size: 14px;"><strong>Yes, I'm writing it</strong></h4>
          <p style="margin: 0 0 14px 0; font-size: 11px; color: #166534;">I'm compiling proposal narratives and budgets myself.</p>
          <a href="${escapeHtml(yesUrl)}" style="background-color: #166534; color: white; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px; display: inline-block;">
            Get Writing Toolkit &rarr;
          </a>
        </td>
        <td style="width: 50%; text-align: center; background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; color: #1e40af; font-size: 14px;"><strong>No, not yet</strong></h4>
          <p style="margin: 0 0 14px 0; font-size: 11px; color: #1e40af;">I need stacking templates and compliance rules.</p>
          <a href="${escapeHtml(noUrl)}" style="background-color: #1e40af; color: white; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px; display: inline-block;">
            Get Stacking Bundle ($79) &rarr;
          </a>
        </td>
      </tr>
    </table>
    
    <p style="margin: 16px 0 0 0;">
      Need a quick pointer on where to begin? Reply directly to this email or write to <a href="mailto:ashwani@fsidigital.ca" style="color: #059669;">ashwani@fsidigital.ca</a>.
    </p>
  `, unsubscribeToken || '', firstName);

  const text = `Hi ${firstName},\n\nIt's been a week since you retrieved your funding matches. Have you started your applications yet?\n\n- YES (Get our Writing Toolkit package to accelerate): ${yesUrl}\n- NO (Get our Complete Stacking Bundle with compliance templates): ${noUrl}\n\nBest,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'customer-success-followup' });
}
