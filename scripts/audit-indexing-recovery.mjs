// Read-only external audit. Persists public URL evidence locally, never credentials.
import fs from 'node:fs';
import path from 'node:path';
import { google } from 'googleapis';
const output = process.argv[2];
if (!output || !path.isAbsolute(output)) throw new Error('Supply an absolute output JSON path');
const urls = [...new Set([...fs.readFileSync('public/indexing-recovery-crawled-unindexed.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]))];
if (urls.some(url=>!url.startsWith('https://www.fsidigital.ca/'))) throw new Error('Unexpected audit host');
const credentials = JSON.parse(fs.readFileSync('google-credentials.json','utf8'));
const auth = new google.auth.JWT({email:credentials.client_email,key:credentials.private_key,scopes:['https://www.googleapis.com/auth/webmasters.readonly']});
const client = google.searchconsole({version:'v1',auth});
const results = fs.existsSync(output) ? JSON.parse(fs.readFileSync(output,'utf8')).results : [];
const completed = new Set(results.filter(r=>!r.error).map(r=>r.url));
const pending = urls.filter(url=>!completed.has(url));
let next=0, stopped=false;
function save() {
  const counts = {};
  for(const r of results) { const key=r.error?'inspection_error':r.coverageState||'unspecified';counts[key]=(counts[key]||0)+1; }
  fs.writeFileSync(output,JSON.stringify({observedAt:new Date().toISOString(),source:'public/indexing-recovery-crawled-unindexed.xml',scope:'Known historical recovery candidates; not a complete current GSC exclusion export',candidateCount:urls.length,results,counts},null,2));
  return counts;
}
async function worker() {
  while(!stopped && next<pending.length){
    const url=pending[next++];
    try {
      const response=await client.urlInspection.index.inspect({requestBody:{inspectionUrl:url,siteUrl:'sc-domain:fsidigital.ca',languageCode:'en-US'}},{timeout:25000,retry:false});
      const status=response.data.inspectionResult?.indexStatusResult || {};
      const prior=results.findIndex(r=>r.url===url);if(prior>=0)results.splice(prior,1);
      results.push({url,inspectedAt:new Date().toISOString(),...status});
    } catch(error) {
      const code=String(error.code||error.response?.status||'unknown');
      results.push({url,inspectedAt:new Date().toISOString(),error:code});
      if(['429','403','401'].includes(code))stopped=true;
    }
    const counts=save();
    if(results.length%25===0||stopped)console.log(JSON.stringify({inspected:results.length,candidates:urls.length,counts,stopped}));
    await new Promise(resolve=>setTimeout(resolve,1000));
  }
}
console.log(JSON.stringify({candidates:urls.length,alreadyCompleted:completed.size,pending:pending.length}));
await Promise.all(Array.from({length:4},()=>worker()));
console.log(JSON.stringify({finished:!stopped,counts:save(),output}));
