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
