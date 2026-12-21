const test=require('node:test'),assert=require('node:assert/strict')
const {layouts}=require('./board-art-layouts'),{measure}=require('./tools/verify-board-illustration-centers.cjs')
const parts=require('./components')
const {layout:pinMap}=require('./pin-map')
test('every illustrated terminal lands on its measured manufacturer image mark',async()=>{
 for(const [key,layout] of Object.entries(layouts)){
  const centers=await measure(layout)
  assert.deepEqual(layout.sourceCenters,centers,key)
  for(const id of layout.ids){
   const part=parts.get(id),[left,top,width,height]=layout.crop
   const plan=pinMap(part)
   for(const entry of plan.entries)assert.equal(entry.labelY,entry.y,'Label must align with its own terminal')
   for(const side of [0,1]){
    const entries=plan.entries.filter(e=>e.side===side).sort((a,b)=>a.y-b.y)
    for(let i=1;i<entries.length;i++)assert.ok(entries[i].labelY-entries[i-1].labelY>=21.99)
   }
   for(const pin of part.pads){
    const [,header,number]=pin.id.match(/^J([13])\.(\d+)$/)
    const center=centers[header==='1'?0:1][Number(number)-1]
    assert.deepEqual(pin.illustrationPosition.sourcePixel,center)
    assert.ok(Math.abs(left+pin.x/layout.width*width-center[0])<.01,id+' '+pin.id)
    assert.ok(Math.abs(top+pin.y/layout.height*height-center[1])<.01,id+' '+pin.id)
   }
  }
 }
})
