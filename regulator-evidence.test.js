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
  assert.ok(r.outputCapacitors.some(c=>c.name===(nominal===3.3?'C3':'C2')&&Math.abs(c.capacitanceF-10e-6)<1e-12))
  const channels=e.boardPowerPath.signalChannels
  assert.deepEqual(Array.from(channels,c=>c.role).sort(),['SCL','SDA'])
  assert.ok(channels.every(c=>c.sensorPads.length&&c.lowPullups[0].resistanceOhm===10000&&c.highPullups[0].resistanceOhm===10000))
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
  const caps=r.outputCapacitors;r.outputCapacitors=[]
  assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-005'));r.outputCapacitors=[{capacitanceF:null}]
  assert.ok(scan().some(f=>f.rule==='CM-REGULATOR-005'&&f.severity==='Unknown'));r.outputCapacitors=caps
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
  const allFindings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,
   n=>n.i===0?p.pads.find(q=>q.id===n.pad):{kind:'unknown'})).findings
  assert.equal(Boolean(r.externalOutputGuidance),nominal===3.3)
  load.stressOperating.boardExternalOutputCurrentA=.1
  assert.ok(!allFindings().some(f=>f.rule==='CM-BOARD-OUTPUT-001'))
  load.stressOperating.boardExternalOutputCurrentA=.101
  assert.equal(allFindings().some(f=>f.rule==='CM-BOARD-OUTPUT-001'),nominal===3.3)
  if(nominal===3.3){
   const finding=allFindings().find(f=>f.rule==='CM-BOARD-OUTPUT-001')
   assert.match(finding.source,/learn\.adafruit\.com/)
   assert.equal(finding.calculation.maximumA,.1)
   assert.ok(!allFindings().some(f=>f.rule==='CM-REGULATOR-001'),'External load is not the IC total')
  }
  delete load.stressOperating.boardExternalOutputCurrentA
  assert.ok(!allFindings().some(f=>f.rule==='CM-BOARD-OUTPUT-001'))
  wires.push([{i:0,pad:channels[0].externalId},{i:0,pad:channels[1].externalId}],
   [{i:0,pad:channels[0].externalId},{i:0,pad:r.groundId}])
  assert.ok(allFindings().some(f=>f.rule==='CM-BOARD-SIGNAL-002'))
  assert.ok(allFindings().some(f=>f.rule==='CM-BOARD-SIGNAL-003'))
  wires.pop();assert.ok(!allFindings().some(f=>f.rule==='CM-BOARD-SIGNAL-002'))
  assert.ok(allFindings().some(f=>f.rule==='CM-BOARD-SIGNAL-003'))
 }
})
