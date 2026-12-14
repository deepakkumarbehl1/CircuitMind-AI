const {test}=require('node:test')
const assert=require('node:assert/strict')
const {demo,initialWorkspace,makeCircuit,planCorrections,verifyCircuit,propose,reportFor}=require('./engine')
const sample=()=>initialWorkspace(demo()).projects[0]
test('preview keeps original immutable, preserves critical voltage and current findings',()=>{
 const p=sample(),copy=structuredClone(p)
 const {before,after,candidate}=planCorrections(p,0)
 assert.deepEqual(p,copy)
 assert.equal(before.issues.length-after.issues.length,1)
 assert.ok(after.issues.some(x=>x[0]==='Critical'))
 assert.ok(after.issues.some(x=>x[0]==='Over budget'))
 assert.equal(candidate.loads[0].volts,5)
 assert.equal(candidate.budget,3000)
 assert.notEqual(candidate.loads[1].pin,4)
})
test('no free pins means no proposed patch',()=>{
 const p=sample();p.circuits[0].ports=[4,8]
 assert.equal(planCorrections(p,0).candidate,null)
})
test('UART comparison uses sender and receiver, respects reservations',()=>{
 const p=sample();p.circuits.push(makeCircuit('Aux','Test',[1]))
 p.circuits[1].outputHigh=5
 p.links.push({from:1,tx:1,to:0,rx:1})
 const result=reportFor(p).audits[0]
 assert.ok(result.issues.some(([t,m])=>t==='Critical'&&m.includes('Aux TX')))
 assert.notEqual(planCorrections(p,0).candidate.loads[1].pin,1)
})
test('output high compared only when both inputs are known',()=>{
 const p=sample(),c=p.circuits[0]
 c.outputHigh=5
 assert.ok(verifyCircuit(p,0).issues.some(([t,m])=>t==='Unknown'&&m.includes('LED chain')))
 c.loads[2].inputLimit=3
 assert.ok(verifyCircuit(p,0).issues.some(([t,m])=>t==='Critical'&&m.includes('LED chain')))
})
test('I2C correction uses distinct supported addresses and retains bus discrepancies',()=>{
 const p=sample(),c=p.circuits[0]
 const pair=propose(c,['BME280','BME280'])
 pair[1].addr=pair[0].addr;pair[0].volts=3.3;pair[1].volts=3
 c.loads=pair
 const {candidate,after}=planCorrections(p,0)
 assert.equal(candidate.loads[1].addr,'0x76')
 assert.ok(after.issues.some(x=>x[0]==='Review'))
 assert.equal(c.loads[1].addr,'0x77')
})
test('allocate GPIO zero and preserve user evidence',()=>{
 const p=sample(),c=p.circuits[0]
 c.ports=[0,1];c.loads=[{name:'A',signals:[{name:'EN',pin:NaN}],evidence:{possibleDifferences:['VIN']}}]
 const {candidate,after}=planCorrections(p,0)
 assert.equal(candidate.loads[0].signals[0].pin,0)
 assert.ok(after.issues.some(x=>x[0]==='Review'))
})
test('invalid electrical evidence remains an explicit CircuitGuard finding',()=>{const p=sample(),c=p.circuits[0];c.loads=[{name:'Documented sensor',pin:4,volts:3.3,count:1,ma:10,electricalProfile:{validation:{valid:false,findings:[{kind:'contradictory-range'}]}}}];const result=verifyCircuit(p,0);assert.ok(result.issues.some(([t,m])=>t==='Unverified'&&m.includes('contradictory')))} )
