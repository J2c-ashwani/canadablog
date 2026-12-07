// node --import tsx scripts/verify-local-indexing-pilot.cjs
// Render the actual route with a server-render router context; no payment or external requests.
const React = global.React = require('react');
const assert = require('node:assert/strict');
const { renderToStaticMarkup } = require('react-dom/server');
const { AppRouterContext } = require('next/dist/shared/lib/app-router-context.shared-runtime');
const { PathnameContext, SearchParamsContext } = require('next/dist/shared/lib/hooks-client-context.shared-runtime');
const { load } = require('cheerio');
const page = require('../app/grants/[province]/[city]/[industry]/page.tsx');

(async () => {
  for (const [province,city,industry,pilot] of [
    ['ak','anchorage','retail',true], ['wa','tacoma','veterans',true], ['ak','anchorage','construction',false],
    ['on','thunder-bay','retail',true],['nl','mount-pearl','women-entrepreneurs',true],['ns','halifax','veterans',true],
    ['on','thunder-bay','construction',false],
    ['wy','cheyenne','women-entrepreneurs',false],['ri','providence','construction',false],['ut','st-george','retail',false]
  ]) {
    const path = `/grants/${province}/${city}/${industry}`;
    const props = {params:Promise.resolve({province,city,industry})};
    const meta = await page.generateMetadata(props);
    assert.deepEqual(meta.robots,{index:true,follow:true});
    assert.equal(meta.alternates.canonical,'https://www.fsidigital.ca'+path);
    const tree = React.createElement(AppRouterContext.Provider,{value:{}},
      React.createElement(PathnameContext.Provider,{value:path},
        React.createElement(SearchParamsContext.Provider,{value:new URLSearchParams()},await page.default(props))));
    const $ = load(renderToStaticMarkup(tree));
    const correctedDate=pilot||['cheyenne','providence','st-george'].includes(city);
    assert.equal(Boolean(meta.openGraph.publishedTime),!correctedDate);
    const web=$('script[type="application/ld+json"]').toArray().flatMap(el=>JSON.parse($(el).text())['@graph']||[]).find(x=>x['@type']==='WebPage');
    assert.ok(web);
    assert.equal(Boolean(web.datePublished||web.dateModified),!correctedDate);
    $('script,style').remove();
    if(correctedDate)assert.doesNotMatch($('body').text(),/Reviewed [A-Z][a-z]+ \d{1,2}, 20\d{2}/);
    assert.equal($('h1').length,1);
    assert.equal($('#calculator').length,1);
    assert.ok($('a[href*="onsite-click"]').length,'missing attributed product path');
    assert.equal($('#local-options').length,Number(pilot));
    if(pilot) {
      assert.ok($('#local-options a[href^=https]').length>=2);
      if(city==='anchorage') assert.match($('#local-options').text(), /STEP rules exclude retail/);
      if(city==='thunder-bay') {
        assert.match($('#local-options').text(), /closed/i);
        assert.match($('#faq').text(), /excludes retail/i);
        assert.doesNotMatch($('body').text(), /\$400,000|CEDC vouchers/);
      }
      assert.doesNotMatch($('body').text(),/3x ROI|silently archived|Verified Local Directives/i);
      for(const a of $('nav[aria-label="Table of contents"] a')) assert.equal($($(a).attr('href')).length,1);
    }
    console.log('Verified rendered page:',path);
  }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
