// Offline only. All requests are intercepted before the page opens.
const assert = require('node:assert/strict');
const { build } = require('esbuild');
const { chromium } = require('playwright');
async function run() {
  const { outputFiles } = await build({
    stdin: {contents: `import {createRoot} from 'react-dom/client';
      import {ProjectCheck} from './components/products/ProjectCheck';
      import {FundingMatchReportLanding} from './app/products/funding-match-report/FundingMatchReportLanding';
      const key=new URLSearchParams(location.search).get('key');
      createRoot(document.querySelector('main')).render(key ? <ProjectCheck page={key}/> : <FundingMatchReportLanding/>);`,
      loader:'tsx',resolveDir:process.cwd()},
    jsx:'automatic',bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_CONSULTATION_PAYPAL_CLIENT_ID':'"offline-fixture"'},
    plugins:[{name:'local',setup(b){
      b.onResolve({filter:/^next\/(link|navigation)$/}, a=>({path:a.path,namespace:'fixture'}));
      b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:"export const useSearchParams=()=>new URLSearchParams(location.search); export default 'a'"}));
    }}]
  });
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(4500);
    page.on('pageerror',e=>console.error(e.message));
    await page.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
    const events=[], unexpected=[], attempts=[];
    const host='https://checkout.invalid';
    await page.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url());
      if (u.origin===host && req.isNavigationRequest()) return route.fulfill({contentType:'text/html',
        body:'<!doctype html><style>[data-checkout-version]{padding-top:900px} select{display:block;height:44px}</style><main></main><script>sessionStorage.setItem("fsi_session_id","sess_fixture_local")</script><script src="/fixture.js"></script>'});
      if (req.url()===host+'/fixture.js') return route.fulfill({contentType:'application/javascript',body:outputFiles[0].text});
      if (req.url()===host+'/api/telemetry') {events.push(req.postDataJSON());return route.fulfill({json:{success:true}})}
      if(req.method()==='POST' && req.url()===host+'/api/subscribe'){
        attempts.push(req.postDataJSON());
        return attempts.length===1 ? route.fulfill({status:503,json:{error:'Unavailable'}}) : route.fulfill({json:{requestReceived:true}});
      }
      if(req.method()==='POST')unexpected.push(u.pathname);
      return route.abort();
    });
    const count=name=>events.filter(e=>e.eventName===name).length;
    for(const [key,region] of Object.entries({sf:'ca',kc:'mo',columbus:'oh',aerospace:null,irap:null})){
      const source=key==='irap'?'linkedin':'project_check';
      const path=key==='irap'?'/download/irap-application-kit':'/';
      await page.goto(host+path+'?key='+key+'&utm_source='+source+'&utm_campaign=project_check_'+key);
      assert.equal(await page.locator('input[type=email]').count(),0);
      await page.locator('select').first().selectOption('0');
      await page.locator('select').last().selectOption('soon');
      await page.getByText('Show my next step').click();
      await page.getByText('Before you commit funds:').waitFor();
      const optional=page.locator('[data-alerts-surface=project]');
      assert.equal(await optional.count(),1);
      assert.equal(await optional.locator('input[type=email]').isVisible(),false);
      assert.equal(attempts.length,0);
      for(const path of ['/calculator','/products/funding-match-report']){
        const url=new URL(await page.locator('a[href^="'+path+'"]').getAttribute('href'),host);
        assert.equal(url.searchParams.get('utm_source'),source);
        assert.equal(url.searchParams.get('utm_campaign'),'project_check_'+key);
        assert.ok(url.searchParams.get('goal'));
        assert.equal(url.searchParams.get('province'),region);
      }
    }
    assert.equal(count('project_check_completed'),5);
    const form=page.locator('[data-alerts-surface=project]');
    await form.locator('summary').click();
    await form.locator('input[type=email]').fill('owner@fixture-mail.ca');
    assert.equal(await form.getByRole('checkbox').isChecked(),false);
    await form.getByRole('button').click();
    assert.equal(attempts.length,0);
    await form.getByRole('checkbox').check();
    await form.getByRole('button').click();
    await form.getByRole('alert').waitFor();
    assert.equal(await form.getByRole('status').count(),0);
    await form.getByRole('button').click();
    await form.getByRole('status').waitFor();
    assert.equal(attempts.length,2);
    assert.equal(attempts[1].projectSource,'linkedin');
    assert.equal(attempts[1].pagePath,'/download/irap-application-kit');
    assert.equal(attempts[1].marketingEmailOptIn,true);
    assert.ok(!page.url().includes('fixture-mail'));
    await page.getByText(/Optional personalized report/).click();
    await page.locator('[data-checkout-version]').evaluate(el=>el.scrollIntoView());
    await page.waitForTimeout(1200);
    assert.equal(count('project_check_report'),1);
    assert.equal(count('checkout_card_impression'),1);
    assert.equal(count('checkout_field_visible'),0);
    assert.equal(count('product_checkout_viewed'),0);
    const fields=page.locator('select');
    await fields.first().evaluate(el=>el.scrollIntoView());
    await page.waitForTimeout(1200);
    assert.equal(count('checkout_field_visible'),1);
    assert.equal(count('product_checkout_viewed'),1);
    for (const field of await fields.all()) {
      const text = await field.locator('option').nth(1).innerText();
      await field.press(text.trim()[0].toLowerCase());
      await field.press('Tab');
      assert.ok(await field.inputValue(),text);
    }
    await page.locator('input[type=email]').first().fill('example@fixture-mail.ca');
    await page.waitForTimeout(300);
    for(const name of ['checkout_profile_engaged','checkout_profile_completed','checkout_valid_email_entered'])assert.equal(count(name),1,name);
    assert.equal(count('checkout_started'),0);
    assert.ok(!JSON.stringify(events).includes('fixture-mail.ca'));
    assert.deepEqual(unexpected,[]);
    console.log('PASS: five free checks, tagged next steps, card-only exclusion, field exposure, profile & email intent, no checkout or PII');
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
