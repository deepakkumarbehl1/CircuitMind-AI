const test=require('node:test'),assert=require('node:assert/strict')
const {walkRequirements,reportFor,initialWorkspace,demo,parsePorts,encodeWorkspace,decodeWorkspace}=require('./engine')
test('V4 project scan separates known conflicts from missing evidence across controllers',()=>{
 const p=initialWorkspace(demo()).projects[0],c=p.circuits[0]
 c.converter='present';c.ground='missing';c.loads[1].motor='present'
 p.circuits.push({...c,loads:[{signals:[],name:'unknown'}]})
 const scans=reportFor(p).audits.map(a=>a.scan.requirements)
 const state=id=>scans[0].find(r=>r.id===id)?.state
 assert.equal(state('translation-0'),'Required')
 assert.equal(state('supply'),'Insufficient')
 assert.equal(state('upstream'),'Unknown')
 assert.equal(state('reference'),'Missing')
 assert.equal(state('motor-1'),'Unknown')
 assert.equal(scans[1].find(r=>r.id==='symbol-0').state,'Unknown')
 c.loads[0].volts=3
 assert.ok(!reportFor(p).audits[0].scan.requirements.some(r=>r.id==='translation-0'))
})
test('shared dependencies deduplicate and cycles stop explicitly',()=>{
 const a={id:'a',children:[]};a.children.push(a)
 const result=walkRequirements([a,a])
 assert.equal(result.requirements.length,1)
 assert.deepEqual(result.warnings,['Cycle at a'])
 assert.ok(walkRequirements([a],0).warnings.length)
})
test('larger maps round trip without ten-pin truncation',()=>{
 const ports=Array.from({length:48},(_,i)=>i)
 assert.deepEqual(decodeWorkspace(encodeWorkspace(parsePorts(ports.join(',')))),ports)
})
