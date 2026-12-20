// Refresh with node --import tsx scripts/first-five-scorecard.cjs. Read-only provider access.
// Only aggregate statistics go to disk. No email addresses, tokens or user-level events.
const fs = require('node:fs')
const { google } = require('googleapis')
const { isCheckoutStart } = require('../lib/telemetry/checkout-start.ts')
const { isTestOrInternalContact } = require('../lib/leads/commercial-eligibility.ts')
const since = '2026-12-15T14:10:15.000Z'
const campaign = 'funding_check_202612'
const cfg = require('dotenv').parse(fs.readFileSync('.env.production.local'))
const auth = new google.auth.JWT({
  email: cfg.GOOGLE_SHEETS_CLIENT_EMAIL.trim(), key: cfg.GOOGLE_SHEETS_PRIVATE_KEY.replace(/\\n/g,'\n').trim(),
  scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly']
})
const api = google.sheets({version:'v4',auth})
async function get(range) {
  return (await api.spreadsheets.values.get({spreadsheetId:cfg.GOOGLE_SHEET_ID.trim(),range})).data.values || []
}
function bucket(source,ref) {
  if (/^resource_\d\d$/.test(source)) return source
  if (/^linkedin$/i.test(source) || /linkedin\.com/i.test(ref)) return 'LinkedIn'
  if (/^(ontario|canada|usa)$/.test(source)) return 'Worksheet: '+source
  if (/facebook|fb\.com/i.test(source+' '+ref)) return 'Facebook'
  if (/email|newsletter|alert|recovery/i.test(source)) return 'Email'
  if (/google\.|bing\.|duckduckgo\.|yahoo\./i.test(ref)) return 'Search referral'
  if (source && !['N/A','organic_content','direct'].includes(source)) return 'Other tagged'
  return 'Direct / unknown'
}
function validEmail(email,name) {
  return email && email.includes('@') && !/@checkout\.fsidigital\.ca$/i.test(email) && !isTestOrInternalContact({email,name})
}
function pathOnly(raw) {
  try {
    const name = new URL(raw || '/', 'https://www.fsidigital.ca').pathname
    return /^\/[a-z0-9/-]*$/i.test(name) && name.length < 120 && !/admin|token|unsubscribe|verify|\/report\//i.test(name) ? name : 'Other'
  } catch { return 'Other' }
}
async function run() {
  const now = Date.now()
  const current = date => Date.parse(date)>=Date.parse(since) && Date.parse(date)<=now
  const [dates,leads,orders,prospects] = await Promise.all([
    get("'Funnel Events'!A:A"),get('Leads!A2:BV'),get("'Product Purchases'!A2:Y"),get('OutreachProspects!A2:V')
  ])
  const start = dates.findIndex(row => current(row[0]))
  if(start < 0) throw Error('Missing event data')
  const events=[]
  for(let n=start+1;n<=dates.length;n+=4000) events.push(...await get("'Funnel Events'!A"+n+':Q'+Math.min(n+3999,dates.length)))
  const bySource=new Map(), pages=new Map(), campaigns=new Map(), seen=new Set(), checkouts=new Set()
  const make=()=>({sessions:0,high:0,qualified:0,starts:0,orders:0,USD:0,CAD:0})
  const row=(map,k)=>{if(!map.has(k))map.set(k,make());return map.get(k)}
  const total=make()
  for(const label of ['LinkedIn','Facebook','Email','resource_01','resource_16','resource_09','resource_18','resource_13'])row(bySource,label)
  row(campaigns,campaign)
  const sessions=new Map()
  const tracked = name => name === campaign || /^project_check_(irap|aerospace|sf|kc|columbus)$/.test(name)
  for(const r of events){
    if(!current(r[0])||!r[2]||r[2]==='sess_anonymous'||/Likely Bot|Suspicious/.test(r[11]))continue
    if(!sessions.has(r[2]))sessions.set(r[2],[])
    sessions.get(r[2]).push(r)
  }
  for(const [id,ev] of sessions){
    const landing=ev.find(r=>r[1]==='page_view')||ev.find(r=>r[1]==='session_start')
    const started=ev.some(r=>isCheckoutStart({eventName:r[1],heuristicMetadata:r[16]}))
    if(started) checkouts.add(id)
    if(!landing)continue
    const tagged=ev.findLast(r=>r[7]===campaign && /^resource_(0[1-9]|1\d|2[0-5])$/.test(r[5]))||ev.find(r=>tracked(r[7]))||ev.find(r=>r[1]==='session_start'&&r[5])||landing
    const groups=[total,row(bySource,bucket(tagged[5],landing[4])),row(pages,pathOnly(landing[3]))]
    if(tracked(tagged[7]))groups.push(row(campaigns,tagged[7]))
    for(const g of groups){g.sessions++;if(started)g.starts++;if(ev.some(r=>r[11]==='High Confidence Human'))g.high++}
  }
  total.starts=checkouts.size
  const qualified=new Set()
  for(const l of leads){
    const email=l[2]?.toLowerCase().trim()
    if(!current(l[0])||!validEmail(email,l[3])||qualified.has(email)||!['A','B'].includes(l[14]))continue
    qualified.add(email)
    total.qualified++;row(bySource,bucket(l[27],'')).qualified++
    if(tracked(l[29]))row(campaigns,l[29]).qualified++
  }
  const before=new Set(),buyers=new Set()
  for(const o of orders.sort((a,b)=>Date.parse(a[8])-Date.parse(b[8]))){
    const email=o[1]?.trim().toLowerCase()
    if(!validEmail(email,o[2])||!o[21]||seen.has(o[21])||o[9]!=='completed'||!['completed','provider_capture_verified','stripe_payment_verified'].includes(o[22]?.toLowerCase())||!['USD','CAD'].includes(o[20])||!(Number(o[4])>0)||/test|sandbox|fixture|price.verification/i.test([o[12],o[13],o[14]].join(' ')))continue
    seen.add(o[21])
    if(Date.parse(o[8])<Date.parse(since)){before.add(email);continue}
    if(!current(o[8]))continue
    if(!before.has(email))buyers.add(email)
    const groups=[total,row(bySource,bucket(o[12],o[11])),row(pages,pathOnly(o[10]))]
    if(tracked(o[14]))groups.push(row(campaigns,o[14]))
    for(const g of groups){g.orders++;g[o[20]]+=Number(o[4])}
  }
  const key=require('dotenv').parse(fs.readFileSync('.env.local')).RESEND_API_KEY
  const partners=[["Business to Bruce","01a282b8-cc66-707d-aa84-ade126dfc28f","resource_15"],["YES Montreal","01a282b9-25da-7b55-9239-1b6242ae321d","resource_02"],["WESK","01a282b8-d1e0-766f-a69f-8a2fc1161bb3","resource_17"],["Hamilton Business Centre","01a282b5-d502-7ded-96cc-46004a2d9153","resource_10"],["Brampton Entrepreneur Centre","01a282b5-dfdc-7d72-88f6-f3b06b4a76ab","resource_07"],["Waterloo Region Small Business Centre","01a282b5-e688-7909-aabb-35a36ee9f0a0","resource_08"],["PARO","01a282b5-f8fc-79ce-af1d-0a5071972aaf","resource_04"],["Sarnia-Lambton","01a282b5-ff50-7e1f-8652-a9363bd7dccf","resource_14"],["PEI Business Women’s Association","01a282b6-b56f-799d-99dd-1ba39f474d28","resource_20"],["Richmond Hill SBEC","01a282b6-bf16-73c4-91d5-7b178995ee20","resource_12"],["Toronto Starter Company Plus","01a282b6-c794-7522-90ce-e42561eda823","resource_11"],["NJSBDC Rutgers–Newark","01a282b6-d0bb-7754-abab-c28513a273fb","resource_06"],['Community Futures Peterborough','01a27ed9-aee1-7cfa-b8c4-b93672bb4d5f','resource_13'],['Centre for Women in Business','01a27ed7-c3b6-7960-92be-7c88b82366e8','resource_18'],['Guelph-Wellington','01a27ed4-3c0d-7c18-ab21-3ec15b9b3cbf','resource_09'],['WeBC','01a27d5e-e259-7f28-bb03-2e32992ac38c','resource_01'],['Alberta Women Entrepreneurs','01a27d5f-f604-7f3d-ad1b-6867f984633e','resource_16']]
  const enquiries=[['Ontario enquiry','01a27ed4-33b5-7075-8368-1ed92570aa0b','on_buy'],['Virginia enquiry','01a27ed4-36ea-7609-a475-576ea46efd80','va_start'],['Colorado enquiry','01a27ed4-397f-7be0-ae1a-1090d7f24ec8','co_retail']]
  partners.push(
    ["NJSBDC Rutgers–Camden","01a284f4-b9e2-7964-a6ce-4e57772c7e11","resource_21"],
    ["NJSBDC Stockton","01a284f4-c042-73f5-ad48-61b4d4bc67b7","resource_22"],
    ["NJSBDC Brookdale","01a284f4-c6b8-7c59-94e1-aa73f5520710","resource_23"],
    ["NJSBDC TCNJ","01a284f4-cd93-776a-afe2-aece58881dc8","resource_24"],
    ["NJSBDC William Paterson","01a284f4-d364-72e5-8331-17195b1c3781","resource_25"],
  )
  for(const [,,source] of partners)row(bySource,source)
  const forms = [
    {label:'WeMB',source:'resource_03',state:'Web form receipt confirmed, 17 Dec',reply:'Not confirmed'},
    {label:'Invest Ottawa',source:'resource_05',state:'Web form receipt confirmed, 17 Dec',reply:'Not confirmed'},
    {label:'NLOWE',source:'resource_19',state:'Web form receipt confirmed, 17 Dec',reply:'Not confirmed'}
  ]
  for (const form of forms) row(bySource,form.source)
  const allMessages=[...partners,...enquiries]
  const states=[]
  for(let offset=0;offset<allMessages.length;offset+=4) {
    const batch=allMessages.slice(offset,offset+4)
    if(states.length) await new Promise(resolve=>setTimeout(resolve,1100))
    states.push(...await Promise.all(batch.map(async ([label,id,source])=>{
    let state='unavailable'
    try{
      const response=await fetch('https://api.resend.com/emails/'+id,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(10000)})
      if(response.ok)state=(await response.json()).last_event||state
    }catch{}
    const reply=prospects.some(p=>p[17]===id&&(current(p[19])||/^(yes|true)$/i.test(p[9])))
    return {label,source,state,reply:reply?'Recorded':'Not confirmed'}
    })))
  }
  states.splice(partners.length,0,...forms)
  const top=m=>[...m].sort((a,b)=>b[1].USD-a[1].USD||b[1].sessions-a[1].sessions).slice(0,12)
  const recent = [...sessions.values()].map(ev=>ev.filter(r=>Date.parse(r[0])>=now-86400000))
  const intent24h=recent.filter(ev=>ev.some(r=>isCheckoutStart({eventName:r[1],heuristicMetadata:r[16]})) ||
    ev.some(r=>r[1]==='checkout_profile_completed' && ev.some(t=>t[1]==='checkout_valid_email_entered' && t[3]===r[3])) ||
    ev.some(r=>r[1]==='project_check_completed' && /"timing":"soon"/.test(r[16]) &&
      ev.some(t=>/^project_check_(calculator|report)$/.test(t[1]) && t[3]===r[3] && t[16]===r[16]))).length
  const qualified24h=new Set(leads.filter(l=>current(l[0]) && Date.parse(l[0])>=now-86400000 && ['A','B'].includes(l[14]) && validEmail(l[2]?.toLowerCase().trim(),l[3])).map(l=>l[2].toLowerCase().trim())).size
  const steps = Object.fromEntries(['project_check_completed','project_check_calculator','project_check_report','report_sample_clicked','report_checkout_clicked','report_sample_to_checkout','checkout_card_impression','checkout_field_visible','checkout_email_visible','checkout_profile_edited','checkout_profile_engaged','checkout_profile_completed','checkout_valid_email_entered','checkout_blocked_email','checkout_blocked_profile','checkout_started'].map(name=>[name,[...sessions.values()].filter(ev=>ev.some(r=>r[1]===name &&
    (name.startsWith('project_check_') || (r[3]?.startsWith('/products/') && ev.some(t=>t[1]==='checkout_card_impression' && t[3]===r[3]))))).length]))
  const views=[...sessions.values()].filter(ev=>ev.some(r=>r[1]==='checkout_field_visible'))
  console.log('Checkout exposure audit:',JSON.stringify({viewed:views.length,
    singlePage:views.filter(ev=>ev.filter(r=>r[1]==='page_view').length===1).length,
    highConfidence:views.filter(ev=>ev.some(r=>r[11]==='High Confidence Human')).length,
    referralFromSearch:views.filter(ev=>ev.some(r=>/google\.|bing\.|duckduckgo\.|yahoo\./i.test(r[4]))).length,
    byProduct:Object.fromEntries(['funding-match-report','bundle','toolkit','action-plan','approval-library'].map(p=>[p,views.filter(ev=>ev.some(r=>r[1]==='checkout_field_visible'&&r[3]==='/products/'+p)).length]))}))
  const data={intent24h,qualified24h,steps,start:since,asOf:new Date(now).toISOString(),through:events.at(-1)?.[0],newCustomers:buyers.size,total,channels:[...bySource],campaigns:top(campaigns),landingPages:top(pages),partners:states.slice(0,partners.length+forms.length),enquiries:states.slice(partners.length+forms.length)}
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const table=(name,arr)=>'<h2>'+name+'</h2><div><table><tr><th>Source / page</th><th>Sessions</th><th>High confidence</th><th>Qualified</th><th>Starts</th><th>Orders</th><th>Orders / sessions</th><th>USD</th><th>CAD</th></tr>'+arr.map(([k,r])=>'<tr><td>'+esc(k)+'</td>'+[r.sessions,r.high,name==='Landing pages'?'—':r.qualified,r.starts,r.orders,r.sessions?(100*r.orders/r.sessions).toFixed(2)+'%':'—',r.USD.toFixed(2),r.CAD.toFixed(2)].map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</table></div>'
  const singlePage=views.filter(ev=>ev.filter(r=>r[1]==='page_view').length===1).length
  const partnerTotals=make()
  for(const [source,metrics] of bySource) if(/^resource_(0[1-9]|1\d|2[0-5])$/.test(source)) {
    for(const k of Object.keys(partnerTotals)) partnerTotals[k]+=metrics[k]
  }
  const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FSI Digital · First five buyers</title><style>body{font:15px/1.5 system-ui;margin:auto;padding:4%;max-width:1180px;background:#f5f8f7;color:#123142}header{padding:22px 30px;color:white;background:#103340;border-radius:15px}table{width:100%;border-collapse:collapse;background:white}td,th{padding:10px;border-bottom:1px solid #dce5e7;text-align:right}th{background:#dbeee8}td:first-child,th:first-child{text-align:left;overflow-wrap:anywhere}div{overflow:auto}p{max-width:90ch}a{color:#087263}</style><header>FSI DIGITAL · FIRST FIVE / PRIVATE<h1>'+buyers.size+' of 5 new buyers · '+total.orders+' of 25 orders</h1>US $'+total.USD.toFixed(2)+' and CA $'+total.CAD.toFixed(2)+' since launch · Monthly objective US $2,500</header><p>Launch: '+since+' · Refreshed: '+data.asOf+'<br>Last recorded site event: '+esc(data.through)+'</p>'+table('Site totals',[['All',total]])+table('Channels',data.channels)+table('Tracked campaign',data.campaigns)+table('Landing pages',data.landingPages)+'<h2>Referral evidence</h2><p>Partner worksheet links are tagged. A referral session requires an observed site event with the partner code; a worksheet request or email click alone is not a buyer. A later tagged visit in the same session can change attribution. This shows association, not proof of incremental revenue.</p><p>Partner-coded sessions: '+partnerTotals.sessions+' · Checkout starts: '+partnerTotals.starts+' · Verified orders: '+partnerTotals.orders+' · US $'+partnerTotals.USD.toFixed(2)+' · CA $'+partnerTotals.CAD.toFixed(2)+'</p><h2>Last 24 hours · target 17 qualified funding seekers</h2><p>Distinct A/B lead emails: '+qualified24h+' · Strong intent sessions: '+intent24h+'. Do not add these counts. Intent means checkout started, completed profile with valid-format email, or project within 90 days followed by a calculator or report click. Sessions do not verify identities.</p><h2>Project checks and new checkout · distinct sessions per step</h2>'+Object.entries(steps).map(([k,v])=>'<p>'+esc(k.replaceAll('_',' '))+': '+v+'</p>').join('')+'<p>Product steps require the December 17 checkout card signal on that page. Field visibility requires one second. A visible form is not a payment attempt. Steps may overlap.</p><h2>Partnerships and individual enquiry replies</h2>'+states.map(p=>'<p>'+p.label+' · '+p.source+' · Provider: '+esc(p.state)+' · Reply: '+p.reply+'</p>').join('')+'<p>Reply status reflects the outreach ledger only, not a full inbox check. Opens and clicks may be automated. Three individual follow-ups sent; no bulk newsletter.</p><p>Measured sessions exclude flagged bots, suspicious traffic and anonymous session IDs. High confidence is an estimate, not verified people. Qualified = distinct non-internal A/B leads; qualification is not marketing permission. Orders count unique completed captures, not test tags or refunds. Channel and landing page use recorded attribution; orders per session is an aggregate ratio, not a matched buyer conversion. Missing tags can hide campaign visits. No denominator = —.</p></html>'
  if(html.split('</html>').length!==2 || html.split(' · Provider: ').length!==states.length+1) throw Error('Dashboard section mismatch')
  fs.writeFileSync('reports/distribution-2026-12-15/performance.html',html)
  console.log(JSON.stringify(data))
}
run().catch(e=>{console.error('Scorecard unavailable',e.code||e.name);process.exitCode=1})
