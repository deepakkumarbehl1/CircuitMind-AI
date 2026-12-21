const test=require('node:test'),assert=require('node:assert/strict')
const Parts=require('./components'),simulation=require('./simulation')
const proofs=require('./board-pin-evidence'),models=require('./board-passive-models')
const {valueOf,compile,build}=require('./tools/build-board-passives.cjs')
const {readBoard}=require('./tools/eagle-board-pins.cjs')
function boardDefinition(index){
 const proof=proofs.find(p=>p.variant===models[index].variant)
 return {name:proof.name,variant:proof.variant,asset:'/test-board.svg',
  boardPinEvidence:{source:proof.source,revision:proof.revision},
  pads:proof.pins.map((p,i)=>({id:p.id,label:p.label,kind:p.label==='GND'?'ground':'signal',x:i,y:0}))}
}
function fixture(){
 const board=boardDefinition(0),source={name:'Test supply',simulation:{model:'voltage-source',voltageV:5},
  definition:{asset:'/test.svg',pads:[{id:'p',label:'OUT'},{id:'n',label:'GND',kind:'ground'}]}}
 const pin=net=>models[0].pins.find(p=>p.net===net).id
 return {loads:[{name:board.name,definition:board},source],wires:[
  [{i:1,pad:'p'},{i:0,pad:pin('5.0V')}],
  [{i:1,pad:'n'},{i:0,pad:pin('GND')}],
  [{i:1,pad:'n'},{i:0,pad:pin('SCK/SCL_5V')}]
 ]}
}
test('pinned board sources reproduce partial passive models and reject invalid values',()=>{
 assert.deepEqual(build(),models)
 assert.equal(valueOf('R1','10K').resistanceOhm,10000)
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
