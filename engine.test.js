const test=require('node:test'),assert=require('node:assert/strict')
const {demo,audit}=require('./engine')
test('demo flags three independent faults',()=>{
 const r=audit(demo())
 assert.equal(r.total,4050)
 assert.deepEqual(r.issues.map(x=>x[0]),['Critical','Conflict','Over budget'])
})
test('equal limits and distinct pins',()=>{
 const d=demo();d.loads[0].volts=3.3;d.loads[0].pin=6;d.budget=4050
 assert.deepEqual(audit(d).issues,[])
})
for(const key of ['pin','count','ma','volts'])test('unknown '+key,()=>{
 const d=demo();d.loads[0][key]=NaN
 assert.ok(audit(d).issues.some(x=>x[0]==='Unknown'))
})
test('click insertion finds an empty slot beside the demo',()=>{
 const {nextSlot}=require('./engine')
 assert.deepEqual(nextSlot([35,165,295].map(y=>({x:515,y}))),{x:760,y:35})
})
test('rewiring a duplicate resolves only the pin issue',()=>{
 const d=demo()
 d.loads[1].pin=6
 assert.deepEqual(audit(d).issues.map(x=>x[0]),['Critical','Over budget'])
})
const {plan,propose}=require('./engine')
function study(){
 const d=demo()
 d.loads.push(...propose(d,plan('Two BME280 and one SHT31-D')))
 return d
}
test('three sensors share one pair without double counting power',()=>{
 const d=study()
 assert.deepEqual(d.loads.slice(3).map(l=>l.addr),['0x77','0x76','0x44'])
 assert.equal(audit(d).total,4050)
 assert.equal(audit(d).issues.filter(x=>x[0]==='Conflict').length,1)
})
test('detect repeated address',()=>{
 const d=study();d.loads[4].addr='0x77'
 assert.ok(audit(d).issues.some(x=>x[0]==='Address collision'))
})
test('reject excess and unknown profiles',()=>{
 assert.throws(()=>propose(study(),['BME280']))
 assert.throws(()=>propose(demo(),['unknown']))
})
test('detect dedicated pin overlap and crossed lines',()=>{
 const d=study()
 d.loads[3].clock=4
 d.loads[4].pin=d.loads[5].clock
 assert.ok(audit(d).issues.filter(x=>x[0]==='Conflict').length>=3)
})
