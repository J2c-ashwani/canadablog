// No mail, sheet or live provider access. Exercise the production route with fake persistence.
require('tsx/cjs');
const {build}=require('esbuild');
const assert=require('node:assert/strict');
const {ALERT_VERSION,ALERT_TEXT}=require('../lib/leads/grant-alert-choice.ts');
async function main(){
  const saved=[],audit=[];
  let prior=[],outcome={success:true},bot={isBot:false};
  const mock={
    getCachedSheetValues:async()=>prior, appendLeadToSheet:async r=>{ saved.push(r);return outcome },
    appendQuarantinedLeadForReview:async()=>({success:true}),
    captureEmailLead:async()=>({success:true}),
    applyRateLimit:async()=>({isLimited:false}),validateEmail:s=>({isValid:s.includes('@')}),
    recordLeadCaptureAudit:async a=>audit.push(a), detectAutomatedUserAgent:()=>false,
    evaluateLeadForBotSignatures:()=>bot,
  };
  const b=await build({entryPoints:['app/api/subscribe/route.ts'],bundle:true,write:false,platform:'node',
    packages:'external',plugins:[{name:'isolated',setup(b){b.onResolve({filter:/^@\/lib\//},({path})=>
      /grant-alert-choice|subscriber-tokens/.test(path)?{path:require.resolve('../'+path.slice(2)+'.ts'),external:true}:{path:'mock',external:true})}}]});
  const mod={exports:{}};
  new Function('module','require',b.outputFiles[0].text)(mod,p=>p==='mock'?mock:require(p));
  const request=async data=>mod.exports.POST(new Request('https://checkout.invalid/api/subscribe',{method:'POST',body:JSON.stringify({email:'Owner@fixture.invalid',...data})}));
  const choice={alertSurface:'project',marketingEmailOptIn:true,marketingConsentVersion:ALERT_VERSION,pagePath:'/download/irap-application-kit?email=private',projectSource:'linkedin'};
  for(const patch of [{marketingEmailOptIn:false},{marketingEmailOptIn:'true'},{marketingConsentVersion:'old'},{pagePath:'/unknown'},{alertSurface:'other'},{email:''}]){
    assert.equal((await request({...choice,...patch})).status,400);
  }
  assert.equal((await request({isSubscribed:true,consentToPartnerContact:true})).status,200);
  prior=[[' OWNER@fixture.invalid ']];
  const existing=await (await request(choice)).json();
  assert.equal(saved.length,0);
  prior=[];
  bot={isBot:true,classification:'uncertain_heuristic'};
  assert.ok(!(await (await request(choice)).json()).requestReceived);
  assert.equal(saved.length,0);
  bot={isBot:false};
  for(const surface of ['project','blog','footer','popup']){
    const result=await (await request({...choice,alertSurface:surface})).json();
    assert.deepEqual(result,existing);
    assert.equal(result.requestReceived,true);
    const row=saved.pop(),evidence=JSON.parse(row.leadActivity).marketingEmailConsent;
    assert.equal(row.email,'owner@fixture.invalid');
    assert.equal(row.consentToPartnerContact,false);
    assert.equal(row.isSubscribed,true);
    assert.equal(row.pagePath,'/download/irap-application-kit');
    assert.equal(evidence.timestamp,row.timestamp);
    assert.equal(evidence.text,ALERT_TEXT);
    assert.equal(evidence.source,surface);
    assert.equal(evidence.method,'unchecked_by_default');
    assert.match(row.unsubscribeToken,/^unsub_v3_/);
    assert.ok(!JSON.stringify(row).includes('private'));
    if(surface==='project')assert.deepEqual([row.utmSource,row.utmCampaign],['linkedin','project_check_irap']);
  }
  outcome={success:false,queuedDurable:false};
  assert.equal((await request(choice)).status,503);
  assert.equal(audit.at(-1).outcome,'persist_failed');
  outcome={success:false,queuedDurable:true};
  assert.equal((await request(choice)).status,200);
  assert.equal(audit.at(-1).outcome,'queued_durable');
  console.log('PASS: four forms, opt-in evidence, unsubscribe tokens, no partner grants, duplicates, stale submissions, quarantine, failure and queue paths');
}
main().catch(e=>{console.error(e);process.exitCode=1});
