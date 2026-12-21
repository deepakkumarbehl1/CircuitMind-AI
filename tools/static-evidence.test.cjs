const test=require('node:test'),assert=require('node:assert/strict')
const triage=require('../competition/STATIC_FINDINGS_TRIAGE.json')
const flow=require('../competition/STATIC_HTML_FLOW_REVIEW.json')
test('every original finding has an individual classification',()=>{
 assert.equal(triage.results.length,176)
 assert.ok(triage.results.every(r=>typeof r.file==='string'&&Number.isInteger(r.line)&&r.disposition))
 assert.equal(Object.values(triage.counts).reduce((a,b)=>a+b,0),176)
})
test('each unresolved HTML signal has scoped evidence and an explicit limitation',()=>{
 const original=triage.results.filter(r=>r.disposition==='html-flow-review')
 assert.equal(original.length,33)
 assert.equal(flow.results.length,original.length)
 flow.results.forEach((r,i)=>{
  assert.equal(r.file,original[i].file)
  assert.equal(r.originalLine,original[i].line)
  assert.ok(r.observation&&r.limitation)
 })
})
