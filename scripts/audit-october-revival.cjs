// Read-only, aggregated commercial events only. Run with node --import tsx.
const fs = require('node:fs');
const {google} = require('googleapis');
const { CONTROLLED_COHORT_PATHS: paths } = require('../lib/pseo-engine/unindexedRevivalCohort');
const siteUrl='sc-domain:fsidigital.ca', base='https://www.fsidigital.ca';
const k=JSON.parse(fs.readFileSync('google-credentials.json','utf8'));
const auth=new google.auth.JWT({email:k.client_email,key:k.private_key,scopes:['https://www.googleapis.com/auth/webmasters.readonly','https://www.googleapis.com/auth/analytics.readonly']});
const g=google.searchconsole({version:'v1',auth}), ga=google.analyticsdata({version:'v1beta',auth});
const periods=[['2026-10-01','2026-10-28'],['2026-10-30','2026-11-26'],['2026-11-07','2026-12-04']];
const cohortSet=new Set(paths);
function aggregate(rows){const clicks=rows.reduce((a,r)=>a+r.clicks,0),imp=rows.reduce((a,r)=>a+r.impressions,0);return {clicks,imp,ctr:imp?+(100*clicks/imp).toFixed(2):null,pos:imp?+(rows.reduce((s,r)=>s+r.position*r.impressions,0)/imp).toFixed(2):null};}
const filter=(fieldName,values)=>({filter:{fieldName,inListFilter:{values,caseSensitive:true}}});
(async()=>{
 const data=[];
 for(const [startDate,endDate] of periods){
   const rows=(await g.searchanalytics.query({siteUrl,requestBody:{startDate,endDate,type:'web',dataState:'final',dimensions:['page'],rowLimit:25000,dimensionFilterGroups:[{filters:[{dimension:'page',operator:'includingRegex',expression:'^https://www[.]fsidigital[.]ca/grants/[^/]+/[^/]+/[^/?]+/?$'}]}]}})).data.rows||[];
   const selected=rows.filter(r=>cohortSet.has(new URL(r.keys[0]).pathname));
   const cohort=aggregate(selected),others=aggregate(rows.filter(r=>!cohortSet.has(new URL(r.keys[0]).pathname)));
   const pages=Object.fromEntries(paths.map(p=>[p,aggregate(selected.filter(r=>r.keys[0]===base+p))]));
   let analytics;
   try{
     const report=async(dimensions,metrics,filters=[])=>{const res=await ga.properties.runReport({property:'properties/516710918',requestBody:{dateRanges:[{startDate,endDate}],dimensions:dimensions.map(name=>({name})),metrics:metrics.map(name=>({name})),dimensionFilter:{andGroup:{expressions:[filter('landingPage',paths),filter('sessionDefaultChannelGroup',['Organic Search']),...filters]}},limit:'1000'}});return {rows:(res.data.rows||[]).map(r=>[...r.dimensionValues.map(v=>v.value),...r.metricValues.map(v=>v.value)]),thresholded:!!res.data.metadata?.subjectToThresholding};};
     analytics={sessions:await report(['landingPage'],['sessions']),events:await report(['eventName'],['eventCount'])};
   }catch(e){analytics={error:e.code||'unknown'};}
   data.push({startDate,endDate,cohort,otherCityIndustry:others,pages,analytics});
   console.log(startDate,JSON.stringify({cohort,others,analytics}));
 }
 const inspections={};
 for(let i=0;i<paths.length;i+=2)await Promise.all(paths.slice(i,i+2).map(async p=>{
   const r=(await g.urlInspection.index.inspect({requestBody:{inspectionUrl:base+p,siteUrl,languageCode:'en-US'}})).data.inspectionResult.indexStatusResult;
   inspections[p]={state:r.coverageState,crawl:r.lastCrawlTime,canonical:r.googleCanonical,fetch:r.pageFetchState};
 }));
 for(const p of paths)console.log(p,JSON.stringify(data.map(w=>w.pages[p])),inspections[p].state,inspections[p].crawl);
 const out=process.argv[2];if(out)fs.writeFileSync(out,JSON.stringify({queriedAt:new Date().toISOString(),siteUrl,data,inspections},null,2));
})().catch(e=>{console.error('Audit failed',e.code||'unknown',e.errors?.[0]?.reason||'');process.exitCode=1;});
