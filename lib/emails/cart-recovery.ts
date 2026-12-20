import {
  sendEmail,
  getFirstName,
  stripPlaceholderText,
  escapeHtml,
  buildSafeUnsubscribeUrl,
  buildSafeCheckoutUrl,
} from "./mailer";
import { isLoginToken } from '@/lib/auth/subscriber-tokens';

function wrapCartRecoveryTemplate(contentHtml: string, unsubscribeToken: string, firstName: string) {
  const unsubscribeUrl = buildSafeUnsubscribeUrl(unsubscribeToken);
  const safeFirstName = escapeHtml(firstName || 'Founder');

  return `
    <div style="background-color:#0f172a;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;margin:0;">
      <div style="max-width:580px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px -5px rgba(0,0,0,0.3);">
        
        <!-- Header -->
        <div style="background-color:#020617;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;">
          <span style="font-size:20px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">FSI <span style="color:#10b981;">DIGITAL</span></span>
          <span style="float:right;font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:1px;padding:4px 10px;background-color:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);border-radius:6px;margin-top:2px;">
            Saved Order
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
            <span style="color:#64748b;font-size:12px;">Founder · FSI Digital · Checkout help: ashwani@fsidigital.ca</span>
          </div>
          
          <div style="margin-top:20px;padding-top:16px;border-top:1px dashed #cbd5e1;font-size:11px;color:#94a3b8;text-align:center;">
            FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada<br>
            This email was sent regarding your incomplete checkout session.<br>
            <a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;text-decoration:underline;margin-top:8px;display:inline-block;">Unsubscribe from these emails</a>
          </div>
        </div>

      </div>
    </div>
  `;
}

function recoveryProduct(productId?: string, priceShown?: string) {
  const products: Record<string, { name: string; path: string; price: string }> = {
    'funding-match-report': { name: 'Funding Match Report', path: '/products/funding-match-report', price: '$19' },
    'report_19': { name: 'Funding Match Report', path: '/products/funding-match-report', price: '$19' },
    'funding-roadmap': { name: 'Funding Strategy & Action Plan', path: '/products/action-plan', price: '$49' },
    'funding-bundle': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'premium_strategy_79': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'funding-toolkit': { name: 'Funding Application Toolkit', path: '/products/toolkit', price: '$29' },
    'funding-approval-library': { name: 'Funding Approval Library', path: '/products/approval-library', price: '$9' },
    'guide-companion-kit': { name: 'Application Companion Kit', path: '/products/companion-kit', price: '$9' },
    'strategy-audit': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'consultation': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'strategy-session': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'portfolio-assessment': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'strategy-vip': { name: 'Complete Funding Bundle', path: '/products/bundle', price: '$79' },
    'funding-membership': { name: 'Funding Watch Membership', path: '/products/membership', price: '$29' },
  };

  const normalized = (productId || '').toLowerCase().trim();
  if (normalized && normalized in products) return products[normalized];

  const priceClean = String(priceShown || '').replace(/[^0-9.]/g, '');
  if (priceClean === '499' || priceClean === '199') return products['funding-bundle'];
  if (priceClean === '79' || priceClean === '108') return products['funding-bundle'];
  if (priceClean === '49') return products['funding-roadmap'];
  if (priceClean === '29') return products['funding-toolkit'];
  if (priceClean === '9') return products['funding-approval-library'];

  return products['funding-match-report'];
}

function recoveryCheckoutUrl(path: string, email: string, campaign: string) {
  return buildSafeCheckoutUrl(path, email, {
    utm_source: 'cart_recovery',
    utm_medium: 'email',
    utm_campaign: campaign,
  });
}

// ── CART RECOVERY EMAIL 1 (45 minutes) ──
export async function sendCartRecoveryEmail1({
  to,
  name,
  loginToken,
  unsubscribeToken,
  companyName,
  priceShown,
  productId,
}: {
  to: string;
  name?: string;
  loginToken: string;
  unsubscribeToken: string;
  companyName?: string;
  priceShown?: string;
  productId?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const product = recoveryProduct(productId, priceShown);
  const checkoutUrl = recoveryCheckoutUrl(product.path, to, 'cart_day1');

  const html = wrapCartRecoveryTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      I saw you started checkout for your <strong>${escapeHtml(product.name)}</strong>${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''} but didn't reach the confirmation page.
    </p>
    <p style="margin: 0 0 16px 0;">
      Sometimes mobile browser popup blockers or interrupted payment redirects pause checkout before completion.
    </p>
    <p style="margin: 0 0 18px 0; background-color:#ecfdf5; border-left:4px solid #10b981; padding:12px 16px; color:#065f46; border-radius:4px; font-weight:500;">
      Your assessment inputs and selected report are saved — you can complete checkout anytime via the link below.
    </p>
    <p style="margin: 0 0 20px 0;">
      Resume checkout cleanly below (or reply / email ashwani@fsidigital.ca if you hit any payment issue):
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Resume Instant Access (${escapeHtml(product.price)}) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nI saw you started checkout for the ${product.name} but didn't reach confirmation. Your profile details are saved.\n\nResume checkout here:\n${checkoutUrl}\n\nIf you face any issue in checkout or payment, reply or email ashwani@fsidigital.ca.\n\nBest regards,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject: `Did your checkout freeze? (Your ${product.name})`, html, text, tagType: 'cart-recovery-1', companyName: cleanCompany });
}

// ── CART RECOVERY EMAIL 2 (24 hours) ──
export async function sendCartRecoveryEmail2({
  to,
  name,
  loginToken,
  unsubscribeToken,
  companyName,
  priceShown,
  productId,
}: {
  to: string;
  name?: string;
  loginToken: string;
  unsubscribeToken: string;
  companyName?: string;
  priceShown?: string;
  productId?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const product = recoveryProduct(productId, priceShown);
  const checkoutUrl = recoveryCheckoutUrl(product.path, to, 'cart_day3');

  const html = wrapCartRecoveryTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Hiring, software buildout, and equipment upgrades cost less when paired with non-dilutive subsidies and tax credits.
    </p>
    <p style="margin: 0 0 16px 0;">
      You started ordering the <strong>${escapeHtml(product.name)}</strong>${cleanCompany ? ` for <strong>${escapeHtml(cleanCompany)}</strong>` : ''}. It lists matching programs, allowable expense categories, award caps, and official application links in one place.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Complete Your Order (${escapeHtml(product.price)}) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nYour ${product.name} summarizes matching non-dilutive grants, subsidies, tax credits, and official portal links in one download.\n\nComplete checkout (${product.price}):\n${checkoutUrl}\n\nIf you face any payment issue, email ashwani@fsidigital.ca.\n\nBest regards,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject: `Stop paying 100% out of pocket for hiring & R&D`, html, text, tagType: 'cart-recovery-2', companyName: cleanCompany });
}

// ── CART RECOVERY EMAIL 3 (72 hours) ──
export async function sendCartRecoveryEmail3({
  to,
  name,
  loginToken,
  unsubscribeToken,
  companyName,
  priceShown,
  productId,
}: {
  to: string;
  name?: string;
  loginToken: string;
  unsubscribeToken: string;
  companyName?: string;
  priceShown?: string;
  productId?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const product = recoveryProduct(productId, priceShown);
  const checkoutUrl = recoveryCheckoutUrl(product.path, to, 'cart_day5');
  const subjectLabel = cleanCompany || (firstName !== 'Founder' ? firstName : 'your business');

  const html = wrapCartRecoveryTemplate(`
    <p style="margin: 0 0 16px 0; font-size:16px; color:#0f172a; font-weight:600;">
      Quick reminder that your saved ${escapeHtml(product.name)} checkout link is still ready whenever you are.
    </p>
    <p style="margin: 0 0 16px 0;">
      If you are still evaluating wage subsidies, R&amp;D tax credits, or expansion grants, you can complete checkout and get instant access to your PDF &amp; program breakdown below:
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(checkoutUrl)}" style="background-color:#059669;color:white;padding:15px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:15px;box-shadow:0 4px 10px rgba(5,150,105,0.25);">
        Complete Checkout &amp; Access Report (${escapeHtml(product.price)}) &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nQuick reminder that your saved ${product.name} checkout link is still ready:\n${checkoutUrl}\n\nQuestions or checkout issues? Email ashwani@fsidigital.ca.\n\nBest regards,\nAshwani K\nFSI Digital`;

  return sendEmail({ to, subject: `Your saved ${product.name} for ${subjectLabel} is ready`, html, text, tagType: 'cart-recovery-3', companyName: cleanCompany });
}

// ── REPORT NOT VIEWED RECOVERY EMAIL (24 hours after purchase) ──
export async function sendReportNotOpenedEmail({
  to,
  name,
  loginToken,
  unsubscribeToken,
  companyName
}: {
  to: string;
  name?: string;
  loginToken: string;
  unsubscribeToken: string;
  companyName?: string;
}) {
  const firstName = getFirstName(name);
  const cleanCompany = stripPlaceholderText(companyName);
  const hasLogin = isLoginToken(loginToken, loginToken);
  const reportUrl = hasLogin
    ? `https://www.fsidigital.ca/portfolio?token=${encodeURIComponent(loginToken)}&utm_source=cart_recovery&utm_medium=email&utm_campaign=report_not_viewed`
    : 'https://www.fsidigital.ca/calculator?utm_source=cart_recovery&utm_medium=email&utm_campaign=report_not_viewed';
  const subject = `Your Funding Opportunity Assessment is Ready`;

  const html = wrapCartRecoveryTemplate(`
    <p style="margin: 0 0 16px 0;">
      Thank you again for purchasing your assessment report.
    </p>
    <p style="margin: 0 0 20px 0;">
      We noticed you haven't opened your <strong>Funding Assessment</strong> report yet. It is compiled and ready to view, print, or download as a PDF inside your portal:
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${escapeHtml(reportUrl)}" style="background-color:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:14px;box-shadow:0 4px 6px -1px rgba(5,150,105,0.2);">
        View My Assessment Report &rarr;
      </a>
    </div>
  `, unsubscribeToken, firstName);

  const text = `Hi ${firstName},\n\nThank you again for purchasing your assessment report.\n\nWe noticed you haven't opened your report yet. It is ready to view, print, or download in your portal:\n${reportUrl}\n\nBest regards,\nAshwani K\nFounder, FSI Digital`;

  return sendEmail({ to, subject, html, text, tagType: 'report-not-viewed-recovery', companyName: cleanCompany });
}
