const test=require('node:test'),assert=require('node:assert/strict')
const triage=require('./competition/STATIC_FINDINGS_TRIAGE.json')
const html=require('./competition/STATIC_HTML_FLOW_REVIEW.json')
test('every original finding has a distinct individual disposition',()=>{
 assert.equal(triage.results.length,176)
 assert.equal(new Set(triage.results.map(r=>r.file+':'+r.line+':'+r.kind)).size,176)
 assert.ok(triage.results.every(r=>r.file&&r.kind&&r.disposition&&Number.isInteger(r.line)))
})
test('all 33 HTML findings have matching scoped observations and limitations',()=>{
 const original=triage.results.filter(r=>r.disposition==='html-flow-review')
 const reviewed=new Map(html.results.map(r=>[r.file+':'+r.originalLine,r]))
 assert.equal(original.length,33);assert.equal(reviewed.size,33)
 for(const r of original){
  const review=reviewed.get(r.file+':'+r.line)
  assert.ok(review?.observation&&review?.limitation,r.file+':'+r.line)
 }
})
