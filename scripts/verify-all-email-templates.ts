import assert from 'node:assert/strict';

process.env.GROWTH_ATTRIBUTION_SECRET =
  process.env.GROWTH_ATTRIBUTION_SECRET || 'verify-all-email-templates-secret-2026';

import {
  sendEmail,
  validateCustomerEmailContent,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
  sanitizeB2BCompanyName,
  formatRegionPlain,
  formatIndustryPlain,
} from '../lib/emails/mailer';
import {
  renderFundingLeakReceiptHtml,
  renderFundingLeakReceiptText,
  sendFundingLeakReceiptEmail,
  resolveRecommendedProduct,
} from '../lib/emails/funding-leak-receipt';
import {
  renderIntakeAllocationNoticeHtml,
  renderIntakeAllocationNoticeText,
  sendIntakeAllocationNoticeEmail,
} from '../lib/emails/intake-allocation-notice';
import {
  renderAdvisoryCloseoutMemoHtml,
  renderAdvisoryCloseoutMemoText,
  sendAdvisoryCloseoutMemoEmail,
} from '../lib/emails/advisory-closeout-memo';
import {
  sendCalculatorRecoveryEmail1,
  sendCalculatorRecoveryEmail2,
  sendCalculatorRecoveryEmail3,
  sendCalculatorRecoveryEmail4,
  sendCustomerSuccessFollowup,
} from '../lib/emails/calculator-recovery';
import {
  sendCartRecoveryEmail1,
  sendCartRecoveryEmail2,
  sendCartRecoveryEmail3,
  sendReportNotOpenedEmail,
} from '../lib/emails/cart-recovery';
import {
  sendAlertWelcomeEmail,
  sendAlertOpportunityEmail,
  sendAlertMatchReportEmail,
  sendAlertActionPlanEmail,
  sendAlertAuditEmail,
  sendAlertSuccessEmail,
  sendAlertAuditFollowupEmail,
  sendAlertReferralEmail,
} from '../lib/emails/alert-nurture';
import {
  sendUpsellEmail1,
  sendUpsellEmail2,
  sendUpsellEmail3,
  sendFeedbackEmail,
} from '../lib/emails/post-purchase-upsell';
import { sendFollowupEmail } from '../lib/emails/report-followups';
import {
  sendPostCallSummaryEmail,
  sendFilingOffer7dEmail,
  sendBookingReminderEmail,
} from '../lib/emails/post-call-emails';
import {
  getLeadSegmentation,
  sendNewFundingAlertEmail,
  sendFundingMatchUpdateEmail,
  sendMissingFundingAlertEmail,
  sendReactivationReminderEmail,
  sendReactivationCaseStudyEmail,
  sendReactivationLastChanceEmail,
  sendReactivationFinalCloseEmail,
  sendReactivationFounderEmail,
  sendNewsletterWelcomeEmail,
} from '../lib/emails/newsletter-marketing';
import { getB2BEmailContent } from '../lib/emails/b2b-outreach-templates';
import { sendSalesBlast1, sendSalesBlast2 } from '../lib/emails/sales-blast';
import { sendRevenueSprintOffer } from '../lib/emails/revenue-sprint';
import { SalesSequenceEngine } from '../lib/revenue-hunter/sequences/sales-sequence-engine';
import { PRODUCT_OFFERS } from '../lib/revenue-hunter/models/expected-revenue';
import {
  sendMCAAbandonmentEmail,
  sendMCAAbandonmentEmail2,
  sendMCAAbandonmentEmail3,
} from '../lib/emails/mca-abandonment';
import {
  sendMCAReadinessEmail1,
  sendMCAReadinessEmail2,
  sendMCAReadinessEmail3,
} from '../lib/emails/mca-readiness-upsell';
import { sendMCAReadinessReportDelivery } from '../lib/emails/mca-readiness-delivery';
import {
  sendMCARecoveryEmail1,
  sendMCARecoveryEmail2,
  sendMCARecoveryEmail3,
  sendMCARecoveryEmail4,
  sendMCARecoveryEmail5,
} from '../lib/emails/mca-recovery';
import { sendWeeklyDeltaAlertEmail } from '../lib/emails/weekly-alerts';
import { sendInstantProgramAlertEmail } from '../lib/emails/program-alert';
import { sendInactivityRecoveryEmail } from '../lib/emails/inactivity-alert';
import { sendScreenerRecoveryEmail } from '../lib/emails/screener-recovery';
import { sendTrialExpiryEmail } from '../lib/emails/trial-expiry';
import { buildMembershipBriefingHtml } from '../lib/emails/membership-briefing';
import { sendContactConfirmation } from '../lib/emails/contact-confirmation';
import {
  sendPartnerReceiptEmail,
  sendPartnerApprovalEmailAndAlert,
} from '../lib/emails/partner-inquiry';
import { buildPurchaseEmail } from '../lib/emails/product-purchase';
import { sendReportPurchaseEmail } from '../lib/emails/report-purchase';
import { sendOtpEmail } from '../lib/emails/otp-email';
import { sendStrategyRecoveryEmail } from '../lib/strategy-session/recovery-emails';
import { SubscriberRepository } from '../lib/leads/SubscriberRepository';
import { buildContextualOpenerFollowUp } from '../lib/agents/closed-loop-reply-agent';

type CapturedMail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  tagType?: string;
  companyName?: string;
};

function assertCleanPayload(label: string, payload: CapturedMail, options: { allowMissingUnsub?: boolean; allowLoginOnProduct?: boolean } = {}) {
  const { subject, html, text, tagType } = payload;
  assert.ok(subject && subject.trim().length > 5, `${label}: empty/short subject "${subject}"`);
  assert.ok(html && html.trim().length > 40, `${label}: empty/short html`);

  const guardResult = validateCustomerEmailContent({
    to: payload.to,
    subject,
    html,
    text,
    tagType,
  });
  assert.equal(guardResult.valid, true, `${label}: failed mailer guard -> ${guardResult.reason}`);

  const combined = `${subject}\n${html}\n${text || ''}`;
  const lowerCombined = combined.toLowerCase();

  assert(!/\bYour Company\b/.test(combined), `${label}: leaked "Your Company"`);
  assert(!/\bYour Enterprise\b/.test(combined), `${label}: leaked "Your Enterprise"`);
  assert(!/\bYour Business\b/.test(combined), `${label}: leaked "Your Business"`);
  assert(!/>\s*your (?:company|enterprise|business)(?!-)\s*</i.test(html), `${label}: leaked lowercase placeholder cell`);
  assert(!/\bNot established\b/.test(combined), `${label}: leaked "Not established"`);
  assert(!/\bUNKNOWN\b/.test(combined), `${label}: leaked "UNKNOWN"`);
  assert(!/Depends on each program/i.test(combined), `${label}: leaked "Depends on each program"`);
  assert(!/personally audited your company/i.test(combined), `${label}: leaked fabricated personal audit claim`);
  assert(!/TEMPORARY CUSTODY HOLD/i.test(combined), `${label}: leaked custody hold copy`);
  assert(!lowerCombined.includes('not provided'), `${label}: leaked "not provided"`);
  assert(!lowerCombined.includes('not_provided'), `${label}: leaked "not_provided"`);
  assert(!/>n\/a</i.test(html), `${label}: leaked >N/A<`);
  assert(!html.includes('250 Yonge St'), `${label}: leaked outdated 250 Yonge St address`);
  assert(!/\*\*[^*]+\*\*/.test(html), `${label}: leaked raw markdown **bold** inside HTML`);

  if (text) {
    assert(!/<(?:strong|p|br|div|span|a)\b/i.test(text), `${label}: leaked raw HTML tag inside plaintext`);
    assert(!/&amp;/.test(text), `${label}: leaked &amp; entity inside plaintext`);
  }

  // Unsubscribe token hygiene
  const unsubLinks = html.match(/https?:\/\/[^\s"'<>]*unsubscribe[^\s"'<>]*/gi) || [];
  for (const link of unsubLinks) {
    assert(!link.includes('login_v3_'), `${label}: leaked login_v3_ token in unsubscribe URL: ${link}`);
  }

  // Product / checkout URL hygiene
  if (!options.allowLoginOnProduct) {
    const checkoutLinks = html.match(/https?:\/\/[^\s"'<>]*\/(?:products\/|audit\b|membership(?:\/?(?:\?|$)))[^\s"'<>]*/gi) || [];
    for (const link of checkoutLinks) {
      assert(!link.includes('login_v3_'), `${label}: leaked login_v3_ token in checkout URL: ${link}`);
      assert(!/[?&]email=/i.test(link), `${label}: leaked raw email= query param in checkout URL: ${link}`);
    }
  }

  // Slug formatting checks
  assert(!/\bin (?:on|bc|ab|qc|mb|sk|ns|nb|az|tx|ny|fl|uk)\b/.test(combined), `${label}: leaked raw lowercase region slug`);
  assert(!/\bfor ai-ml\b/i.test(combined), `${label}: leaked raw ai-ml industry slug`);
  assert(!/\bin british-columbia\b/i.test(combined), `${label}: leaked raw hyphenated region slug`);
}

async function run() {
  const captured: CapturedMail[] = [];
  (global as any).mockSendEmailActive = true;
  (global as any).mockSendEmailCallback = (data: CapturedMail) => {
    captured.push(data);
  };

  const prevResendKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = prevResendKey || 're_mock_verify_all_templates';
  const originalFetch = global.fetch;
  global.fetch = (async (url: any, init: any) => {
    if (String(url).includes('api.resend.com/emails')) {
      const body = JSON.parse(String(init?.body || '{}'));
      const toAddr = Array.isArray(body.to) ? String(body.to[0] || '') : String(body.to || '');
      const typeTag = Array.isArray(body.tags)
        ? String(body.tags.find((t: any) => t?.name === 'type')?.value || 'resend-direct')
        : 'resend-direct';
      // Skip founder alert copy in partner approval dual-send
      if (!typeTag.includes('admin') && toAddr !== (process.env.ADMIN_ALERT_EMAIL || 'ashwani@fsidigital.ca')) {
        captured.push({
          to: toAddr,
          subject: String(body.subject || ''),
          html: String(body.html || ''),
          text: String(body.text || ''),
          tagType: typeTag,
        });
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'mock_direct_resend_id' }),
        text: async () => JSON.stringify({ id: 'mock_direct_resend_id' }),
      } as any;
    }
    return originalFetch(url, init);
  }) as any;

  const origGetSub = SubscriberRepository.getSubscriberByEmail;
  SubscriberRepository.getSubscriberByEmail = async () => null;

  console.log('🧪 Running full outbound email template + guard verification suite...');

  const baseEmail = 'founder@acmewidgets.com';
  const unsub = 'unsub_v1_test_token_123456';
  const login = 'login_v3_should_not_leak_token';

  // 0. Sanity-check sanitizer helpers
  assert.equal(formatRegionPlain('bc'), 'British Columbia');
  assert.equal(formatRegionPlain('az'), 'Arizona');
  assert.equal(formatRegionPlain('Your Company'), 'Canada');
  assert.equal(formatIndustryPlain('ai-ml'), 'AI & ML');
  const cleanedScrapedName = sanitizeB2BCompanyName('Y Combinator Scraper: Extract Data - Apify');
  assert(!cleanedScrapedName.includes('Scraper'), `sanitizeB2BCompanyName kept scraper junk: ${cleanedScrapedName}`);
  assert.equal(sanitizeB2BCompanyName('Your Business', 'modernmarks.ca'), 'Modernmarks');
  assert(!buildSafeUnsubscribeUrl(login).includes('login_v3_'), 'buildSafeUnsubscribeUrl stripped login_v3_');
  const checkoutUrl = buildSafeCheckoutUrl('/products/bundle', baseEmail, { province: 'bc', industry: 'construction' });
  assert(!checkoutUrl.includes('email='), 'buildSafeCheckoutUrl stripped raw email param');
  assert(checkoutUrl.includes('prefill_v1_'), 'buildSafeCheckoutUrl issued signed prefill token');

  // 1. Touch 1 / 2 / 3 Reactivation templates (Dirty placeholder inputs)
  const offer = resolveRecommendedProduct({ fundingAmount: '$250,000', readinessScore: 78, companySize: '10-49' });
  assert.equal(offer.priceAmount, 79);

  await sendFundingLeakReceiptEmail({
    to: 'owner@gmail.com',
    name: 'Jhasal',
    companyName: 'Your Company',
    province: 'bc',
    industry: 'construction',
    verifiedMatchCount: 3,
    topPrograms: [{ programName: 'NRC IRAP', agency: 'NRC', fundingAmount: '$50K-$500K' }],
    estimatedRange: '$50,000 - $250,000',
    loginToken: login,
    unsubscribeToken: unsub,
    referenceId: 'FSI-TEST01',
    dateFormatted: 'DEC 15, 2026',
  });
  await sendIntakeAllocationNoticeEmail({
    to: 'owner@gmail.com',
    name: 'Not provided',
    companyName: 'Your Enterprise',
    province: 'on',
    industry: 'ai-ml',
    verifiedMatchCount: 4,
    estimatedRange: '$100,000 - $500,000',
    loginToken: login,
    unsubscribeToken: unsub,
    referenceId: 'FSI-TEST02',
    dateFormatted: 'DEC 15, 2026',
  });
  await sendAdvisoryCloseoutMemoEmail({
    to: 'owner@gmail.com',
    name: 'Sarah',
    companyName: 'Your Business',
    province: 'british-columbia',
    industry: 'clean-tech',
    verifiedMatchCount: 2,
    loginToken: login,
    unsubscribeToken: unsub,
    referenceId: 'FSI-TEST03',
    dateFormatted: 'DEC 15, 2026',
  });

  // Also test HTML/text helpers with null match counts
  const t1RawHtml = renderFundingLeakReceiptHtml({
    firstName: 'Not provided',
    companyName: 'Your Company',
    province: 'Not provided',
    industry: 'Not provided',
    verifiedMatchCount: null,
    checkoutUrl,
    unsubscribeUrl: buildSafeUnsubscribeUrl(unsub),
    referenceId: 'FSI-NULL',
    dateFormatted: 'DEC 15, 2026',
  });
  const t1RawText = renderFundingLeakReceiptText({
    firstName: 'Not provided',
    companyName: 'Your Company',
    province: 'Not provided',
    industry: 'Not provided',
    verifiedMatchCount: null,
    checkoutUrl,
  });
  assertCleanPayload('renderFundingLeakReceipt(nullMatches)', {
    to: baseEmail,
    subject: 'Your Funding Profile Summary',
    html: t1RawHtml,
    text: t1RawText,
  });

  const t2RawHtml = renderIntakeAllocationNoticeHtml({
    firstName: 'Alex',
    companyName: 'Not provided',
    province: 'tx',
    industry: 'manufacturing',
    verifiedMatchCount: 3,
    checkoutUrl,
    unsubscribeUrl: buildSafeUnsubscribeUrl(unsub),
  });
  assertCleanPayload('renderIntakeAllocationNotice(dirty)', {
    to: baseEmail,
    subject: 'Your Texas Program Stacking Brief',
    html: t2RawHtml,
    text: renderIntakeAllocationNoticeText({
      firstName: 'Alex',
      companyName: 'Not provided',
      province: 'tx',
      industry: 'manufacturing',
      verifiedMatchCount: 3,
      checkoutUrl,
    }),
  });

  const t3RawHtml = renderAdvisoryCloseoutMemoHtml({
    firstName: 'Alex',
    companyName: 'Your Company',
    province: 'on',
    industry: 'agriculture',
    verifiedMatchCount: 2,
    checkoutUrl,
    unsubscribeUrl: buildSafeUnsubscribeUrl(unsub),
  });
  assertCleanPayload('renderAdvisoryCloseoutMemo(dirty)', {
    to: baseEmail,
    subject: 'Your Saved Ontario Funding Summary',
    html: t3RawHtml,
    text: renderAdvisoryCloseoutMemoText({
      firstName: 'Alex',
      companyName: 'Your Company',
      province: 'on',
      industry: 'agriculture',
      verifiedMatchCount: 2,
      checkoutUrl,
    }),
  });

  // 2. Calculator Recovery (1-4 + customer success)
  await sendCalculatorRecoveryEmail1({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'bc', industry: 'ai-ml' });
  await sendCalculatorRecoveryEmail2({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'on', industry: 'clean-tech', revenue: '$1M', goal: 'Hiring', estimatedMin: 50000, estimatedMax: 250000 });
  await sendCalculatorRecoveryEmail3({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, provinceCode: 'bc', industryCode: 'manufacturing', revenueCode: '500k', goalCode: 'equipment' });
  await sendCalculatorRecoveryEmail4({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, provinceCode: 'ab', industryCode: 'ai-ml', revenueCode: '500k', goalCode: 'rd' });
  await sendCustomerSuccessFollowup({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub });

  // 3. Cart Recovery (1-3 + report-not-opened)
  await sendCartRecoveryEmail1({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Company', priceShown: '19', productId: 'funding-match-report' });
  await sendCartRecoveryEmail2({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Not provided', priceShown: '79', productId: 'funding-bundle' });
  await sendCartRecoveryEmail3({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Acme Corp', priceShown: '49', productId: 'funding-roadmap' });
  await sendReportNotOpenedEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Business' });

  // 4. Alert Nurture (All 8)
  await sendAlertWelcomeEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'bc', industry: 'ai-ml' });
  await sendAlertOpportunityEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'on', industry: 'construction' });
  await sendAlertMatchReportEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'az', industry: 'healthcare' });
  await sendAlertActionPlanEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'qc', industry: 'manufacturing' });
  await sendAlertAuditEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'bc', industry: 'ai-ml' });
  await sendAlertSuccessEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'on', industry: 'software' });
  await sendAlertAuditFollowupEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'ab', industry: 'energy' });
  await sendAlertReferralEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, province: 'bc', industry: 'ai-ml' });

  // 5. Post-Purchase Upsell & Followups & Post-Call
  await sendUpsellEmail1({ to: baseEmail, name: 'Alex', unsubscribeToken: unsub, companyName: 'Your Company' });
  await sendUpsellEmail2({ to: baseEmail, name: 'Alex', unsubscribeToken: unsub, companyName: 'Your Enterprise', province: 'on' });
  await sendUpsellEmail3({ to: baseEmail, name: 'Alex', unsubscribeToken: unsub, companyName: 'Not provided' });
  await sendFeedbackEmail({ to: baseEmail, name: 'Alex', unsubscribeToken: unsub, companyName: 'Acme' });
  await sendFollowupEmail('day2', { to: baseEmail, name: 'Alex', companyName: 'Your Company', loginToken: login, unsubscribeToken: unsub, estimatedFunding: '$150,000' });
  await sendFollowupEmail('day5', { to: baseEmail, name: 'Alex', companyName: 'Not provided', loginToken: login, unsubscribeToken: unsub, estimatedFunding: '$150,000' });
  await sendFollowupEmail('day10', { to: baseEmail, name: 'Alex', companyName: 'Your Business', loginToken: login, unsubscribeToken: unsub, estimatedFunding: '$150,000' });
  await sendPostCallSummaryEmail({ to: baseEmail, name: 'Alex', companyName: 'Your Company', unsubscribeToken: unsub });
  await sendFilingOffer7dEmail({ to: baseEmail, name: 'Alex', companyName: 'Your Enterprise', unsubscribeToken: unsub });
  await sendBookingReminderEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, recoveryId: 'REC-123' });

  // 6. Newsletter Marketing (all builders + clean segmentation)
  const seg = getLeadSegmentation({ to: baseEmail, companyName: 'Your Company', industry: 'ai-ml', region: 'bc' });
  assert.equal(seg.companyName, '');
  assert.equal(seg.provinceName, 'British Columbia');
  await sendNewFundingAlertEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, programName: 'NRC IRAP', maxFundingAmount: '$250K', region: 'bc', industry: 'ai-ml', companyName: 'Your Company' });
  await sendFundingMatchUpdateEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, newProgramsCount: 3, newProgramsList: ['NRC IRAP', 'SR&ED', 'CanExport'], region: 'on', industry: 'ai-ml', companyName: 'Not provided' });
  await sendMissingFundingAlertEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, missingFundingAmount: '$150K', region: 'ab', industry: 'manufacturing', companyName: 'Your Business' });
  const reactData = { to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Company', industry: 'ai-ml', region: 'bc', fundingGoal: '$100k+', isNewsletterOnly: false };
  await sendReactivationReminderEmail(reactData);
  await sendReactivationCaseStudyEmail({ ...reactData, isNewsletterOnly: true });
  await sendReactivationLastChanceEmail(reactData);
  await sendReactivationFinalCloseEmail(reactData);
  await sendReactivationFounderEmail({ ...reactData, businessStage: 'Growth' });
  await sendNewsletterWelcomeEmail(baseEmail, 'Alex', login, unsub);

  // 7. B2B Outreach Templates, Sales Blast, Revenue Sprint, SalesSequenceEngine
  for (const stage of ['b2b_day1', 'b2b_day4', 'b2b_day7'] as const) {
    const b2b = getB2BEmailContent(stage, 'Alex', 'N/A', 'ON', 'general', unsub);
    assertCleanPayload(`getB2BEmailContent(${stage})`, { to: baseEmail, subject: b2b.subject, html: b2b.html, text: b2b.text, tagType: stage });
  }
  await sendSalesBlast1({ to: baseEmail, name: 'Alex', companyName: 'Your Business', region: 'bc', industry: 'ai-ml', loginToken: login, unsubscribeToken: unsub });
  await sendSalesBlast2({ to: baseEmail, name: 'Alex', companyName: 'Your Company', region: 'on', industry: 'construction', loginToken: login, unsubscribeToken: unsub });
  for (const offerId of ['funding-match-report', 'funding-roadmap', 'funding-bundle', 'funding-membership'] as const) {
    await sendRevenueSprintOffer({
      to: baseEmail,
      name: 'Alex',
      companyName: 'Your Company',
      industry: 'ai-ml',
      region: 'bc',
      loginToken: login,
      unsubscribeToken: unsub,
      offerId,
    });
  }
  for (const variant of ['standard', 'curiosity', 'direct'] as const) {
    const msg = SalesSequenceEngine.generateMessageForProspect(
      {
        leadEmail: baseEmail,
        leadName: 'Alex',
        companyName: 'Your Company',
        province: 'bc',
        industry: 'ai-ml',
        pDelivery: 0.9,
        pOpen: 0.4,
        pClick: 0.1,
        pCheckout: 0.05,
        pPayment: 0.02,
        recommendedOffer: PRODUCT_OFFERS.TIER_REPORT_19,
        expectedValueUSD: 19,
        confidenceScore: 0.8,
        priorityRankScore: 80,
      },
      variant,
      { loginToken: login, unsubscribeToken: unsub, rawRegion: 'bc', rawIndustry: 'ai-ml' }
    );
    assertCleanPayload(`SalesSequenceEngine(${variant})`, { to: baseEmail, subject: msg.subject, html: msg.htmlBody, text: msg.plainTextBody, tagType: 'revenue-hunter' });
  }

  // 8. MCA Abandonment, Readiness, Recovery
  await sendMCAAbandonmentEmail({ to: baseEmail, name: 'Alex', companyName: 'Your Business', unsubscribeToken: unsub });
  await sendMCAAbandonmentEmail2({ to: baseEmail, name: 'Alex', companyName: 'Your Company', unsubscribeToken: unsub });
  await sendMCAAbandonmentEmail3({ to: baseEmail, name: 'Alex', companyName: 'Not provided', unsubscribeToken: unsub });
  await sendMCAReadinessEmail1({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_0123456789abcdef0123456789abcdef', unsubscribeToken: unsub });
  await sendMCAReadinessEmail2({ to: baseEmail, name: 'Alex', companyName: 'Your Business', recoveryToken: 'mca_rec_0123456789abcdef0123456789abcdef', unsubscribeToken: unsub });
  await sendMCAReadinessEmail3({ to: baseEmail, name: 'Alex', companyName: 'Not provided', recoveryToken: 'mca_rec_0123456789abcdef0123456789abcdef', unsubscribeToken: unsub });
  await sendMCAReadinessReportDelivery({ to: baseEmail, name: 'Alex', companyName: 'Your Company', reportUrl: 'https://www.fsidigital.ca/mca/readiness-report?token=mca_rec_test', applicationId: 'MCA-001' });
  await sendMCARecoveryEmail1({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_test', unsubscribeToken: unsub });
  await sendMCARecoveryEmail2({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_test', unsubscribeToken: unsub });
  await sendMCARecoveryEmail3({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_test', unsubscribeToken: unsub });
  await sendMCARecoveryEmail4({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_test', unsubscribeToken: unsub });
  await sendMCARecoveryEmail5({ to: baseEmail, name: 'Alex', companyName: 'Your Company', recoveryToken: 'mca_rec_test', unsubscribeToken: unsub });

  // 9. Membership, Weekly Alerts, Program Alert, Inactivity, Screener, Trial Expiry, Contact, Partner, Purchase
  await sendWeeklyDeltaAlertEmail({
    to: baseEmail,
    name: 'Alex',
    loginToken: login,
    unsubscribeToken: unsub,
    companyName: 'Your Company',
    deltas: [{ name: 'NRC IRAP', fundingAmount: '$250K', fundingType: 'Grant', deltaType: 'NEW', changeDescription: 'Open intake window' }],
  });
  await sendInstantProgramAlertEmail({
    to: baseEmail,
    name: 'Alex',
    loginToken: login,
    unsubscribeToken: unsub,
    companyName: 'Your Enterprise',
    programName: 'SR&ED',
    fundingAmount: '$500K',
    fundingType: 'Tax Credit',
    description: 'Annual filing window active',
    severity: 'major',
  });
  await sendInactivityRecoveryEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Business' });
  await sendScreenerRecoveryEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Company' });
  await sendTrialExpiryEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Enterprise', day: 5 });
  await sendTrialExpiryEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Company', day: 7 });
  await sendTrialExpiryEmail({ to: baseEmail, name: 'Alex', loginToken: login, unsubscribeToken: unsub, companyName: 'Your Business', day: 10 });

  const memHtml = buildMembershipBriefingHtml({
    email: baseEmail,
    name: 'Alex',
    companyName: 'Your Company',
    province: 'bc',
    industry: 'ai-ml',
    loginToken: login,
    unsubscribeToken: unsub,
    briefingLabel: 'Weekly Radar 2026-W50',
    matches: [{ name: 'NRC IRAP', slug: 'irap', amount: '$250K', type: 'Grant', status: 'Open', matchScore: 92, deadline: 'Rolling', applicationUrl: 'https://www.fsidigital.ca/grants/irap', recentChange: 'Rolling intake' }],
  });
  assertCleanPayload('buildMembershipBriefingHtml', {
    to: baseEmail,
    subject: 'Funding Watch weekly radar — 2026-W50',
    html: memHtml,
    text: 'Funding Watch weekly radar ready.',
  });

  await sendContactConfirmation({ to: baseEmail, name: 'Alex', category: 'Estimate Request', messageSnippet: 'Ontario SaaS funding questions' });
  await sendPartnerReceiptEmail({ to: baseEmail, name: 'Alex', companyName: 'Acme Lending', leadType: 'Grant Buyers', geography: 'Canada', budget: '$2,500' });
  await sendPartnerApprovalEmailAndAlert({
    to: baseEmail,
    name: 'Alex',
    companyName: 'Acme Lending',
    leadType: 'Grant Buyers',
    geography: 'Canada',
    score: 90,
    phone: '416-555-0100',
    website: 'https://acme.example.com',
    existingVolume: '20',
    budget: '$2,500',
    purchaseModel: 'Pilot',
    decisionMakerRole: 'Founder',
    preferences: 'Ontario tech',
  });
  const purchaseEmail = buildPurchaseEmail({
    name: 'Alex',
    email: baseEmail,
    accessToken: 'acc_tok_123456',
    paypalOrderId: 'ORDER-123',
    productName: 'Complete Funding Blueprint',
    amount: '79',
  });
  assertCleanPayload('buildPurchaseEmail', { to: baseEmail, ...purchaseEmail });
  await sendReportPurchaseEmail({ to: baseEmail, name: 'Alex', loginToken: login, companyName: 'Your Company', readinessScore: 82, estimatedFunding: '$150,000' });
  await sendOtpEmail({ to: baseEmail, code: '482913' });
  for (const stage of ['initial', 'value_24h', 'objection_3d', 'final_7d'] as const) {
    await sendStrategyRecoveryEmail({ to: baseEmail, name: 'Alex', stage, recoveryId: 'REC-123' });
  }

  // 10. ClosedLoopReplyAgent stale subject + scraped sponsor sanitization
  const openerPlan = buildContextualOpenerFollowUp({
    eng: {
      email: baseEmail,
      campaign: 'reactivation',
      recipientId: 'rec_1',
      openedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      openedSubject: 'Following up on your on funding eligibility report',
      clickedAt: '',
      clickedTarget: '',
    },
    sub: {
      email: baseEmail,
      name: 'Alex',
      companyName: 'Your Company',
      region: 'bc',
      industry: 'ai-ml',
      isSubscribed: true,
      unsubscribeToken: unsub,
      loginToken: login,
    } as any,
    recipientEmail: baseEmail,
    unsubFooterUrl: buildSafeUnsubscribeUrl(unsub),
  });
  assert(!/\bon funding\b/i.test(openerPlan.subject), `ClosedLoop leaked stale "on funding" in subject: ${openerPlan.subject}`);
  assertCleanPayload('ClosedLoopReplyAgent.buildContextualOpenerFollowUp', {
    to: baseEmail,
    subject: openerPlan.subject,
    html: openerPlan.html,
    text: openerPlan.text,
    tagType: 'closed-loop-opener',
  });

  // Verify every single email captured through sendEmail() mock
  assert.ok(captured.length >= 60, `Expected >= 60 captured emails, got ${captured.length}`);
  for (let i = 0; i < captured.length; i++) {
    assertCleanPayload(`CapturedEmail[${i}:${captured[i].tagType || 'untagged'}]`, captured[i]);
  }
  console.log(`✅ Verified ${captured.length} dispatched templates + 8 direct HTML/text builders (all clean under dirty inputs!).`);

  // 11. Negative Enforcement Tests: sendEmail() MUST block bad content before provider dispatch!
  const negativeCases: Array<{ name: string; subject: string; html: string; text?: string; expectReason: RegExp }> = [
    {
      name: 'Placeholder Your Company',
      subject: 'Update',
      html: '<p>Prepared for <strong>Your Company</strong>.</p>',
      expectReason: /Your Company/i,
    },
    {
      name: 'Placeholder Your Enterprise',
      subject: 'Update',
      html: '<p>Holding file for Your Enterprise.</p>',
      expectReason: /Your Enterprise/i,
    },
    {
      name: 'Not established label',
      subject: 'Update',
      html: '<tr><td>Funding approved</td><td>Not established</td></tr>',
      expectReason: /Not established/i,
    },
    {
      name: 'UNKNOWN label',
      subject: 'Update',
      html: '<tr><td>Money lost</td><td>UNKNOWN</td></tr>',
      expectReason: /UNKNOWN/i,
    },
    {
      name: 'Raw Markdown bold in HTML',
      subject: 'Update',
      html: '<p>Apply **$19 purchase credit** today.</p>',
      expectReason: /markdown/i,
    },
    {
      name: 'login_v3_ inside unsubscribe link',
      subject: 'Update',
      html: '<p>Hello <a href="https://www.fsidigital.ca/subscribe/unsubscribe?token=login_v3_leak">Unsubscribe</a></p>',
      expectReason: /unsubscribe/i,
    },
    {
      name: 'Raw email= inside checkout link',
      subject: 'Update',
      html: '<p><a href="https://www.fsidigital.ca/products/bundle?email=test@example.com">Buy</a></p>',
      expectReason: /email|checkout/i,
    },
    {
      name: 'login_v3_ inside checkout link',
      subject: 'Update',
      html: '<p><a href="https://www.fsidigital.ca/products/bundle?token=login_v3_leak">Buy</a></p>',
      expectReason: /login|checkout/i,
    },
    {
      name: 'Raw HTML tag inside plain text',
      subject: 'Update',
      html: '<p>Clean HTML body</p>',
      text: 'Hello <strong>Founder</strong>, check your options.',
      expectReason: /HTML/i,
    },
  ];

  const preNegCount = captured.length;
  for (const nc of negativeCases) {
    const res = await sendEmail({
      to: baseEmail,
      subject: nc.subject,
      html: nc.html,
      text: nc.text ?? '',
      tagType: 'negative-guard-test',
    });
    assert.equal(res.success, false, `Negative test "${nc.name}" should have been blocked!`);
    assert.equal(res.skipped, true, `Negative test "${nc.name}" should report skipped=true`);
    assert.match(String(res.error || ''), nc.expectReason, `Negative test "${nc.name}" reason mismatch: ${res.error}`);
  }
  assert.equal(captured.length, preNegCount, 'Blocked negative emails must NOT reach provider dispatch');
  global.fetch = originalFetch;
  SubscriberRepository.getSubscriberByEmail = origGetSub;
  if (prevResendKey === undefined) {
    delete process.env.RESEND_API_KEY;
  } else {
    process.env.RESEND_API_KEY = prevResendKey;
  }
  console.log(`✅ Verified all ${negativeCases.length}/${negativeCases.length} negative guard blocks prevented dispatch.`);
  console.log('🎉 ALL OUTBOUND EMAIL TEMPLATES AND GUARDS PASSED!');
}

run().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
