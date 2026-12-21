const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./device-electrical-evidence')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
const {summarize}=require('./tools/audit-electrical-coverage.cjs')
function registry(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js',
  'board-layouts.js','board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js',
  'package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary
}
test('exact timer and MOSFET packages match source pinouts, with drift rejected',()=>{
 const lib=registry()
 for(const [name,id,count] of [['NE555DR','physical:1b4755cdaa52afb7e323',8],['NE555P','physical:27d764b6a757a2c36ca2',8],
  ['BSS138LT1G','physical:682b9066ec68d40682ee',3],['LM358P','physical:bd0aa1b8cce05bb495cc',8]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(e.packagePinout.matchedPins,count);assert.equal(summarize(p).packagePinoutMatches,count)
  assert.equal(summarize(p).status,'partial');assert.equal(evidenceFor({...p,variant:'other'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
  if(name==='LM358P'){
   assert.equal(p.pads.find(q=>q.id==='4').label,'V−');assert.equal(p.pads.find(q=>q.id==='4').kind,'power')
   assert.equal(p.pads.find(q=>q.id==='8').label,'V+');assert.equal(p.pads.find(q=>q.id==='3').label,'IN1+')
  }
 }
})
test('signed gate and drain limits use actual wired potentials and preserve unknowns',()=>{
 const p=registry().search('BSS138LT1G').find(p=>p.id==='physical:682b9066ec68d40682ee')
 const load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:{'1':{volts:-21,reference:'bench'},'2':{volts:0,reference:'bench'},'3':{volts:51,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c'].map(id=>({id,label:id}))}}
 const wires=['1','2','3'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.equal(scan().filter(f=>f.rule==='CM-DEVICE-VOLT-002').length,2)
 load.stressOperating.terminalVoltages['1'].volts=-20;load.stressOperating.terminalVoltages['3'].volts=50
 assert.ok(!scan().some(f=>f.rule==='CM-DEVICE-VOLT-002'))
 load.stressOperating.terminalVoltages['2'].reference='other'
 assert.equal(scan().filter(f=>f.rule==='CM-DEVICE-VOLT-001').length,2)
})
