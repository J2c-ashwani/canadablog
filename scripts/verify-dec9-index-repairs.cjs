// node --import tsx scripts/verify-dec9-index-repairs.cjs
const assert = require('node:assert/strict');
const React = global.React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const {AppRouterContext} = require('next/dist/shared/lib/app-router-context.shared-runtime');
const {PathnameContext, SearchParamsContext} = require('next/dist/shared/lib/hooks-client-context.shared-runtime');
const {load} = require('cheerio');
const {rows,firstRepairBatch,comparisonOnly} = require('./data/index-recovery-2026-12-09.json');
const {decemberRecoveryGuides: guides} = require('../lib/pseo-engine/december-recovery-guides');
const route = require('../app/grants/[province]/[city]/[industry]/page.tsx');
const irap = '/blog/irap-industrial-research-assistance-program-government-grants';
const origin = 'https://www.fsidigital.ca';
(async()=>{
  const excluded = new Set(rows.filter(([,s])=>s==='excluded').map(r=>r[0]));
  const indexed = new Set(rows.filter(([,s])=>s==='indexed').map(r=>r[0]));
  assert.equal(excluded.size,248); assert.equal(indexed.size,23);
  assert.equal(new Set(rows.map(r=>r[0])).size,271);
  assert.equal(guides.size,5);
  assert.deepEqual([...guides.keys(),irap].sort(),[...firstRepairBatch].sort());
  assert.ok(excluded.has(irap));
  assert.equal(require('../app'+irap+'/page.tsx').metadata.alternates.canonical,origin+irap);
  for(const path of [...guides.keys(),...comparisonOnly]){
    const [,,province,city,industry] = path.split('/');
    const props={params:Promise.resolve({province,city,industry})};
    const meta=await route.generateMetadata(props);
    const tree=React.createElement(AppRouterContext.Provider,{value:{}},React.createElement(PathnameContext.Provider,{value:path},React.createElement(SearchParamsContext.Provider,{value:new URLSearchParams()},await route.default(props))));
    const $=load(renderToStaticMarkup(tree));
    assert.equal(meta.alternates.canonical,origin+path);assert.deepEqual(meta.robots,{index:true,follow:true});
    assert.equal($('h1').length,1,path);assert.equal($('#calculator').length,1,path);
    assert.ok($('a[href*="onsite-click"]').length,path);
    const g=guides.get(path);
    if (!g){assert.equal($('#local-options').length,0,path);continue;}
    assert.ok(excluded.has(path)&&!indexed.has(path));assert.equal(meta.title,g.editorialTitle);
    assert.equal($('h1').text().trim(),g.question);
    assert.ok($('body').text().includes(g.answer));assert.equal($('#local-checklist p').text(),g.checklist);
    assert.deepEqual($('#local-options article a').map((_,e)=>$(e).attr('href')).get(),g.routes.map(r=>r.url));
    assert.ok($('#faq').text().includes(g.faqs[0].question));
    const schemas=$('script[type="application/ld+json"]').toArray().map(el=>JSON.parse($(el).text()));
    const faq=schemas.flatMap(s=>s['@graph']||[s]).find(s=>s['@type']==='FAQPage');
    assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),g.faqs.map(f=>[f.question,f.answer]));
    for(const a of $('nav[aria-label="Table of contents"] a')) assert.equal($($(a).attr('href')).length,1);
    console.log('Verified',path);
  }
  console.log('Verified IRAP canonical, 5 reviewed pages, 3 comparison pages and indexed exclusions.');
})().catch(e=>{console.error(e);process.exitCode=1});
