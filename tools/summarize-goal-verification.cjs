// Reconcile the saved production-browser evidence without treating templates as devices.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const dir=path.join(root,'competition/verification/visual-usability/goal-verification')
const json=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'))
const lines=p=>fs.readFileSync(path.join(dir,p),'utf8').trim().split(/\r?\n/).map(JSON.parse)
const triage=JSON.parse(fs.readFileSync(path.join(root,'competition/STATIC_FINDINGS_TRIAGE.json'),'utf8'))
const flow=JSON.parse(fs.readFileSync(path.join(root,'competition/STATIC_HTML_FLOW_REVIEW.json'),'utf8'))
const key=r=>[r.file,r.line??r.originalLine].join(':')
const triageKeys=new Set(triage.results.map(key)),flowKeys=new Set(flow.results.map(key))
assert.equal(triage.results.length,176)
assert.equal(triageKeys.size,176)
assert.equal(flowKeys.size,33)
assert.ok(flow.results.every(r=>r.observation&&r.limitation&&triageKeys.has(key(r))))
const records=lines('registry/records.jsonl'),summary=json('registry/summary.json')
const counts={}
for(const r of records){
 const c=counts[r.category]??={records:0,passed:0,failed:0,unverified:0}
 c.records++;c[r.status]++
}
assert.equal(records.length,summary.total)
assert.equal(new Set(records.map(r=>r.id)).size,records.length)
for(const [name,c] of Object.entries(counts))
 for(const k of Object.keys(c))assert.equal(c[k],summary.totals[name][k],name+' '+k)
const pins=lines('pin-agreement/source-pin-records.jsonl')
assert.equal(pins.length,json('pin-agreement/source-pin-browser.json').coverage.total)
const boardPins=pins.reduce((n,r)=>n+r.manufacturerPositionIds.length,0)
const report={
 static:{classified:triageKeys.size,htmlScopedReviews:flowKeys.size,scope:'File-level review with explicit limitations'},
 registry:{total:records.length,byCategory:counts,scope:summary.scope},
 pinAgreement:{records:pins.length,sourceMatched:pins.filter(r=>r.status==='source-agreement').length,
  unknownNameIdentifiers:pins.reduce((n,r)=>n+r.unknownNameIds.length,0),
  manufacturerPositionRecords:pins.filter(r=>r.manufacturerPositionIds.length).length,manufacturerPositions:boardPins},
 pointer:json('passives/passive-transistor-pointer.json').groups,
 simulations:{pulseEcho:json('pulse-echo/report.json').errors.length===0,
  boardPassiveCases:json('board-passives/report.json').results.length,
  adc:json('adc-probe/report.json').persistenceVerified},
 visual:json('evidence.json').checks,
 releaseViewports:json('journeys/browser-release-acceptance.json').viewports.map(v=>v.viewport)
}
fs.writeFileSync(path.join(dir,'reconciliation.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({classified:report.static.classified,html:report.static.htmlScopedReviews,
 records:records.length,sourceMatched:report.pinAgreement.sourceMatched,manufacturerPositions:boardPins},null,2))
