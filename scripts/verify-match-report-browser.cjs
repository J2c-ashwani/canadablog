// Offline browser regression: the real checkout and return components with simulated
// payment/fulfilment endpoints. Never contacts a provider, customer or production.
const assert = require('node:assert/strict');
const { build } = require('esbuild');
const { chromium, devices } = require('playwright');
require('tsx/cjs');
const { generateFundingMatchReport } = require('../lib/products/report-generator.ts');
const { generateFundingMatchReportPDF } = require('../lib/products/report-pdf.ts');
const { countCheckoutSessions } = require('../lib/telemetry/checkout-start.ts');

async function main() {
  const report = generateFundingMatchReport({province:'on',industry:'technology',revenue:'100k-500k',goal:'research'});
  const pdf = Buffer.from(generateFundingMatchReportPDF(report, 'Fixture Founder', undefined, 'funding-match-report').output('arraybuffer'));
  const bundle = await build({
    stdin: { contents: `import React from 'react'; import {createRoot} from 'react-dom/client';
      import {FundingMatchReportLanding} from './app/products/funding-match-report/FundingMatchReportLanding';
      import Return from './app/products/checkout-return/page';
      import {ReportDeliveryClient} from './app/products/report/ReportDeliveryClient';
      createRoot(document.querySelector('main')).render(location.pathname.endsWith('/report') ? <ReportDeliveryClient/> : location.pathname.endsWith('/checkout-return') ? <Return/> :
        <FundingMatchReportLanding/>);`,
      resolveDir: process.cwd(), loader: 'tsx' },
    jsx: 'automatic', bundle: true, write: false, define: { 'process.env.NODE_ENV': '"production"',
      'process.env.NEXT_PUBLIC_CONSULTATION_PAYPAL_CLIENT_ID': '"offline-fixture"' },
    plugins: [{ name: 'offline-navigation', setup(b) {
      b.onResolve({filter: /^next\/navigation$/}, () => ({path: 'navigation', namespace: 'fixture'}));
      b.onLoad({filter: /.*/, namespace: 'fixture'}, () => ({contents: 'export const useSearchParams = () => new URLSearchParams(location.search);'}));
      b.onResolve({filter: /^next\/link$/}, () => ({path: 'link', namespace: 'anchor'}));
      b.onLoad({filter: /.*/, namespace: 'anchor'}, () => ({contents: "export default 'a'"}));
    } }],
  });
  const browser = await chromium.launch();
  try {
    for (const [flow,social] of [['desktop_sdk'], ['desktop_redirect_fallback'], ['mobile_redirect'], ['mobile_redirect','facebook'], ['desktop_sdk','linkedin']]) {
      const ctx = await browser.newContext(flow === 'mobile_redirect' ? devices['iPhone 13'] : devices['Desktop Chrome']);
      const page = await ctx.newPage(), events = [], orders = [], captures = [], unexpected = [];
      // Only the fixture suppresses the browser automation flag so we exercise the buyer UI.
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
        window.paypalProductCheckout = { Buttons: o => ({ isEligible: () => true, close: () => {},
          render: async selector => { const b = document.createElement('button'); b.innerText = 'Fixture SDK pay';
            b.onclick = async () => { try {
              if (o.onClick && !await o.onClick({}, {resolve:()=>true,reject:()=>false})) return;
              const id = await o.createOrder(); await o.onApprove({orderID: id}); } catch {} };
            document.querySelector(selector).replaceChildren(b); },
        }) };
      });
      await ctx.route('**/*', async route => {
        const req = route.request(), u = new URL(req.url());
        if (u.hostname !== 'checkout.invalid') { unexpected.push(u.hostname); return route.abort(); }
        if (u.pathname === '/api/telemetry') { events.push(req.postDataJSON()); return route.fulfill({json:{success:true}}); }
        if (u.pathname === '/api/products/checkout-profile' && u.searchParams.get('token') === 'prefill_v1_fixture')
          return route.fulfill({status:404,json:{error:'Invalid or expired token.'}});
        if (u.pathname === '/api/products/create-paypal-order') {
          orders.push(req.postDataJSON());
          return route.fulfill({json:{intentId:'fixture-intent',orderId:'fixture-order',approveUrl:'https://checkout.invalid/approve'}});
        }
        if (u.pathname === '/approve') return route.fulfill({contentType:'text/html',body:'<a href="/products/checkout-return?token=fixture-order&intent=fixture-intent">Approve fixture</a>'});
        if (u.pathname === '/api/products/purchase') {
          captures.push(req.postDataJSON());
          return route.fulfill({json:{success:true,accessToken:'fixture-access',deliveryUrl:'/products/report?token=fixture-access',amountPaid:19}});
        }
        if (u.pathname === '/api/products/verify' || u.pathname === '/api/products/download-pdf') {
          if (captures.length !== 1 || u.searchParams.get('token') !== 'fixture-access') return route.fulfill({status:403,json:{error:'No fixture entitlement'}});
          if (u.pathname.endsWith('download-pdf')) return route.fulfill({headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="fixture-report.pdf"'},body:pdf});
          const email = flow === 'desktop_redirect_fallback' ? 'guest-pending+legacy@checkout.fsidigital.ca' : orders[0].email;
          return route.fulfill({json:{report,purchase:{productId:'funding-match-report',name:'Fixture Founder',email,amount:'19.00'}}});
        }
        if (u.pathname === '/api/subscriber/track-activity') return route.fulfill({json:{success:true}});
        if (u.pathname === '/ui.js') return route.fulfill({contentType:'application/javascript',body:bundle.outputFiles[0].text});
        if (['/products/funding-match-report','/products/checkout-return','/products/report'].includes(u.pathname))
          return route.fulfill({contentType:'text/html',body:'<main></main><script src="/ui.js"></script>'});
        unexpected.push(u.pathname); return route.abort();
      });
      const partner = flow === 'mobile_redirect' && !social;
      const prefill = flow === 'desktop_redirect_fallback' || social ? '&region=Ontario&industry=technology&revenue=100k-500k&goal=research' : '';
      if (prefill) await page.addInitScript(() => localStorage.setItem('fsi_first_touch_utm_source','original'));
      if (partner) {
        await page.addInitScript(() => localStorage.setItem('fsi_first_touch_utm_source','original'));
        for (const name of ['usa','canada','ontario']) {
          const fs = require('node:fs');
          await ctx.route('**/funding-checklists/'+name+'.html*', r => r.fulfill({contentType:'text/html',body:fs.readFileSync('public/funding-checklists/'+name+'.html')}));
        }
        await ctx.route('**/funding-checklists/referral.js', r => r.fulfill({contentType:'application/javascript',body:require('node:fs').readFileSync('public/funding-checklists/referral.js')}));
        for (const [name,code] of [['usa','resource_25'],['ontario','resource_05'],['canada','resource_03']]) {
          const base='https://checkout.invalid/funding-checklists/'+name+'.html?utm_campaign=funding_check_202612&utm_medium=referral&email=private&utm_source=';
          await page.goto(base+'resource_26');
          assert.equal(new URL(await page.locator('section a').first().getAttribute('href')).searchParams.get('utm_source'),name);
          await page.goto(base+code);
          const links=await page.locator('section a').evaluateAll(els=>els.map(a=>a.href));
          assert.equal(links.length,2);
          for(const link of links){
            const u=new URL(link);
            assert.equal(u.searchParams.get('utm_source'),code);
            assert.equal(u.searchParams.get('utm_content'),name);
            assert.equal(u.searchParams.has('email'),false);
          }
          assert.equal(await page.locator('a[href*="resource_"]:not(section a)').count(),0);
        }
        const url=new URL(await page.locator('section a').last().getAttribute('href'));
        await page.goto('https://checkout.invalid'+url.pathname+url.search+url.hash);
      } else {
        const failedLookup = flow === 'desktop_sdk' && !social ? page.waitForResponse(r => r.url().includes('/checkout-profile')) : null;
        const tags=social?'utm_source='+social+'&utm_medium=organic_social&utm_campaign=project_check_irap':'utm_source=match_update_alert&utm_medium=email&utm_campaign=funding_check_202612';
        await page.goto('https://checkout.invalid/products/funding-match-report?'+tags+prefill+(failedLookup?'&token=prefill_v1_fixture':''));
        if (failedLookup) assert.equal((await failedLookup).status(),404);
      }
      const pay = flow === 'desktop_sdk' ? page.getByRole('button',{name:'Fixture SDK pay'}) : flow === 'mobile_redirect'
        ? page.getByRole('button',{name:/Pay \$19 Now/}) : page.getByRole('button',{name:/prefer full-page/});
      await pay.waitFor();
      await page.evaluate(() => { if (!sessionStorage.getItem('fsi_session_id')) sessionStorage.setItem('fsi_session_id','sess_offline_fixture'); });
      await page.locator('a[href="#sample-report"]').click();
      await page.locator('#sample-report a[href="#report-checkout"]').click();
      assert.equal(new URL(page.url()).hash,'#report-checkout');
      assert.equal(orders.length,0);
      assert.equal(countCheckoutSessions(events),0);
      const email = page.locator('input[type=email]');
      for (const value of ['', 'invalid', 'guest-pending+abc@checkout.fsidigital.ca', 'owner@example.com']) {
        await email.fill(value);
        await pay.click();
        await page.getByText(/Enter a valid delivery email before/).first().waitFor({timeout:3000});
        assert.equal(await email.evaluate(el=>el===document.activeElement),true);
        assert.equal(events.filter(e=>e.eventName==='checkout_started').length,0);
        assert.equal(orders.length,0);
      }
      await email.fill('Buyer+Checkout@fixture-mail.ca');
      if (!prefill) {
        for (const [name, code] of Object.entries({province:'on', industry:'technology', revenue:'100k-500k', goal:'research'})) {
          await pay.click();
          const select = page.locator('select[name="'+name+'"]');
          assert.equal(await select.evaluate(el=>el===document.activeElement),true);
          assert.equal(orders.length,0);
          assert.equal(events.filter(e=>e.eventName==='checkout_started').length,0);
          await select.selectOption(code);
        }
      }
      await pay.click();
      if (flow !== 'desktop_sdk') await page.getByText('Approve fixture').click();
      const download = page.getByRole('button',{name:/Download Vector PDF Report/});
      await download.waitFor();
      for (const [step, expected] of Object.entries({blocked_email:1, blocked_profile:prefill?0:1, email_edited:1, profile_edited:prefill?0:1})) {
        const matching = events.filter(e => e.eventName === 'checkout_' + step);
        assert.equal(matching.length, expected, step);
        assert.ok(!JSON.stringify(matching).includes('fixture-mail.ca'));
        assert.equal(countCheckoutSessions(matching), 0);
      }
      if (flow === 'desktop_redirect_fallback') {
        assert.equal(await page.getByText(/Enter your delivery email and check your upgrade price/).getAttribute('href'), '/products/action-plan');
        assert.equal(await page.locator('#roadmap-paypal-button').count(), 0);
      } else {
        assert.equal(await page.locator('#roadmap-paypal-button').count(), 1);
      }
      const [file] = await Promise.all([page.waitForEvent('download'),download.click()]);
      const bytes = []; for await (const chunk of await file.createReadStream()) bytes.push(chunk);
      assert.equal(Buffer.concat(bytes).subarray(0,5).toString(),'%PDF-'); assert.ok(Buffer.concat(bytes).equals(pdf) && pdf.length > 5000);
      assert.equal(orders.length,1); assert.equal(orders[0].productId,'funding-match-report'); assert.equal(orders[0].guestCheckout,false);
      assert.equal(orders[0].email,'buyer+checkout@fixture-mail.ca');
      const {utmSource,utmMedium,utmCampaign} = orders[0].attribution;
      assert.deepEqual([utmSource,utmMedium,utmCampaign], social ? [social,'organic_social','project_check_irap'] : partner ? ['resource_03','worksheet','funding_check_202612'] : prefill ? ['original','',''] : ['match_update_alert','email','funding_check_202612']);
      assert.deepEqual(orders[0].profileData,{province:'on',industry:'technology',revenue:'100k-500k',goal:'research',company:''});
      assert.deepEqual(captures,[{paymentIntentId:'fixture-intent',paypalOrderId:'fixture-order'}]);
      const starts=events.filter(e=>e.eventName==='checkout_started');
      if (partner) assert.equal(starts[0].utmSource,'resource_03');
      assert.equal(starts.length,1); assert.equal(JSON.parse(starts[0].heuristicMetadata).flow,flow);
      assert.equal(starts[0].revenue,'19.00'); assert.equal(starts[0].sessionId,orders[0].sessionId);
      assert.notEqual(starts[0].sessionId,'sess_anonymous'); assert.deepEqual(unexpected,[]);
      assert.equal(countCheckoutSessions(events),1);
      assert.equal(events.filter(e=>e.eventName==='report_sample_clicked').length,1);
      assert.equal(events.filter(e=>e.eventName==='report_sample_to_checkout').length,1);
      assert.equal(countCheckoutSessions([{sessionId:'test',eventName:'paypal_redirect_fallback_clicked',heuristicMetadata:'{"flow":"popup_auto_redirect"}'}]),0);
      console.log('PASS',flow,social||'','simulated payment; one measured start; real report interface and generated PDF download.');
      await ctx.close();
    }
  } finally { await browser.close(); }
}
main().catch(e=>{ console.error(e.message); process.exitCode=1; });
