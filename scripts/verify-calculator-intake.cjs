// Exercise real contact-handler decisions without sending mail or persisting a lead.
require('tsx/cjs');
const assert = require('node:assert/strict');
const { CALCULATOR_EMAIL_VERSION, CALCULATOR_EMAIL_TEXT } = require('../lib/leads/calculator-consent.ts');
const { build } = require('esbuild');
async function run() {
  const rows = [];
  const fake = {
    appendLeadToSheet: async row => { rows.push(row); return {success:true}; },
    applyRateLimit: async () => ({isLimited:false}),
    detectAutomatedUserAgent: () => false,
    recordLeadCaptureAudit: async () => {},
    evaluateLeadForBotSignatures: () => ({isBot:false}),
    validateEmail: () => ({valid:true,isValid:true}),
    sendContactConfirmation: async () => {},
    sendEnterpriseSalesAlert: async () => {},
  };
  const bundle = await build({
    entryPoints:['app/api/contact/route.ts'], bundle:true, platform:'node', format:'cjs',
    write:false, packages:'external',
    plugins:[{name:'isolated-contact',setup(b) {
      b.onResolve({filter:/^@\/lib\//}, ({path}) =>
        /^@\/lib\/leads\/(scoring|calculator-consent)$/.test(path)
          ? {path:require.resolve('../'+path.slice(2)+'.ts'),external:true}
          : {path:'isolated',external:true});
    }}],
  });
  const mod = {exports:{}};
  new Function('module','require',bundle.outputFiles[0].text)(mod, p=>p==='isolated'?fake:require(p));
  for(const opt of [false,true,'legacy']) {
    const payload={category:'Grant Calculator',email:'fixture@example.com',name:'Fixture',country:'Canada',state:'ON',
      utmSource:'resource_03',utmMedium:'worksheet',utmCampaign:'funding_check_202612',
      ...(opt==='legacy'?{isSubscribed:true,consentToPartnerContact:true}:{marketingEmailOptIn:opt,marketingConsentVersion:CALCULATOR_EMAIL_VERSION})};
    const res=await mod.exports.POST(new Request('https://checkout.invalid/api/contact',{method:'POST',body:JSON.stringify(payload)}));
    assert.equal(res.status,200);
    const row=rows.pop();
    assert.deepEqual([row.utmSource,row.utmMedium,row.utmCampaign],['resource_03','worksheet','funding_check_202612']);
    assert.equal(row.isSubscribed,opt===true);
    assert.equal(row.consentToPartnerContact,false);
    const evidence=JSON.parse(row.leadActivity).marketingEmailConsent;
    if(opt===true) {
      assert.equal(evidence.timestamp,row.timestamp);
      assert.equal(evidence.text,CALCULATOR_EMAIL_TEXT);
      assert.equal(row.consentVersion,CALCULATOR_EMAIL_VERSION);
    } else assert.equal(evidence,undefined);
  }
  console.log('PASS: real intake handler; unchecked, explicitly checked and preselected legacy submissions; no external writes');
}
run().catch(e=>{console.error(e);process.exitCode=1});
