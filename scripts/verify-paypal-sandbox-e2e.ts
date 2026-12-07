/**
 * Isolated PayPal Sandbox & Payment Funnel Verification Harness
 *
 * Usage:
 *   npx tsx scripts/verify-paypal-sandbox-e2e.ts --isolation-only
 *   PAYPAL_ENV=sandbox PAYPAL_SANDBOX_CLIENT_ID=... PAYPAL_SANDBOX_CLIENT_SECRET=... \
 *   PAYPAL_SANDBOX_WEBHOOK_ID=... SANDBOX_GOOGLE_SHEET_ID=... \
 *   npx tsx scripts/verify-paypal-sandbox-e2e.ts [--capture-order-id=<SANDBOX_APPROVED_ORDER_ID>]
 */

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import {
  assertSandboxEmailAllowed,
  getIsolatedRedisKeyPrefix,
  isPayPalSandboxMode,
  isSandboxEmailAllowed,
  resolveIsolatedSpreadsheetId,
  resolveOptionalIsolatedSpreadsheetId,
  resolvePayPalServerCredentials,
  resolvePayPalWebhookId,
} from '@/lib/payments/sandbox-isolation';
import { sendEmail } from '@/lib/emails/mailer';
import { verifyPayPalOrder, createProductPayPalOrder, capturePayPalOrder } from '@/lib/payments/paypal';
import { getProduct } from '@/lib/products/catalog';
import { ADVERTISING_PACKAGES } from '@/lib/advertising/config';
import { generateFundingMatchReport, generateFundingActionPlan } from '@/lib/products/report-generator';
import { generateFundingMatchReportPDF } from '@/lib/products/report-pdf';

const KNOWN_PROD_SHEET_ID = '1GAt0DTPzPAQXI9j4JwtlFLhLw4fTzf2XmMHttytu9To';
const KNOWN_PROD_WEBHOOK_ID = '4G9066876H0231258';

async function withEnv(overrides: Record<string, string | undefined>, fn: () => Promise<void> | void) {
  const backup: Record<string, string | undefined> = {};
  for (const key of Object.keys(overrides)) {
    backup[key] = process.env[key];
    if (overrides[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = overrides[key];
    }
  }
  try {
    await fn();
  } finally {
    for (const key of Object.keys(overrides)) {
      if (backup[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = backup[key];
      }
    }
  }
}

async function runIsolationAndCatalogChecks() {
  console.log('🔒 Running PayPal Sandbox Isolation & Checkout Integrity Checks...');

  // 1. Fail-closed Sheet isolation under PAYPAL_ENV=sandbox
  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      GOOGLE_SHEET_ID: KNOWN_PROD_SHEET_ID,
      SANDBOX_GOOGLE_SHEET_ID: undefined,
    },
    () => {
      assert.strictEqual(isPayPalSandboxMode(), true);
      assert.throws(() => resolveIsolatedSpreadsheetId(), /\[Sandbox Isolation\]/);
      assert.throws(() => resolveOptionalIsolatedSpreadsheetId(), /\[Sandbox Isolation\]/);
    }
  );

  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      GOOGLE_SHEET_ID: KNOWN_PROD_SHEET_ID,
      SANDBOX_GOOGLE_SHEET_ID: KNOWN_PROD_SHEET_ID,
    },
    () => {
      assert.throws(() => resolveIsolatedSpreadsheetId(), /distinct from production GOOGLE_SHEET_ID/);
    }
  );

  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      GOOGLE_SHEET_ID: KNOWN_PROD_SHEET_ID,
      SANDBOX_GOOGLE_SHEET_ID: 'SANDBOX_TEST_SHEET_ISOLATED_12345',
    },
    () => {
      assert.strictEqual(resolveIsolatedSpreadsheetId(), 'SANDBOX_TEST_SHEET_ISOLATED_12345');
    }
  );

  // 2. Fail-closed PayPal credential & webhook isolation under PAYPAL_ENV=sandbox
  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      PAYPAL_CLIENT_ID: 'LIVE_CLIENT_SHOULD_NOT_BE_USED',
      NEXT_PUBLIC_PAYPAL_CLIENT_ID: 'LIVE_CLIENT_SHOULD_NOT_BE_USED',
      PAYPAL_CLIENT_SECRET: 'LIVE_SECRET_SHOULD_NOT_BE_USED',
      PAYPAL_SANDBOX_CLIENT_ID: undefined,
      NEXT_PUBLIC_PAYPAL_SANDBOX_CLIENT_ID: undefined,
      PAYPAL_SANDBOX_CLIENT_SECRET: undefined,
    },
    () => {
      assert.throws(() => resolvePayPalServerCredentials(), /\[Sandbox Isolation\]/);
    }
  );

  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      PAYPAL_CLIENT_ID: 'LIVE_CLIENT_ID_1',
      PAYPAL_CLIENT_SECRET: 'LIVE_SECRET_1',
      PAYPAL_SANDBOX_CLIENT_ID: 'LIVE_CLIENT_ID_1',
      PAYPAL_SANDBOX_CLIENT_SECRET: 'SB_SECRET_2',
    },
    () => {
      assert.throws(() => resolvePayPalServerCredentials(), /must not match production/);
    }
  );

  await withEnv(
    {
      PAYPAL_ENV: 'sandbox',
      PAYPAL_WEBHOOK_ID: KNOWN_PROD_WEBHOOK_ID,
      PAYPAL_SANDBOX_WEBHOOK_ID: KNOWN_PROD_WEBHOOK_ID,
    },
    () => {
      assert.throws(() => resolvePayPalWebhookId(), /must be distinct from the production/);
    }
  );

  // 3. Redis keyspace & outbound email isolation under PAYPAL_ENV=sandbox
  await withEnv({ PAYPAL_ENV: 'sandbox' }, async () => {
    assert.strictEqual(getIsolatedRedisKeyPrefix('fsi:growthos:v1'), 'fsi:sandbox:growthos:v1');
    assert.strictEqual(isSandboxEmailAllowed('real-customer@gmail.com'), false);
    assert.strictEqual(isSandboxEmailAllowed('delivered@resend.dev'), true);
    assert.strictEqual(isSandboxEmailAllowed('sb-buyer@personal.example.com'), true);
    assert.throws(() => assertSandboxEmailAllowed('vip-buyer@company.com'), /\[Sandbox Isolation\]/);

    const blockedEmailResult = await sendEmail({
      to: 'real-customer@gmail.com',
      subject: 'Should never leave sandbox',
      html: '<p>test</p>',
      text: 'test',
      tagType: 'sandbox_isolation_test',
    });
    assert.strictEqual(blockedEmailResult.success, false);
    assert.strictEqual(blockedEmailResult.skipped, true);
    assert.match(String(blockedEmailResult.error || ''), /\[Sandbox Isolation\]/);
  });

  // 4. Reject fake / spoofed order IDs regardless of environment
  for (const fakeId of ['BOGUS-123', 'HACKER-456', 'FAKE-789', 'SPOOF-000']) {
    const res = await verifyPayPalOrder(fakeId, '19.00');
    assert.strictEqual(res.verified, false, `Expected ${fakeId} to be rejected`);
  }

  // 5. Active Commercial SKU & Pricing Matrix + In-Memory Report/PDF Verification
  const expectedProducts: Array<{ id: string; priceUsd: number }> = [
    { id: 'funding-approval-library', priceUsd: 9 },
    { id: 'funding-match-report', priceUsd: 19 },
    { id: 'funding-toolkit', priceUsd: 29 },
    { id: 'funding-roadmap', priceUsd: 49 },
    { id: 'funding-bundle', priceUsd: 79 },
    { id: 'strategy-audit', priceUsd: 199 },
    { id: 'funding-membership', priceUsd: 29 },
  ];
  for (const spec of expectedProducts) {
    const product = getProduct(spec.id);
    assert.ok(product, `Missing product definition for ${spec.id}`);
    assert.strictEqual(product!.priceUsd, spec.priceUsd, `Unexpected price for ${spec.id}`);
  }
  const dfyPkg = ADVERTISING_PACKAGES['done-for-you'];
  assert.ok(dfyPkg && dfyPkg.priceUsd === 349, 'Done-for-You Sponsored Publishing must be $349');

  const sampleReport = generateFundingMatchReport({
    province: 'on',
    industry: 'technology',
    revenue: '100k-500k',
    goal: 'research',
  });
  const sampleActionPlan = generateFundingActionPlan(sampleReport);
  for (const tierId of ['funding-match-report', 'funding-roadmap', 'funding-bundle']) {
    const pdfDoc = generateFundingMatchReportPDF(
      sampleReport,
      'Sandbox QA Founder',
      tierId === 'funding-match-report' ? undefined : sampleActionPlan,
      tierId
    );
    const pdfBuffer = Buffer.from(pdfDoc.output('arraybuffer'));
    assert.ok(pdfBuffer.subarray(0, 5).toString('utf8') === '%PDF-', `Invalid PDF header for ${tierId}`);
    assert.ok(pdfBuffer.length > 5000, `Unexpectedly small PDF (${pdfBuffer.length} bytes) for ${tierId}`);
  }

  // 6. Static check for Done-for-You checkout namespace isolation & capture idempotency
  const dfyCaptureSource = fs.readFileSync(
    path.join(process.cwd(), 'app/api/advertise/checkout/capture/route.ts'),
    'utf8'
  );
  assert.ok(
    dfyCaptureSource.includes('getPublishingOrder') && dfyCaptureSource.includes('duplicate: true'),
    'Done-for-You capture route must enforce duplicate orderId idempotency'
  );
  const dfyFormSource = fs.readFileSync(
    path.join(process.cwd(), 'components/advertising/DfyCheckoutForm.tsx'),
    'utf8'
  );
  assert.ok(
    dfyFormSource.includes('paypalAdvertisingCheckout') && dfyFormSource.includes('data-namespace'),
    'DfyCheckoutForm must isolate its PayPal SDK script namespace'
  );

  console.log('✅ All PayPal Sandbox isolation, pricing, PDF compilation, and idempotency checks passed.');
}

async function runLiveSandboxFlow(captureOrderId?: string) {
  const missing: string[] = [];
  if (String(process.env.PAYPAL_ENV || '').trim().toLowerCase() !== 'sandbox') {
    missing.push('PAYPAL_ENV=sandbox');
  }
  if (!(process.env.PAYPAL_SANDBOX_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_SANDBOX_CLIENT_ID)) {
    missing.push('PAYPAL_SANDBOX_CLIENT_ID');
  }
  if (!process.env.PAYPAL_SANDBOX_CLIENT_SECRET) {
    missing.push('PAYPAL_SANDBOX_CLIENT_SECRET');
  }
  if (!process.env.PAYPAL_SANDBOX_WEBHOOK_ID) {
    missing.push('PAYPAL_SANDBOX_WEBHOOK_ID');
  }
  if (!process.env.SANDBOX_GOOGLE_SHEET_ID) {
    missing.push('SANDBOX_GOOGLE_SHEET_ID');
  }

  if (missing.length > 0) {
    console.error('❌ Live PayPal Sandbox E2E cannot run without dedicated isolated credentials:');
    for (const item of missing) {
      console.error(`   - Missing: ${item}`);
    }
    console.error('ℹ️ Re-run with `--isolation-only` for local firewall & artifact verification, or provide the Sandbox env vars above.');
    process.exit(1);
  }

  resolveIsolatedSpreadsheetId();
  resolvePayPalServerCredentials();
  resolvePayPalWebhookId();

  console.log('🧪 Creating isolated PayPal Sandbox orders on api-m.sandbox.paypal.com...');
  const sandboxSkus: Array<{ productId: string; name: string; amount: string }> = [
    { productId: 'funding-approval-library', name: 'Funding Approval Library', amount: '9.00' },
    { productId: 'funding-match-report', name: 'Funding Recommendation Report', amount: '19.00' },
    { productId: 'funding-toolkit', name: 'Funding Application Toolkit', amount: '29.00' },
    { productId: 'funding-roadmap', name: 'Funding Strategy & Action Plan', amount: '49.00' },
    { productId: 'funding-bundle', name: 'Complete Funding Blueprint', amount: '79.00' },
    { productId: 'strategy-audit', name: 'Funding Strategy Audit', amount: '199.00' },
    { productId: 'done-for-you', name: 'Done-for-You Sponsored Article', amount: '349.00' },
  ];

  for (const sku of sandboxSkus) {
    const order = await createProductPayPalOrder({
      intentId: `sb_intent_${sku.productId}_${Date.now()}`,
      productId: sku.productId,
      productName: sku.name,
      amount: sku.amount,
      currency: 'USD',
      returnUrl: 'https://www.fsidigital.ca/products/checkout-return?sandbox=1',
      cancelUrl: 'https://www.fsidigital.ca/products/checkout-return?cancelled=1&sandbox=1',
    });
    assert.ok(order.id, `Expected PayPal Sandbox order ID for ${sku.productId}`);
    const uncapturedCheck = await verifyPayPalOrder(order.id!, sku.amount, {
      referenceId: sku.productId,
      currency: 'USD',
    });
    assert.strictEqual(
      uncapturedCheck.verified,
      false,
      `Uncaptured CREATED order ${order.id} must not validate as settled`
    );
    console.log(`   ✅ Created & verified uncaptured rejection for ${sku.productId} ($${sku.amount}) -> ${order.id}`);
  }

  if (captureOrderId) {
    console.log(`🔄 Capturing approved Sandbox order ${captureOrderId}...`);
    const captureRes = await capturePayPalOrder(captureOrderId);
    console.log('   ✅ Sandbox capture status:', captureRes.status);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isolationOnly = args.includes('--isolation-only');
  const captureFlag = args.find((a) => a.startsWith('--capture-order-id='));
  const captureOrderId = captureFlag ? captureFlag.split('=')[1] : undefined;

  await runIsolationAndCatalogChecks();
  if (!isolationOnly) {
    await runLiveSandboxFlow(captureOrderId);
  }
}

main().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
