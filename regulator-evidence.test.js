const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
function registry(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js',
  'board-layouts.js','board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js',
  'package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary
}
test('pinned regulator limits use actual wired rails and explicit operating conditions',()=>{
 const lib=registry()
 for(const [query,variant,nominal] of [['Adafruit BME280','adafruit_136a07ae8aaf30250653a8807cd44496_1',3.3],
  ['Adafruit VL53L0X','adafruit_f744bdce577b81d3e9eea180f60030cf_7',2.8]]){
  const p=lib.search(query).find(p=>p.variant===variant),e=p.libraryElectricalEvidence,r=e.boardPowerPath.regulatorLimits
  assert.equal(r.nominalOutputV,nominal);assert.ok(e.fields.regulatorThermal.source.startsWith('https://'))
  const ids=[r.inputId,r.outputId,r.groundId],values=[5,nominal,0]
  const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{
   terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:values[i],reference:'bench'}])),
   regulatorOutputCurrentA:.15,regulatorGroundCurrentA:.003,ambientC:70,
   regulatorThermalResistanceCPerW:235,regulatorThermalCondition:'Reference footprint estimate'}}
  const wires=ids.map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,
   n=>n.i===0?p.pads.find(q=>q.id===n.pad):{kind:'unknown'})).findings.filter(f=>f.rule.startsWith('CM-REGULATOR'))
  assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-004'))
  load.stressOperating.ambientC=25;assert.equal(scan().length,0)
  load.stressOperating.regulatorOutputCurrentA=.151;assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-001'))
  load.stressOperating.regulatorOutputCurrentA=.15
  load.stressOperating.terminalVoltages[r.inputId].volts=nominal+.44
  assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-003'))
  load.stressOperating.terminalVoltages[r.inputId].volts=nominal+.45
  assert.ok(!scan().some(f=>f.rule==='CM-REGULATOR-003'))
  load.stressOperating.terminalVoltages[r.inputId].volts=17
  assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-002'))
  load.stressOperating.terminalVoltages[r.inputId].volts=12
  const all=inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,
   n=>n.i===0?p.pads.find(q=>q.id===n.pad):{kind:'unknown'})).findings
  assert.ok(all.some(f=>f.rule==='CM-RAIL-001'&&/3–5 V/.test(f.message)),'Board limits must remain separate from IC limits')
  assert.ok(!all.some(f=>f.rule==='CM-REGULATOR-002'))
  load.stressOperating.terminalVoltages[r.inputId].reference='other'
  assert.ok(!scan().some(f=>f.rule==='CM-REGULATOR-002'||f.rule==='CM-REGULATOR-004'))
 }
})
