const test=require('node:test'),assert=require('node:assert/strict')
const Parts=require('./components'),simulation=require('./simulation')
const proofs=require('./board-pin-evidence'),models=require('./board-passive-models')
const {valueOf,compile,build}=require('./tools/build-board-passives.cjs')
const {readBoard}=require('./tools/eagle-board-pins.cjs')
function boardDefinition(index){
 const proof=proofs.find(p=>p.variant===models[index].variant)
 const g=models[index].geometry
 return {name:proof.name,variant:proof.variant,asset:g.asset,w:g.w,h:g.h,
  boardPinEvidence:{source:proof.source,revision:proof.revision},
  pads:g.pads.map(([id,label,x,y])=>({id,label,kind:label==='GND'?'ground':'signal',x,y}))}
}
function fixture(){
 const index=models.findIndex(m=>m.name==='Adafruit BME280'),board=boardDefinition(index),source={name:'Test supply',simulation:{model:'voltage-source',voltageV:5},
  definition:{asset:'/test.svg',pads:[{id:'p',label:'OUT'},{id:'n',label:'GND',kind:'ground'}]}}
 const pin=net=>models[index].pins.find(p=>p.net===net).id
 return {loads:[{name:board.name,definition:board},source],wires:[
  [{i:1,pad:'p'},{i:0,pad:pin('5.0V')}],
  [{i:1,pad:'n'},{i:0,pad:pin('GND')}],
  [{i:1,pad:'n'},{i:0,pad:pin('SCK/SCL_5V')}]
 ]}
}
test('pinned board sources reproduce partial passive models and reject invalid values',()=>{
 assert.deepEqual(build(),models)
 assert.equal(valueOf('R1','10K').resistanceOhm,10000)
 assert.equal(valueOf('R17','1Meg').resistanceOhm,1000000)
 assert.equal(valueOf('R9','22ohm').resistanceOhm,22)
 assert.equal(valueOf('R1','10m'),null,'ambiguous lowercase suffix is not guessed')
 assert.equal(valueOf('C1','0.1µF').capacitanceF,1e-7)
 assert.equal(valueOf('C1','unknown'),null)
 assert.equal(valueOf('R1','0'),null)
 assert.equal(valueOf('U1','10K'),null)
 assert.throws(()=>compile({sha256:'wrong'},proofs[0]),/hash mismatch/)
})
test('partial board models require exact identity, provenance and pin labels',()=>{
 for(let i=0;i<models.length;i++)assert.ok(simulation.boardPassiveFor(boardDefinition(i)))
 const wrong=boardDefinition(0);wrong.variant='other'
 assert.equal(simulation.boardPassiveFor(wrong),null)
 const changed=boardDefinition(0);changed.pads[0].label='other'
 assert.equal(simulation.boardPassiveFor(changed),null)
 const revision=boardDefinition(0);revision.boardPinEvidence.revision='other'
 assert.equal(simulation.boardPassiveFor(revision),null)
 const moved=boardDefinition(0);moved.pads[0].x+=1
 assert.equal(simulation.boardPassiveFor(moved),null)
 const artwork=boardDefinition(0);artwork.asset='/another-board.svg'
 assert.equal(simulation.boardPassiveFor(artwork),null)
})
test('actual mapped resistor contributes current while active board stays partial',()=>{
 const result=simulation.simulateDC(fixture(),Parts)
 assert.equal(result.ok,true)
 assert.equal(result.netlist.status,'partial')
 assert.equal(result.netlist.unsupportedLoads[0].modeledPassives,2)
 const r=result.netlist.elements.find(e=>e.name.endsWith('R7'))
 assert.ok(r)
 assert.ok(Math.abs(Math.abs(result.branches[r.id].currentA)-0.0005)<1e-12)
 const cap=result.netlist.elements.find(e=>e.name.endsWith('C1'))
 assert.equal(result.branches[cap.id].currentA,0,'DC capacitor is open')
})
test('transient board capacitor uses its documented value and reports current',()=>{
 const result=simulation.simulateTransient(fixture(),Parts,{steps:1,timeStep:0.001})
 assert.equal(result.ok,true)
 const cap=result.netlist.elements.find(e=>e.name.endsWith('C1'))
 assert.ok(Math.abs(Math.abs(result.history[0].branches[cap.id].currentA)-0.05)<1e-12)
 assert.equal(result.netlist.status,'partial')
})
test('unwired board passives and unsupported active circuitry are never invented',()=>{
 const c=fixture();c.wires=c.wires.slice(0,2)
 const net=simulation.buildNetlist(c,Parts)
 assert.equal(net.unsupportedLoads[0].modeledPassives,1)
 assert.ok(!net.elements.some(e=>e.name.endsWith('R7')))
 assert.ok(net.elements.every(e=>e.model!=='behavioral'))
})

test('reverse TFT Feather uses its own documented reset pull-up and supply nets',()=>{
 const index=models.findIndex(m=>m.name==='Adafruit ESP32-S3 Reverse TFT Feather')
 assert.ok(index>=0)
 const model=models[index],board=boardDefinition(index)
 assert.deepEqual(model.elements.find(e=>e.name==='R1').nets,['RESET','3.3V'])
 assert.ok(!model.elements.some(e=>e.name==='R13'),'resistor network is not a two-terminal resistor')
 const pin=net=>model.pins.find(p=>p.net===net).id
 const source={name:'3.3 V test supply',simulation:{model:'voltage-source',voltageV:3.3},
  definition:{asset:'/test.svg',pads:[{id:'p',label:'OUT'},{id:'n',label:'GND',kind:'ground'}]}}
 const circuit={loads:[{name:board.name,definition:board},source],wires:[
  [{i:1,pad:'p'},{i:0,pad:pin('3.3V')}],
  [{i:1,pad:'n'},{i:0,pad:pin('GND')}],
  [{i:1,pad:'n'},{i:0,pad:pin('RESET')}]
 ]}
 const result=simulation.simulateDC(circuit,Parts)
 assert.equal(result.ok,true)
 assert.equal(result.netlist.status,'partial')
 const resistor=result.netlist.elements.find(e=>e.name.endsWith('R1'))
 assert.ok(Math.abs(Math.abs(result.branches[resistor.id].currentA)-0.00033)<1e-12)
})
