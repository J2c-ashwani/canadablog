// Run the real route with in-memory storage and PayPal substitutes. No credentials or network.
const assert = require('node:assert/strict');
const Module = require('node:module');
require('tsx/cjs');
const load = Module._load;
const calls = [];
global.fetch = () => { throw new Error('Unexpected network request'); };
const fakes = {
  '@/lib/products/checkout': { buildServerCheckout: async input => {
    assert.equal(input.guestCheckout, false);
    calls.push('validated');
    return { ...input, expectedAmount: 19, currency: 'USD' };
  } },
  '@/lib/products/sunday-promo': { PromoCheckoutError: class extends Error {} },
  '@/lib/payments/product-payment-intents': {
    newProductPaymentIntent: input => ({ ...input, intentId: 'fixture' }),
    saveProductPaymentIntent: async intent => {
      assert.deepEqual(intent.attribution, {utmSource:'resource_21',utmMedium:'worksheet',utmCampaign:'funding_check_202612'});
      calls.push(`saved:${intent.email}`);
    },
    attachPayPalOrderToIntent: async () => calls.push('bound'),
  },
  '@/lib/payments/paypal': { createProductPayPalOrder: async () => {
    calls.push('paypal');
    return { id: 'mock-order', links: [{ rel: 'approve', href: 'https://checkout.invalid/approve' }] };
  } },
  '@/lib/growth-os/action-attribution': { parseTrackedGrowthToken: () => null, actionContextFromAttribution: () => null },
  '@/lib/http/public-origin': { resolvePublicOrigin: () => 'https://checkout.invalid' },
};
Module._load = function (id, ...args) { return Object.hasOwn(fakes, id) ? fakes[id] : load.call(this, id, ...args); };
const { POST } = require('../app/api/products/create-paypal-order/route.ts');
Module._load = load;
const submit = email => POST({ cookies: { get: () => undefined }, json: async () => ({
  email, guestCheckout: true, productId: 'funding-match-report', profileData: {},
  attribution: {utmSource:'resource_21',utmMedium:'worksheet',utmCampaign:'funding_check_202612',affiliateCode:'untrusted',partnerId:'untrusted',commissionRate:1},
}) });
async function run() {
  for (const email of [undefined, null, 123, '', ' ', 'missing@', 'a@example.org', 'guest-pending+abc@checkout.fsidigital.ca']) {
    const res = await submit(email);
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /valid delivery email/);
    assert.deepEqual(calls, []);
  }
  const res = await submit(' Buyer+Checkout@Fixture-Mail.ca ');
  assert.equal(res.status, 200);
  assert.deepEqual(calls, ['validated', 'saved:buyer+checkout@fixture-mail.ca', 'paypal', 'bound']);
  console.log('PASS: invalid or guest email rejected; valid email persisted before simulated PayPal order.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
