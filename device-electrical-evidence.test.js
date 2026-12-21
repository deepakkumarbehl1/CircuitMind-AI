const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./device-electrical-evidence')
const {summarize,verificationWorkItem}=require('./tools/audit-electrical-coverage.cjs')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
function registry(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-layouts.js',
  'board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary.search('ATmega328P').filter(p=>p.libraryElectricalEvidence?.packagePinout)
}
const devices=registry()
test('exact TQFP and DIP variants match every manufacturer pin and reject identity or geometry drift',()=>{
 assert.equal(devices.length,4)
 for(const p of devices){
  const e=p.libraryElectricalEvidence,dip=p.name.endsWith('-PU'),count=dip?28:32
  assert.equal(e.packagePinout.matchedPins,count)
  assert.equal(e.fields.pinFunctions.value[dip?'20':'18'],'AVCC');assert.match(e.fields.pinFunctions.value['27'],/SDA/)
  assert.equal(summarize(p).packagePinoutMatches,count);assert.equal(summarize(p).status,'partial')
  assert.ok(verificationWorkItem(p).blockers.includes('package-land-pattern-review'))
  assert.equal(evidenceFor({...p,variant:'different'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i? q:{...q,x:q.x+1})}),null)
 }
})
test('physical supply and ADC checks distinguish AVCC from VCC and retain unrelated missing pins',()=>{
 const p=devices.find(p=>p.id==='physical:8506ddf8c265148b3267'),load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:{'4':{volts:3.3,reference:'bench'},'18':{volts:4,reference:'bench'},
   '3':{volts:0,reference:'bench'},'19':{volts:3.9,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c','d'].map(id=>({id,label:id}))}}
 const wires=['4','18','3','19'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c','d'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(findings().some(f=>f.rule==='CM-PIN-SUPPLY-001'))
 assert.ok(findings().some(f=>f.rule==='CM-RAIL-DIFF-001'))
 assert.ok(findings().some(f=>f.rule==='CM-ADC-004'),'3.9 V exceeds VCC + 0.5 even though below AVCC + 0.5')
 load.stressOperating.terminalVoltages['18'].volts=3.3
 assert.ok(!findings().some(f=>f.rule==='CM-RAIL-DIFF-001'))
 assert.ok(findings().some(f=>f.rule==='CM-PIN-SUPPLY-001'))
})
