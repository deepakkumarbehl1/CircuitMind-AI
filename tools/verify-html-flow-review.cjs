const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const triage=JSON.parse(read('competition/STATIC_FINDINGS_TRIAGE.json'))
const review=JSON.parse(read('competition/STATIC_HTML_FLOW_REVIEW.json'))
assert.equal(triage.results.length,176)
assert.equal(new Set(triage.results.map(r=>r.file+':'+r.line)).size,176)
const counts={}
for(const r of triage.results){
 assert.ok(r.file&&Number.isInteger(r.line)&&r.disposition)
 counts[r.disposition]=(counts[r.disposition]||0)+1
}
assert.deepEqual(counts,triage.counts)
const expected=triage.results.filter(r=>r.disposition==='html-flow-review').map(r=>r.file+':'+r.line).sort()
assert.deepEqual(review.results.map(r=>r.file+':'+r.originalLine).sort(),expected)
for(const r of review.results){
 assert.ok(['related-path-reviewed','location-drifted'].includes(r.classification),r.file+':'+r.originalLine)
 assert.ok(r.observation&&r.limitation&&r.anchor)
 assert.ok(read(r.file).includes(r.anchor),'Review anchor changed: '+r.file+':'+r.originalLine)
}
console.log('Verified '+triage.results.length+' individual classifications and '+review.results.length+' scoped HTML review records')
