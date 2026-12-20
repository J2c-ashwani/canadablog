// Isolated service-level regression. No env files, network, CRM or email providers.
const assert = require('node:assert/strict')
const Module = require('node:module')
require('tsx/cjs')
delete process.env.DATABASE_URL
const originalLoad = Module._load
const forbidden = () => { throw Error('Unexpected external side effect') }
global.fetch = forbidden
const now = Date.now()
const recent = new Date(now - 86400000).toISOString()
const addr = id => id + '@fixture.invalid'
const intent = (id, changes = {}) => ({
  intentId: id, email: addr(id), name: 'Founder', status: 'created', paypalOrderId: 'order-' + id,
  expectedAmount: '19.00', productId: 'funding-match-report', createdAt: recent, ...changes,
})
let leads = [], orders = [], providerRows = [], writes = [], previews = [], updates = [], crmReadLimit
let cannotSave = false, noLedger = false, purchases = [], accepted = []
const map = {
  '@/lib/google-sheets': {
    getLeadsFromSheet: async limit => { crmReadLimit = limit; return leads.slice(0,limit) },
    getCachedSheetValues: async () => noLedger ? [] : [['Event Type','Recipient'], ...providerRows],
    appendLeadToSheet: async r => { writes.push(r); return {success:!cannotSave} },
    updateLeadInSheet: async (...args) => { updates.push(args); return {success:true} },
  },
  '@/lib/products/purchase-store': { getAllPurchases: async () => purchases },
  '@/lib/growth-os/evidence-metrics': { isProviderVerifiedPurchase: () => true },
  '@/lib/payments/product-payment-intents': { getAllProductPaymentIntents: async () => orders },
  '@/lib/emails/mailer': { isPermanentlySuppressed: e => e === addr('permanent') },
  '@/lib/leads/SubscriberRepository': { ensureScopedSubscriberTokens: forbidden },
  '@/lib/growth-os/action-attribution': { getGrowthActionEvents: async () => accepted, buildEmailActionContext: (_,e) => ({recipientId:e}) },
  '@/lib/ceo-agent/ledger/action-tracker': { generateActionId: () => 'fixture', CommercialActionTracker: {
    recordFunnelCandidateStats(){}, recordBlockedAction(){}, recordAction: async()=>{}, acquireIdempotencyLock:()=>true,
  } },
  // In-memory preview only, never load the real sender or credentials.
  '@/lib/emails/cart-recovery': { sendCartRecoveryEmail1: async input => {
    previews.push(input); return { success:true, provider:'memory', providerMessageId:'fixture-only' }
  }, sendCartRecoveryEmail2: forbidden, sendCartRecoveryEmail3: forbidden },
}
Module._load = function(req,...args) { return Object.hasOwn(map,req) ? map[req] : originalLoad.call(this,req,...args) }
const {CartRecoveryService} = require('../lib/leads/cart-recovery-service.ts')
async function run() {
  const row = (email, other) => ({email, ...other})
  leads = [
    row(addr('duplicate'),{isSubscribed:true}),row(addr('duplicate'),{isSubscribed:false}),
    row(addr('unsub'),{leadActivity:'{"unsubscribedAt":"2026-01-01"}'}),
    row(addr('suppressed'),{leadActivity:'{"unsubscribeStatus":"SUPPRESSED"}'}),
    row('guest-pending+crm@checkout.fsidigital.ca',{leadActivity:JSON.stringify({checkoutStartedAt:recent})}),
  ]
  leads.push(...Array.from({length:1000}, (_,i)=>row(addr('archive-'+i),{})),row(addr('archived-optout'),{isSubscribed:false}))
  providerRows = [['email.unsubscribed',addr('provider-optout')],['email.complained','Founder <'+addr('complaint')+'>']]
  orders = ['real','duplicate','unsub','suppressed','permanent','provider-optout','complaint','bought','cooldown'].map(id=>intent(id))
  orders.push(intent('archived-optout'),intent('guest',{email:'guest-pending+abc@checkout.fsidigital.ca'}),intent('paypal',{email:'PAYPAL-GUEST+123@CHECKOUT.FSIDIGITAL.CA'}),
    intent('bad',{email:'malformed@'}),intent('expired',{createdAt:new Date(now-31*86400000).toISOString()}),
    intent('invalid',{createdAt:'not-a-date'}),intent('future',{createdAt:new Date(now+86400000).toISOString()}),
    intent('early',{createdAt:new Date(now-60000).toISOString()}),intent('duplicate-order',{email:addr('real')}))
  purchases = [{email:addr('bought'), productId:'funding-match-report'}]
  accepted = [{eventType:'provider_accepted',campaign:'cart-recovery-1',occurredAt:new Date(now-1000).toISOString(),recipientId:addr('cooldown')}]
  const runBatch = dry => CartRecoveryService.processCartRecoveryBatch(50,false,dry)
  const summary = await runBatch(true)
  assert.deepEqual(summary.recoveredCandidates,[addr('real')+' (Email #1 (45m)) [DRY_RUN:funding-match-report]'])
  assert.equal(crmReadLimit,Infinity); assert.deepEqual([writes,previews,updates],[[],[],[]])
  noLedger=true
  await assert.rejects(runBatch(true),/suppression ledger unavailable/)
  noLedger=false; cannotSave=true
  assert.match((await runBatch(false)).errors[0],/could not be persisted/); assert.equal(previews.length,0)
  cannotSave=false; writes=[]
  const simulated = await runBatch(false)
  assert.equal(simulated.errors.length,0); assert.equal(previews.length,1); assert.equal(writes.length,1)
  assert.equal(previews[0].to,addr('real')); assert.equal(previews[0].loginToken,'')
  assert.equal(writes[0].isSubscribed,false); assert.equal(writes[0].consentToPartnerContact,false)
  assert.match(writes[0].unsubscribeToken,/^unsub_v3_/)
  assert.equal(writes[0].unsubscribeToken,previews[0].unsubscribeToken)
  assert.equal(JSON.parse(updates[0][1].leadActivity).checkoutStartedAt,recent)
  leads.push(writes[0]); await runBatch(false); assert.equal(previews.length,1)
  console.log('PASS: direct eligible once at actual checkout time; guests, opt-outs, duplicates, purchased, cooldown, invalid/future/expired/too-new excluded; fail-closed on unavailable suppression or credentials. Dry run made zero writes or send calls. Dispatch branch exercised only against in-memory fakes; zero emails sent.')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{Module._load=originalLoad})
