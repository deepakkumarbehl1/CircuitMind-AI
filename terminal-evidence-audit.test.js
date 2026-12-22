const test=require('node:test'),assert=require('node:assert/strict')
const {assess}=require('./tools/audit-terminal-evidence.cjs')
test('terminal audit keeps repeated grounds separate and distinguishes net from position evidence',()=>{
 const p={name:'Board',variant:'v',w:100,h:50,pads:[
  {id:'a',label:'GND',x:10,y:10,positionEvidence:{status:'board-position-matched',boardPad:'J1:1'}},
  {id:'b',label:'GND',x:20,y:10}, {id:'connector45',label:'connector45 · D11',x:30,y:10}]}
 const board={name:'Board',variant:'v',source:'https://example.com/board',pins:[
  {id:'a',label:'GND',status:'board-position-matched',boardPad:'J1:1'},
  {id:'b',label:'GND',status:'port-net-matched-location-unverified',boardPad:'J2:1'}]}
 const pins=assess(p,board)
 assert.equal(pins[0].positionStatus,'manufacturer-pcb-matched')
 assert.equal(pins[1].functionStatus,'manufacturer-matched')
 assert.equal(pins[1].positionStatus,'unverified')
 assert.equal(pins[2].label,'D11')
 assert.equal(assess(p,{...board,variant:'wrong'})[0].functionStatus,'unverified')
 p.pads[0].positionEvidence.boardPad='wrong'
 assert.equal(assess(p,board)[0].positionStatus,'unverified')
})
test('exact manufacturer PCB identities are presented as complete modules',()=>{
 const {loadRegistry}=require('./tools/audit-electrical-coverage.cjs'),lib=loadRegistry()
 for(const name of ['Adafruit BME280','Adafruit ADS1115 16Bit I2C ADC','Adafruit VL53L0X Time of Flight Distance Sensor']){
  const matches=lib.search(name).filter(p=>p.name===name&&p.boardPinEvidence)
  assert.ok(matches.length>0,name)
  assert.ok(matches.some(p=>p.profileKind==='complete-module'),name)
 }
})
test('pin map exposes per-terminal proof without certifying changed snapshots',()=>{
 const {terminalEvidence}=require('./pin-map')
 const board={id:'physical:b',variant:'v',asset:'/board.svg',w:100,h:50,
  boardPinEvidence:{source:'https://example.com/pcb'},pads:[
   {id:'a',label:'GND',x:10,y:10,positionEvidence:{label:'GND',status:'board-position-matched',boardPad:'J1:1'}},
   {id:'b',label:'GND',x:20,y:10,positionEvidence:{label:'GND',status:'port-net-matched-location-unverified',boardPad:'J1:2'}}]}
 const pins=terminalEvidence(board,board)
 assert.equal(pins[0].position,'Manufacturer PCB pad')
 assert.equal(pins[1].position,'Unverified')
 assert.equal(pins[1].functionSource,'https://example.com/pcb')
 const edited={...board,pads:board.pads.map(p=>({...p,x:p.x+1}))}
 assert.ok(terminalEvidence(edited,board).every(p=>!p.functionSource&&!p.positionSource))
})
