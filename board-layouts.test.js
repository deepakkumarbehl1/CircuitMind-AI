const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {render}=require('./tools/render-eagle-layout.cjs')
const {readBoard}=require('./tools/eagle-board-pins.cjs')
const layouts=require('./board-layouts'),evidence=require('./board-pin-evidence')
const dir=path.join(__dirname,'competition/verification/visual-usability/board-sources')
test('source PCB artwork and every displayed terminal reproduce pinned board geometry',()=>{
 assert.equal(layouts.length,13)
 for(const layout of layouts){
  const board=evidence.find(b=>b.variant===layout.variant)
  const config=fs.readdirSync(dir).filter(f=>f.endsWith('-map.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f)))).find(c=>c.variant===layout.variant)
  const {svg,bounds}=render(fs.readFileSync(path.join(dir,config.boardFile)),config)
  assert.equal(fs.readFileSync(path.join(__dirname,layout.asset),'utf8'),svg)
  assert.doesNotMatch(svg,/<(?:script|foreignObject|image)\b|\bon\w+=/i)
  const physical=readBoard(fs.readFileSync(path.join(dir,config.boardFile)))
  const positioned=board.pins
  assert.equal(layout.pins.length,positioned.length)
  assert.deepEqual(layout.assembledUnverifiedPinIds||[],board.pins.filter(p=>p.status!=='board-position-matched').map(p=>p.id))
  for(const pin of layout.pins){
   const original=board.pins.find(p=>p.id===pin.id)
   const [element,pad]=original.boardPad.split(':'),actual=physical.elements.find(e=>e.name===element).pads.find(p=>p.id===pad)
   assert.equal(actual.net,original.net);assert.equal(pin.positionBasis,'pcb-pad')
   assert.ok(Math.abs(actual.x-original.boardMm.x)<.001&&Math.abs(actual.y-original.boardMm.y)<.001)
   assert.equal(pin.label,original.label)
   assert.ok(Math.abs(pin.x-(original.boardMm.x-bounds.left)/bounds.width)<1e-8)
   assert.ok(Math.abs(pin.y-(bounds.top-original.boardMm.y)/bounds.height)<1e-8)
  }
 }
 assert.throws(()=>render('<!DOCTYPE x [<!ENTITY x SYSTEM "file:///etc/passwd">]><x/>',{}),/Unsafe/)
})
test('production server serves the board registry and its artwork',async()=>{
 const net=require('node:net'),reserve=net.createServer()
 await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port
 await new Promise(ok=>reserve.close(ok))
 const previous=process.env.CIRCUITMIND_HOST
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('./server')('')
 try{
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
  for(const url of ['/board-layouts.js',...layouts.map(b=>'/'+b.asset)]){
   const response=await fetch('http://127.0.0.1:'+port+url)
   assert.equal(response.status,200,url)
   assert.ok((await response.text()).length>100)
  }
 }finally{
  await new Promise(ok=>server.close(ok))
  if(previous===undefined)delete process.env.CIRCUITMIND_HOST
  else process.env.CIRCUITMIND_HOST=previous
 }
})
