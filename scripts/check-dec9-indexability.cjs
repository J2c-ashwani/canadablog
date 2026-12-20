// Read-only: one public GET per excluded URL, no redirects followed, no analytics or Google submissions.
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { setTimeout: delay } = require('node:timers/promises');
const { load } = require('cheerio');
const { rows } = require('./data/index-recovery-2026-12-09.json');
const run = promisify(execFile);
const origin = 'https://www.fsidigital.ca';
async function check(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin || url.pathname !== path || url.search || url.hash) throw Error('Invalid baseline URL');
  const {stdout} = await run('curl', ['--silent','--show-error','--compressed','--max-time','18',
    '--dump-header','-','--write-out','\n%{http_code}',url.href], {maxBuffer:8*1024*1024});
  const end = stdout.lastIndexOf('\n');
  const status = Number(stdout.slice(end+1));
  let body = stdout.slice(0,end), headers = '';
  while(body.startsWith('HTTP/')) {
    const split = /\r?\n\r?\n/.exec(body);
    if (!split) throw Error('Invalid response');
    headers=body.slice(0,split.index); body=body.slice(split.index+split[0].length);
  }
  const $ = load(body);
  const directives = $('meta[name]').toArray().filter(e=>/^(robots|googlebot)$/i.test($(e).attr('name')))
    .map(e=>$(e).attr('content')||'').concat(headers.split(/\r?\n/).filter(h=>/^x-robots-tag:/i.test(h)));
  const canonicals = $('link[rel~="canonical"]').map((_,e)=>$(e).attr('href')).get();
  const issues = [];
  if(status!==200) issues.push('http-'+status);
  if(canonicals.length!==1 || canonicals[0]!==url.href) issues.push('check-canonical');
  if(directives.some(x=>/\b(noindex|none)\b/i.test(x))) issues.push('index-blocked');
  if($('h1').length!==1 || !$('h1').text().trim()) issues.push('check-heading');
  if(!$('title').text().trim()) issues.push('missing-title');
  if($('meta[http-equiv="refresh" i]').length) issues.push('refresh-redirect');
  return {path,status,issues};
}
(async()=>{
  const targets = rows.filter(([,state])=>state==='excluded').map(([p])=>p);
  if(targets.length!==248 || new Set(targets).size!==248) throw Error('Unexpected baseline');
  let next=0;
  await Promise.all(Array.from({length:2}, async()=>{
    while(next<targets.length){
      const path=targets[next++]; let result;
      try {result=await check(path)} catch(e){result={path,issues:['request-failed'],error:String(e.code||e.name)}}
      console.log(JSON.stringify(result));
      await delay(300);
    }
  }));
})().catch(e=>{console.error(e.message);process.exitCode=1});
