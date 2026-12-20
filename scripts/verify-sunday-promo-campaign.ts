import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PromoCheckoutError,
  SUNDAY_PROMO_CODE,
  SUNDAY_PROMO_EXPIRES_AT_ISO,
  evaluateProductPromo,
} from '../lib/products/sunday-promo';
import { buildServerCheckout } from '../lib/products/checkout';
import {
  CHECKOUT_SUPPORT_LINE,
  assignSubjectVariant,
  buildSundayPromoEmail,
  evaluateSundayCampaignEligibility,
  getTimezoneBucketForSubscriber,
  isWindowOpenForBucket,
  type EligibilityContext,
} from '../lib/campaigns/sunday-offer';
import {
  createCheckoutPrefillToken,
  isLoginToken,
  matchesCheckoutPrefillDigest,
  verifyCheckoutPrefillToken,
} from '../lib/auth/subscriber-tokens';
import { buildPurchaseEmail } from '../lib/emails/product-purchase';
import type { SubscriberProfile } from '../lib/leads/SubscriberRepository';

async function run() {
  const beforeExpiryMs = Date.parse('2026-12-13T18:00:00.000Z'); // 1:00 PM EST Dec 13
  const afterExpiryMs = Date.parse('2026-12-14T05:00:05.000Z');  // 12:00:05 AM EST Dec 14

  // 1. Promo evaluation unit checks
  const validEval = evaluateProductPromo({
    productId: 'funding-match-report',
    promoCode: 'sunday9',
    regularPriceUsd: 19,
    nowMs: beforeExpiryMs,
  });
  assert.equal(validEval.applied, true);
  assert.equal(validEval.valid, true);
  assert.equal(validEval.expired, false);
  assert.equal(validEval.unitPriceUsd, 9);
  assert.equal(validEval.savingsUsd, 10);

  const expiredEval = evaluateProductPromo({
    productId: 'funding-match-report',
    promoCode: SUNDAY_PROMO_CODE,
    regularPriceUsd: 19,
    nowMs: afterExpiryMs,
  });
  assert.equal(expiredEval.applied, false);
  assert.equal(expiredEval.expired, true);
  assert.equal(expiredEval.unitPriceUsd, 19);
  assert.match(expiredEval.reason, /expired/i);

  const invalidProductEval = evaluateProductPromo({
    productId: 'funding-bundle',
    promoCode: SUNDAY_PROMO_CODE,
    regularPriceUsd: 79,
    nowMs: beforeExpiryMs,
  });
  assert.equal(invalidProductEval.applied, false);
  assert.equal(invalidProductEval.invalidCode, true);
  assert.equal(invalidProductEval.unitPriceUsd, 79);

  // 2. Server checkout enforcement checks (guest mode avoids live Sheets lookup)
  const promoCheckout = await buildServerCheckout(
    {
      productId: 'funding-match-report',
      email: '',
      name: 'Alex',
      guestCheckout: true,
      promoCode: 'SUNDAY9',
      profileData: { province: 'ON', industry: 'technology' },
    },
    { nowMs: beforeExpiryMs }
  );
  assert.equal(promoCheckout.baseAmount, 9);
  assert.equal(promoCheckout.expectedAmount, 9);
  assert.equal(promoCheckout.attribution.promoCode, 'SUNDAY9');
  assert.equal(promoCheckout.promo?.applied, true);

  const regularCheckout = await buildServerCheckout(
    {
      productId: 'funding-match-report',
      email: '',
      name: 'Alex',
      guestCheckout: true,
      profileData: { province: 'ON' },
    },
    { nowMs: beforeExpiryMs }
  );
  assert.equal(regularCheckout.baseAmount, 19);
  assert.equal(regularCheckout.expectedAmount, 19);
  assert.equal(regularCheckout.promo, undefined);

  const roadmapCheckout = await buildServerCheckout(
    {
      productId: 'funding-roadmap',
      email: '',
      name: 'Alex',
      guestCheckout: true,
      profileData: { province: 'ON' },
    },
    { nowMs: beforeExpiryMs }
  );
  assert.equal(roadmapCheckout.expectedAmount, 49, '$49 product remains unchanged');

  const bundleCheckout = await buildServerCheckout(
    {
      productId: 'funding-bundle',
      email: '',
      name: 'Alex',
      guestCheckout: true,
      profileData: { province: 'ON' },
    },
    { nowMs: beforeExpiryMs }
  );
  assert.equal(bundleCheckout.expectedAmount, 79, '$79 product remains unchanged');

  await assert.rejects(
    buildServerCheckout(
      {
        productId: 'funding-match-report',
        email: '',
        name: 'Alex',
        guestCheckout: true,
        promoCode: 'SUNDAY9',
        profileData: { province: 'ON' },
      },
      { nowMs: afterExpiryMs }
    ),
    (err: unknown) => err instanceof PromoCheckoutError && err.promoExpired === true && err.status === 410 && err.regularPriceUsd === 19
  );

  // 3. CASL + Partner Exclusions
  const context: EligibilityContext = {
    partnerEmails: new Set(['partner@accelerator.ca']),
    buyerEmails: new Set(['buyer@company.ca']),
    suppressedEmails: new Set(['bounced@company.ca']),
    quarantinedEmails: new Set(['bot@spam.ca']),
    deadMxDomains: new Set(['yguygiuy.com']),
    alreadySentEmails: new Set(['alreadysent@company.ca']),
  };

  const baseSub: SubscriberProfile = {
    email: 'owner@ontariobistro.ca',
    name: 'Samira Patel',
    companyName: 'Bistro North Inc.',
    country: 'Canada',
    region: 'ON',
    industry: 'Hospitality & Tourism',
    companySize: '10-49',
    fundingInterests: ['Grants'],
    isSubscribed: true,
    unsubscribeToken: 'unsub_v3_test123',
    loginToken: 'login_v3_test123',
    engagementScore: 90,
    source: 'Newsletter Subscription',
    timestamp: '2026-04-01T12:00:00.000Z',
    fundingAmount: '$50,000 - $150,000',
    fundingPurpose: 'hiring',
  };

  assert.equal(evaluateSundayCampaignEligibility(baseSub, context, beforeExpiryMs).eligible, true);
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'normansonkee@gmail.com', name: 'grant-x', source: 'AI Grant Finder', timestamp: '2026-11-01T00:00:00.000Z' }, context, beforeExpiryMs).exclusionReason,
    'b2b_or_partner'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'partner@accelerator.ca' }, context, beforeExpiryMs).exclusionReason,
    'b2b_or_partner'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'jhasalcreativepeople@gmail.com' }, context, beforeExpiryMs).exclusionReason,
    'test_or_internal'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'buyer@company.ca' }, context, beforeExpiryMs).exclusionReason,
    'existing_buyer'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'bounced@company.ca' }, context, beforeExpiryMs).exclusionReason,
    'bounced_or_suppressed'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, email: 'bad@yguygiuy.com' }, context, beforeExpiryMs).exclusionReason,
    'invalid_mx_domain'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, source: 'Contact Form - General', timestamp: '2026-02-01T00:00:00.000Z' }, context, beforeExpiryMs).exclusionReason,
    'casl_consent_expired_or_missing'
  );
  assert.equal(
    evaluateSundayCampaignEligibility({ ...baseSub, source: 'Contact Form - Grant Calculator', timestamp: '2026-10-01T00:00:00.000Z' }, context, beforeExpiryMs).eligible,
    true
  );
  assert.equal(
    evaluateSundayCampaignEligibility({
      ...baseSub,
      leadActivity: JSON.stringify({ lastContactedAt: new Date(beforeExpiryMs - 6 * 60 * 60 * 1000).toISOString() }),
    }, context, beforeExpiryMs).exclusionReason,
    'recent_48h_contact'
  );

  // 4. Timezone buckets & windows
  assert.equal(getTimezoneBucketForSubscriber({ ...baseSub, region: 'BC' }), 'PT');
  assert.equal(getTimezoneBucketForSubscriber({ ...baseSub, region: 'AB' }), 'MT');
  assert.equal(getTimezoneBucketForSubscriber({ ...baseSub, region: 'MB' }), 'CT');
  assert.equal(getTimezoneBucketForSubscriber({ ...baseSub, region: 'ON' }), 'ET');
  assert.equal(getTimezoneBucketForSubscriber({ ...baseSub, region: 'NS' }), 'AT');
  assert.equal(isWindowOpenForBucket('ET', Date.parse('2026-12-13T14:05:00.000Z')), true);
  assert.equal(isWindowOpenForBucket('PT', Date.parse('2026-12-13T14:05:00.000Z')), false);
  assert.equal(isWindowOpenForBucket('ET', afterExpiryMs), false);

  // 5. Scoped time-limited prefill token security + email formatting checks
  const testSecret = 'test_sunday_prefill_hmac_secret';
  const scopedPrefill = createCheckoutPrefillToken('owner@ontariobistro.ca', {
    nowMs: beforeExpiryMs,
    expiresAtMs: afterExpiryMs - 10_000,
    secret: testSecret,
  });
  assert.ok(scopedPrefill.startsWith('prefill_v1_'), 'Issues dedicated prefill_v1_ prefix');
  assert.equal(isLoginToken(scopedPrefill, 'login_v3_test123'), false, 'Prefill token can NEVER pass account isLoginToken checks');
  const decodedPrefillJson = Buffer.from(scopedPrefill.slice('prefill_v1_'.length).split('.')[0], 'base64url').toString('utf8');
  assert.ok(!decodedPrefillJson.includes('@') && !decodedPrefillJson.includes('ontariobistro'), 'Prefill URL token embeds zero plaintext/base64 email PII');
  const verifiedPrefill = verifyCheckoutPrefillToken(scopedPrefill, { nowMs: beforeExpiryMs, secret: testSecret });
  assert.ok(verifiedPrefill && matchesCheckoutPrefillDigest(verifiedPrefill.rid, 'owner@ontariobistro.ca', testSecret), 'Digest matches rightful subscriber');
  assert.equal(verifyCheckoutPrefillToken(scopedPrefill, { nowMs: afterExpiryMs, secret: testSecret }), null, 'Expired prefill token fails closed');
  assert.equal(verifyCheckoutPrefillToken(`${scopedPrefill}tampered`, { nowMs: beforeExpiryMs, secret: testSecret }), null, 'Tampered prefill token fails closed');

  const foodSub: SubscriberProfile = {
    ...baseSub,
    name: 'Alex',
    companyName: 'Maple Ridge Bakery & Cafe Ltd.',
    industry: 'Food & Beverage / Hospitality',
    fundingAmount: '$50,000 - $150,000',
    fundingPurpose: 'equipment',
    source: 'Contact Form - Grant Calculator',
  };

  const richA = buildSundayPromoEmail({
    subscriber: foodSub,
    prefillToken: scopedPrefill,
    unsubscribeToken: 'unsub_v3_test123',
    subjectVariant: 'A',
    businessAddress: 'Verified Test Address, Toronto, ON',
  });
  assert.equal(richA.subject, 'Alex, your personalized funding report — $9 today only');
  assert.equal(richA.previewText, 'Discover funding opportunities matched to Maple Ridge Bakery & Cafe Ltd. Save 53% before midnight ET.');
  assert.ok(!richA.previewText.includes('..'), 'Preview text never has double period');
  assert.ok(!richA.subject.includes('[INTERNAL TEST]'), 'Never emits internal test label');
  assert.ok(!richA.promoUrl.includes('login_v3_'), 'Promo URL never leaks reusable login_v3_ account credentials');
  assert.ok(richA.promoUrl.includes('token=prefill_v1_'), 'Promo URL embeds scoped prefill_v1_ token');
  assert.ok(!richA.html.includes('&amp;amp;'), 'No double-escaped entities in HTML');
  assert.ok(!richA.text.includes('&amp;'), 'No raw HTML entities in plain text');
  assert.ok(richA.text.includes('relevant to your food & beverage / hospitality business'), 'Plain text renders decoded ampersand cleanly');
  assert.ok(richA.text.includes('Maple Ridge Bakery & Cafe Ltd.'), 'Plain text renders company ampersand cleanly');
  assert.ok(richA.html.includes('<s style="text-decoration:line-through;'), 'Uses HTML <s> strikethrough tag for regular price');
  assert.ok(richA.html.includes('Today Only: $9 USD'), 'Displays capitalized Today Only: $9 USD');
  assert.ok(richA.html.includes('Save $10 &mdash; 53% OFF'), 'Displays updated Save $10 — 53% OFF');
  assert.ok(richA.html.includes('bgcolor="#059669"') && richA.html.includes('Get My Personalized Funding Report &rarr;'), 'Renders table-based HTML CTA button with updated copy');
  assert.ok(richA.html.includes('Offer expires December 13 at 11:59 PM ET'), 'Shows concise ET expiry under CTA');
  assert.ok(richA.html.includes('Key eligibility criteria to help you assess your qualification.'), 'Uses updated non-repetitive benefit copy');
  assert.ok(richA.text.startsWith('FSI Digital | Sunday Funding Special\n\nHi Alex,'), 'Plain text opens with separated header and greeting');
  assert.ok(richA.html.includes('Verified Test Address, Toronto, ON'), 'Supports verified business address');
  assert.ok(richA.html.includes('ashwani@fsidigital.ca'), 'HTML includes support email');
  assert.ok(richA.text.includes(CHECKOUT_SUPPORT_LINE), 'Plain text includes required support line');
  assert.ok(richA.text.includes('/subscribe/unsubscribe?token=unsub_v3_test123'), 'Unsubscribe URL present');

  const richB = buildSundayPromoEmail({
    subscriber: foodSub,
    prefillToken: scopedPrefill,
    unsubscribeToken: 'unsub_v3_test123',
    subjectVariant: 'B',
  });
  assert.equal(richB.subject, 'Maple Ridge Bakery & Cafe Ltd.: Your exclusive $10 saving');
  assert.ok(!richB.subject.includes('&amp;'), 'Subject B never leaks &amp;');

  const richC = buildSundayPromoEmail({
    subscriber: baseSub,
    prefillToken: scopedPrefill,
    unsubscribeToken: 'unsub_v3_test123',
    subjectVariant: 'C',
  });
  assert.equal(richC.subject, 'Planning business funding for 2027? Today only, $9');
  assert.ok(richC.text.includes('You previously subscribed to FSI Digital funding updates'), 'Newsletter intro matches opt-in source');

  // Verify A/B/C weighted deterministic split (~40/30/30)
  const counts = { A: 0, B: 0, C: 0 };
  for (let i = 0; i < 500; i++) {
    counts[assignSubjectVariant(`user${i}@example.ca`)]++;
  }
  assert.ok(counts.A > 150 && counts.B > 100 && counts.C > 100, `Expected balanced 40/30/30 distribution, got ${JSON.stringify(counts)}`);

  const fallbackEmail = buildSundayPromoEmail({
    subscriber: {
      ...baseSub,
      name: 'Founder',
      companyName: 'Not provided',
      region: 'National',
      industry: 'Other',
      fundingAmount: 'N/A',
      fundingPurpose: '',
    },
    unsubscribeToken: 'unsub_v3_fallback',
  });
  assert.ok(fallbackEmail.text.includes('\n\nHi there,\n'), 'Falls back cleanly when name is placeholder');
  assert.ok(!fallbackEmail.text.includes('Not provided'), 'Strips placeholder company');
  assert.ok(!fallbackEmail.text.includes('Founder'), 'Strips Founder placeholder');
  assert.ok(fallbackEmail.text.includes(CHECKOUT_SUPPORT_LINE), 'Fallback still includes required support line');

  // Verify $9 purchase fulfillment receipt email matches promotional price
  const receipt = buildPurchaseEmail({
    name: 'Alex',
    email: 'owner@ontariobistro.ca',
    accessToken: 'acc_test_123',
    paypalOrderId: 'ORDER-TEST-9USD',
    productName: 'Funding Recommendation Report',
    amount: '9.00',
  });
  assert.ok(receipt.html.includes('$9.00 USD') && receipt.text.includes('$9.00 USD'), 'Receipt displays $9.00 USD promotional amount');
  assert.ok(receipt.html.includes('/products/report?token=acc_test_123') && receipt.html.includes('/api/products/download-pdf?token=acc_test_123'), 'Receipt delivers dashboard + PDF download URLs');

  // 6. Client UI integration checks
  const checkoutUi = fs.readFileSync(path.join(process.cwd(), 'components/products/StandaloneCheckout.tsx'), 'utf8');
  assert.ok(checkoutUi.includes('/api/products/promo-status'), 'Client queries authoritative server promo status');
  assert.ok(checkoutUi.includes('Sunday Funding Special Applied'), 'Client renders active Sunday offer badge');
  assert.ok(checkoutUi.includes('promoExpired'), 'Client switches cleanly to regular $19 if server rejects expired promo');

  assert.equal(SUNDAY_PROMO_EXPIRES_AT_ISO, '2026-12-14T04:59:59.999Z');
  console.log('PASS: Sunday $9 promotional checkout, expiry rejection, CASL/partner exclusions, entity rendering, A/B/C subjects, and receipt checks passed.');
}

run().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
