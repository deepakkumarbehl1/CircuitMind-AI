const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),dir=path.join(root,'competition/verification/visual-usability/current-goal')
const read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8').replace(/^\uFEFF/,''))
const rows=p=>fs.readFileSync(path.join(dir,p),'utf8').trim().split(/\r?\n/).map(JSON.parse)
const old=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''))
const triage=old('competition/STATIC_FINDINGS_TRIAGE.json'),html=old('competition/STATIC_HTML_FLOW_REVIEW.json')
const key=r=>r.file+':'+(r.line??r.originalLine)
const keys=new Set(triage.results.map(key)),htmlKeys=new Set(html.results.map(key))
assert.equal(keys.size,176);assert.equal(htmlKeys.size,33)
assert.equal(triage.results.length,keys.size)
assert.equal(html.results.length,htmlKeys.size)
const dispositions={}
for(const finding of triage.results){
 assert.ok(finding.file&&Number.isInteger(finding.line)&&finding.message&&finding.kind&&finding.disposition)
 dispositions[finding.disposition]=(dispositions[finding.disposition]||0)+1
}
assert.deepEqual(dispositions,triage.counts)
const htmlFindings=new Set(triage.results.filter(r=>r.disposition==='html-flow-review').map(key))
assert.deepEqual(htmlKeys,htmlFindings)
assert.ok(html.results.every(r=>keys.has(key(r))&&r.observation&&r.limitation))
const records=rows('registry/records.jsonl'),summary=read('registry/summary.json'),byCategory={}
assert.equal(records.length,summary.total);assert.equal(new Set(records.map(r=>r.id)).size,records.length)
for(const r of records){
 const c=byCategory[r.category]??={records:0,passed:0,failed:0,unverified:0}
 c.records++;assert.ok(['passed','failed','unverified'].includes(r.status));c[r.status]++
}
for(const [name,c] of Object.entries(byCategory))for(const k of Object.keys(c))assert.equal(c[k],summary.totals[name][k])
const visualDir='competition/verification/visual-usability/shared-illustrations'
const pinRows=fs.readFileSync(path.join(root,visualDir,'pin-agreement/source-pin-records.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse)
const artRows=fs.readFileSync(path.join(root,visualDir,'render-audit/registry.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse)
const physicalIds=new Set(records.filter(r=>r.category!=='footprint templates').map(r=>r.id))
assert.equal(pinRows.length,physicalIds.size);assert.equal(artRows.length,physicalIds.size)
assert.ok(pinRows.every(r=>physicalIds.has(r.id))&&artRows.every(r=>physicalIds.has(r.id)))
const pins={sourceMatched:pinRows.filter(r=>r.status==='source-agreement').length,
 manufacturerPositions:pinRows.reduce((n,r)=>n+r.manufacturerPositionIds.length,0),
 manufacturerRecords:pinRows.filter(r=>r.manufacturerPositionIds.length).length,
 unknownNames:pinRows.reduce((n,r)=>n+r.unknownNameIds.length,0)}
const artwork=old(visualDir+'/render-audit/report.json')
const modules=read('modules/report.json'),visual=read('production/evidence.json')
assert.ok(modules.results.every(r=>r.physicalCoordinatesMatch&&r.mouseWireAndReload&&r.renderedLabels.length===r.terminalCount))
assert.ok(Object.values(visual.checks).every(Boolean)&&visual.errors.length===0)
const report={static:{classified:keys.size,dispositions,htmlScopedReviews:htmlKeys.size,recordedOriginalScanLocationsMatching:triage.results.filter(r=>r.sourceMatchesSignal===true).length,scope:'Source review with per-signal limitations, not exhaustive data-flow proof'},
 registry:{total:records.length,physical:physicalIds.size,byCategory},artwork,pins,modules:modules.results.map(({query,id,name,terminalCount})=>({query,id,name,terminalCount})),
 visualChecks:visual.checks,simulations:{pulseEcho:'supported ideal model',boardPassives:'partial board models',adc:'supported ADC model'}}
fs.writeFileSync(process.env.CIRCUITMIND_RECONCILIATION_OUTPUT||path.join(dir,'reconciliation.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({classified:keys.size,html:htmlKeys.size,physical:physicalIds.size,pins,modules:modules.results.length}))
