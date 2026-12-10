import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { getAllPseoPages } from '../lib/pseo-data';
import { getAllPrograms } from '../lib/data/programs';
import { getPseoProgramEvidence, getPseoResearchFaqs, PSEO_PROJECT_CHECKS } from '../lib/pseo-engine/program-evidence';
import { generatePseoMetadata } from '../lib/seo/pseo-metadata';
import { generatePseoSchema } from '../lib/seo';
import { spinParagraph } from '../lib/pseo-rewriter';
import FundingDensitySnapshot from '../components/pseo/blocks/FundingDensitySnapshot';
import InsiderInsightQuotes from '../components/pseo/blocks/InsiderInsightQuotes';
import ProgramEvidence from '../components/pseo/ProgramEvidence';
import { getLocalIndexingGuide } from '../lib/pseo-engine/local-indexing-pilot';

const pages=getAllPseoPages();
const expectedLocalGuides=[
  '/grants/ak/anchorage/retail','/grants/nl/mount-pearl/women-entrepreneurs','/grants/ns/halifax/veterans','/grants/on/thunder-bay/retail','/grants/wa/tacoma/veterans',
  '/grants/bc/vancouver/technology','/grants/on/toronto/construction','/grants/on/oakville/manufacturing','/grants/la/new-orleans/education','/grants/wa/bellevue/education',
].sort();
const localGuidePaths=pages.map(p=>`/grants/${p.provinceSlug}/${p.citySlug}/${p.industrySlug}`).filter(path=>getLocalIndexingGuide(path));
assert.deepEqual(localGuidePaths.sort(),expectedLocalGuides,'Local indexing pilot must not change neighboring pages');
for(const path of localGuidePaths) {
  const guide=getLocalIndexingGuide(path)!;
  assert.ok(guide.routes.length>=2 && guide.routes.every(route=>new URL(route.url).protocol==='https:'));
}
const programs=getAllPrograms();
const canada=new Set(['on','bc','ab','qc','mb','sk','ns','nl','nb','pe']);
let withInactive=0, audiencePages=0;
for (const page of pages) {
  const e=getPseoProgramEvidence(page,programs);
  const meta=generatePseoMetadata(page);
  const url=`https://www.fsidigital.ca/grants/${page.provinceSlug}/${page.citySlug}/${page.industrySlug}`;
  assert.equal(meta.alternates?.canonical,url);
  assert.deepEqual(meta.robots,{index:true,follow:true});
  assert.ok(PSEO_PROJECT_CHECKS[page.industrySlug],`Missing sector checklist: ${page.industrySlug}`);
  assert.ok(!/\$|\d+ Grants Open|apply now/i.test(String(meta.title)+' '+meta.description));
  assert.equal(e.records.length,e.open.length+e.upcoming.length+e.inactive.length);
  assert.ok(e.open.every(p=>p.status==='Open'));
  assert.ok(e.records.every(p=>p.country===(canada.has(page.provinceSlug)?'Canada':'USA')));
  assert.ok(e.records.every(p=>p.region==='Federal'||p.region.toLowerCase()===page.provinceName.toLowerCase()||p.region.toLowerCase()===page.provinceSlug||(page.provinceSlug==='nl'&&p.region==='Newfoundland')));
  if(e.inactive.length)withInactive++;
  if(e.audienceNeedsSector){audiencePages++;assert.equal(e.records.length,0,'Ownership must not imply a software company');}
}
for(const slug of ['technology','logistics','women-entrepreneurs']) {
  for(const region of ['on','nl','ca']) {
    const page=pages.find(p=>p.provinceSlug===region&&p.industrySlug===slug)!;
    assert.ok(page);
    const e=getPseoProgramEvidence(page,programs);
    const html=renderToStaticMarkup(<ProgramEvidence page={page} records={e.records} audienceNeedsSector={e.audienceNeedsSector} />);
    assert.ok(load(html).text().includes(page.cityName));
    assert.ok(html.includes('project'));
    for(const p of e.records){assert.ok(html.includes(p.officialWebsite.replaceAll('&','&amp;')));assert.ok(html.includes(`Directory status: ${p.status}`));}
    const faqs=getPseoResearchFaqs(page);
    const schema=generatePseoSchema(page.cityName,page.provinceName,page.industryName,`https://www.fsidigital.ca/grants/${page.provinceSlug}/${page.citySlug}/${slug}`,page.publishedAt,region==='ca'?'United States':'Canada',faqs);
    const faq=schema['@graph'].find((item:any)=>item['@type']==='FAQPage') as any;
    assert.deepEqual(faq.mainEntity.map((item:any)=>({question:item.name,answer:item.acceptedAnswer.text})),faqs);
  }
}
const snapshot=renderToStaticMarkup(<FundingDensitySnapshot programs={programs.slice(0,5)} />);
assert.ok(!snapshot.includes('22%')&&!snapshot.includes('Median Grant Size'));
const quotation=renderToStaticMarkup(<InsiderInsightQuotes />);
assert.ok(!quotation.includes('Former State Economic Development Director'));
assert.ok(quotation.includes('editorial checklist'));
for(const page of pages.slice(0,100))assert.equal(spinParagraph('Government funding and tax credits for a small business.',page.cityName,page.provinceName,page.industryName,'test'),'Government funding and tax credits for a small business.');
const route=fs.readFileSync('app/grants/[province]/[city]/[industry]/page.tsx','utf8');
assert.ok(route.includes('<OrganicProductLadder')&&route.includes('<GrantCalculator'));
assert.ok(route.includes('visibleFaqs.map')&&route.includes('countryName,\n        visibleFaqs'));
console.log(JSON.stringify({passed:true,pagesChecked:pages.length,pagesWithInactiveRecords:withInactive,audiencePages,renderedEvidenceSamples:9,scope:'Presentation invariants and component rendering only; not proof of Google indexing or factual re-verification of every program'}));
