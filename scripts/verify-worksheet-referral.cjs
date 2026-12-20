// In-memory attribution checks: no network, production storage or real orders.
require('tsx/cjs')
const assert = require('node:assert/strict')
const {worksheetReferral} = require('../lib/telemetry/worksheet-referral.ts')
const values = new Map()
const now = Date.now
let time = now()
Date.now = () => time
const origin = 'https://www.fsidigital.ca'
global.window = { location: {origin, search:''} }
global.document = {referrer:origin + '/funding-checklists/usa.html'}
global.sessionStorage = {getItem:key=>values.get(key),setItem:(k,v)=>values.set(k,v),removeItem:key=>values.delete(key)}
function read(search='') {
  window.location.search = search
  return worksheetReferral()
}
const tag = '?utm_medium=worksheet&utm_campaign=funding_check_202612&utm_source='
for (let i = 1; i <= 25; i++) {
  const code = 'resource_' + String(i).padStart(2,'0')
  const touch = read(tag+code)
  assert.deepEqual(touch,{utmSource:code,utmMedium:'worksheet',utmCampaign:'funding_check_202612'})
  assert.deepEqual(read(),touch)
}
time += 30 * 60000
assert.equal(read(),undefined)
for (const link of [tag+'resource_00',tag+'resource_26',tag+'resource_03x',tag+'untrusted',tag.replace('202612','202601')+'resource_03','?utm_source=newsletter','?go_action=example']) {
  read(tag+'resource_03')
  assert.equal(read(link),undefined)
  assert.equal(read(),undefined)
}
read(tag+'resource_24')
document.referrer='https://outside.invalid/'
assert.equal(read(),undefined)
global.sessionStorage={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}}
assert.equal(read(tag+'resource_09').utmSource,'resource_09')
assert.equal(read(),undefined)
Date.now = now
console.log('PASS: 25 referral codes, same-tab continuation, expiry, new sources, unrelated tags and unavailable storage.')
