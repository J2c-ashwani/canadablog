// Read-only census of formerly clicked city-industry pages; inspect those now missing
// from the finalized performance report first. Persist only public URL evidence.
const {google}=require('googleapis'),fs=require('node:fs');
const base='https://www.fsidigital.ca',siteUrl='sc-domain:fsidigital.ca';
const {getPublishedPseoPages}=require('../lib/pseo-data');
const k=JSON.parse(fs.readFileSync('google-credentials.json','utf8'));
const auth=new google.auth.JWT({email:k.client_email,key:k.private_key,scopes:['https://www.googleapis.com/auth/webmasters.readonly']});
const sc=google.searchconsole({version:'v1',auth});
const output=process.argv[2],limit=Number(process.argv[3]||100);
if(!output||!Number.isInteger(limit)||limit<1||limit>250)throw Error('Supply an output path and an inspection budget (1–250 per run)');
async function search(startDate,endDate){
 const rows=(await sc.searchanalytics.query({siteUrl,requestBody:{startDate,endDate,type:'web',dataState:'final',dimensions:['page'],rowLimit:25000,dimensionFilterGroups:[{filters:[{dimension:'page',operator:'includingRegex',expression:'^https://www[.]fsidigital[.]ca/grants/[^/]+/[^/]+/[^/?]+/?$'}]}]}})).data.rows||[];
 return new Map(rows.map(r=>[r.keys[0],{clicks:r.clicks,impressions:r.impressions}]));
}
(async()=>{
 const oldPeriod=['2026-08-01','2026-10-28'],recentPeriod=['2026-11-07','2026-12-04'];
 const [old,recent]=await Promise.all([search(...oldPeriod),search(...recentPeriod)]);
 const inventory=new Set(getPublishedPseoPages().map(p=>base+'/grants/'+[p.provinceSlug,p.citySlug,p.industrySlug].join('/')));
 const lost=[...old].filter(([url,r])=>inventory.has(url)&&r.clicks>0&&!recent.has(url)).sort((a,b)=>b[1].clicks-a[1].clicks||b[1].impressions-a[1].impressions||a[0].localeCompare(b[0])).map(([url,history])=>({url,history}));
 const inspections=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')).inspections:{};
 const pending=lost.filter(r=>!inspections[r.url]).slice(0,limit);
 const write=()=>{fs.writeFileSync(output+'.tmp',JSON.stringify({siteUrl,oldPeriod,recentPeriod,inventory:inventory.size,scope:'All catalogued city-industry URLs that had at least one reported Google Web click in the historical window and no reported impressions in the recent window. This is not a list of every unindexed URL.',lost,inspections},null,2));fs.renameSync(output+'.tmp',output);};
 let cursor=0,stop=false;
 async function worker(){while(!stop&&cursor<pending.length){const {url}=pending[cursor++];try{const r=(await sc.urlInspection.index.inspect({requestBody:{siteUrl,inspectionUrl:url,languageCode:'en-US'}},{timeout:20000,retry:false})).data.inspectionResult.indexStatusResult;inspections[url]={checked:new Date().toISOString(),status:r.coverageState,crawl:r.lastCrawlTime,fetch:r.pageFetchState,googleCanonical:r.googleCanonical,robots:r.robotsTxtState};write();}catch(e){if([401,403,429].includes(Number(e.code)))stop=true;console.error('Inspection incomplete:',e.code||'unknown');}await new Promise(r=>setTimeout(r,350));}}
 write();console.log('Published inventory:',inventory.size,'formerly clicked, now without impressions:',lost.length,'to inspect:',pending.length);
 await Promise.all(Array.from({length:3},worker));write();
 const counts={};for(const r of lost){const s=inspections[r.url]?.status||'not yet inspected';counts[s]=(counts[s]||0)+1;}console.log(JSON.stringify(counts));
})().catch(e=>{console.error('Audit failed:',e.code||'unknown');process.exitCode=1;});
