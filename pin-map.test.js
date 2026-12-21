const test=require('node:test'),assert=require('node:assert/strict')
const {layout}=require('./pin-map')
test('expanded pin maps retain every physical coordinate and separate labels',()=>{
 const p={w:100,h:60,pads:Array.from({length:60},(_,i)=>({
  id:String(i),label:i===4?'':'GPIO'+i,x:i%2?100:0,y:(i%30)*2
 }))}
 const plan=layout(p)
 assert.equal(plan.entries.length,p.pads.length)
 for(const e of plan.entries){
  assert.equal(e.x,plan.left+e.pin.x*plan.scale)
  assert.equal(e.y,plan.top+e.pin.y*plan.scale)
  assert.ok(e.labelY>0&&e.labelY<plan.height)
 }
 for(const side of [0,1]){
  const entries=plan.entries.filter(e=>e.side===side)
  for(let i=1;i<entries.length;i++)assert.ok(entries[i].labelY-entries[i-1].labelY>=22)
 }
 assert.match(plan.entries.find(e=>e.pin.id==='4').label,/Name unknown/)
})

test('dense interior display rows route labels vertically without moving terminals',()=>{
 const part={w:100,h:80,pads:Array.from({length:30},(_,i)=>({id:String(i),label:'D'+i,x:4+i*3.1,y:44}))}
 const plan=layout(part)
 assert.equal(plan.entries.length,30)
 assert.ok(plan.entries.every(e=>e.side===2||e.side===3))
 assert.ok(plan.entries.some(e=>e.side===2)&&plan.entries.some(e=>e.side===3))
 for(const e of plan.entries){
  assert.equal(e.x,plan.left+e.pin.x*plan.scale)
  assert.equal(e.y,plan.top+e.pin.y*plan.scale)
  assert.equal(e.labelX,e.x)
 }
})
