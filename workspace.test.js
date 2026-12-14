const test=require('node:test'),assert=require('node:assert/strict')
const {initialWorkspace,makeCircuit,parsePorts,encodeWorkspace,decodeWorkspace,reportFor,demo,propose}=require('./engine')
test('fresh workspace is empty and old study is preserved',()=>{
 assert.deepEqual(initialWorkspace().projects[0].circuits[0].loads,[])
 assert.deepEqual(initialWorkspace(demo()).projects[0].circuits[0].loads,demo().loads)
})
test('storage distinguishes unknown inputs, output mode and user text',()=>{
 const w=initialWorkspace()
 w.projects[0].name='unknown'
 w.projects[0].circuits[0].loads.push({volts:null,pin:NaN})
 assert.deepEqual(decodeWorkspace(encodeWorkspace(w)),w)
})
test('GPIO maps reject duplicates and invalid slots',()=>{
 for(const s of ['','1,1','1,2,','-1','1.1','NaN'])assert.throws(()=>parsePorts(s))
 assert.deepEqual(parsePorts('0, 21'),[0,21])
})
test('GPIO reuse across controllers is independent, UART conflicts are local',()=>{
 const p=initialWorkspace().projects[0]
 p.circuits.push(makeCircuit('Sensors','RP2040',[1,2]))
 for(const c of p.circuits)c.loads.push({pin:1,volts:null,count:1,ma:10})
 const conflicts=()=>reportFor(p).audits.map(a=>a.issues.some(([kind])=>kind==='Conflict'))
 assert.deepEqual(conflicts(),[false,false])
 p.links.push({from:0,tx:1,to:1,rx:2})
 assert.deepEqual(conflicts(),[true,false])
 p.circuits[1].ports=[1,3]
 assert.ok(reportFor(p).audits[1].issues.some(([kind])=>kind==='Off map'))
})
test('draft respects reservations and GPIO zero',()=>{
 const c=makeCircuit('A','Custom',[0,8,22])
 const [l]=propose(c,['BME280'],[8])
 assert.deepEqual([l.pin,l.clock],[0,22])
})
