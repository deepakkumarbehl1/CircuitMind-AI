const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./device-electrical-evidence')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
const {summarize}=require('./tools/audit-electrical-coverage.cjs')
test('Microchip MCP6002 and MCP6004 check rail-relative analog inputs',()=>{
 const lib=registry()
 for(const [name,id,high,low,count] of [
  ['MCP6002-I/P','physical:90f96ed7fb91440f9dcb','8','4',2],
  ['MCP6004-I/P','physical:197c76992d0e8eb0fe09','4','11',4]]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.amplifierInputs.channels.length,count)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,6)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const ids=[high,low,'3','2'],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [high]:{volts:3.3,reference:'bench'},[low]:{volts:0,reference:'bench'},
   '3':{volts:3.5,reference:'bench'},'2':{volts:3.5,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-002'||f.rule==='CM-AMP-003'))
  load.stressOperating.terminalVoltages['3'].volts=3.7
  assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
  load.stressOperating.terminalVoltages['3'].volts=4.4
  assert.ok(scan().some(f=>f.rule==='CM-AMP-002'))
  load.stressOperating.terminalVoltages['3'].volts=3.5
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-002'||f.rule==='CM-AMP-003'))
 }
})
test('LM317DCYR output tab joins the output net and preserves source evidence',()=>{
 const lib=registry(),p=lib.search('LM317DCYR').find(x=>x.id==='physical:b8a2b42ef4d1b6b07f3a'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.deepEqual(Array.from(p.internal[0]),['2','4'])
 assert.match(p.internalBusEvidence.source,/ti\.com\/lit\/ds\/symlink\/lm317/)
 assert.equal(e.adjustableRegulator.minimumCharacterizedHeadroom,3)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const old={...p,internal:[]},restored=lib.restoreSourceBuses(old)
 assert.deepEqual(Array.from(restored.internal[0]),['2','4'])
 const parts=require('./components'),{buildNetlist}=require('./simulation')
 const external={pads:[{id:'a',kind:'passive'},{id:'b',kind:'passive'}]}
 const circuit={loads:[{definition:p},{definition:external}],wires:[
  [{i:0,pad:'2'},{i:1,pad:'a'}],[{i:0,pad:'4'},{i:1,pad:'b'}]]}
 const net=buildNetlist(circuit,parts)
 assert.equal(net.endpointNets['1:a'],net.endpointNets['1:b'])
 assert.ok(net.endpointNets['1:a'])
})
function registry(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js',
  'board-layouts.js','board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js',
  'package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary
}
test('TI Schmitt NAND and onsemi dual amplifiers retain exact manufacturer evidence',()=>{
 const lib=registry()
 for(const [name,id] of [['CD4093BE','physical:7f611698f36b5e5a2f1e'],
  ['LM358AN','physical:2a5a80e113d5e4b4ba3e'],['LM358N','physical:94801988b058dc6993e9']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(evidenceFor({...p,variant:'other'}),null)
  if(name==='CD4093BE'){
   assert.equal(p.pads.find(q=>q.id==='7').label,'VSS');assert.equal(e.logicInputGuidance.thresholdKind,'schmitt')
   assert.match(e.fields.outputTransistorDissipation.value,/per output transistor/)
   const load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
    '14':{volts:5,reference:'bench'},'7':{volts:0,reference:'bench'},'1':{volts:4,reference:'bench',logicState:'high'}}}}
   const other={definition:{pads:['a','b','c'].map(id=>({id}))}},wires=['14','7','1'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
   const findings=inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
    n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
   assert.ok(findings.some(f=>f.rule==='CM-LOGIC-006'&&f.severity==='Unknown'))
  }else{
   assert.equal(p.pads.find(q=>q.id==='3').label,'1IN+');assert.match(e.fields.thermalResistance.source,/lm358-d/)
   const ids=['8','4','3','2'],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
    '8':{volts:30,reference:'bench'},'4':{volts:0,reference:'bench'},'3':{volts:29,reference:'bench'},'2':{volts:29,reference:'bench'}}}}
   const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
   const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
    n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
   assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
   load.stressOperating.terminalVoltages['3'].volts=15;load.stressOperating.terminalVoltages['2'].volts=15
   assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
  }
 }
})
test('onsemi LM317 order codes retain manufacturer-specific thermal and headroom evidence',()=>{
 const lib=registry()
 for(const [name,id,theta] of [['LM317T','physical:5fa343bb2965478a404f',80],['LM317TG','physical:9bfaf587a80d6dfa8861',65]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.match(e.fields.thermalResistance.value,new RegExp('^'+theta+' °C/W'))
  assert.equal(e.adjustableRegulator.minimumCharacterizedHeadroom,3)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const ids=['3','2','1'],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   '3':{volts:8,reference:'bench'},'2':{volts:5,reference:'bench'},'1':{volts:3.75,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(!scan().some(f=>f.rule==='CM-ADJUSTABLE-001'||f.rule==='CM-ADJUSTABLE-002'))
  load.stressOperating.terminalVoltages['3'].volts=7.9
  assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-001'))
  load.stressOperating.terminalVoltages['1'].volts=3.5
  assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-002'))
 }
})
test('onsemi LM339N preserves its own pinout, dissipation and characterized input conditions',()=>{
 const p=registry().search('LM339N',{limit:100}).find(p=>p.id==='physical:f20d430acade15ebb919'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified');assert.match(e.fields.packageDissipation.value,/570 mW/)
 assert.equal(e.amplifierInputs.oneInputInRange,false);assert.equal(e.amplifierInputs.commonModeSupplyV,30)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const ids=['3','12','5','4'],load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '3':{volts:30,reference:'bench'},'12':{volts:0,reference:'bench'},
  '5':{volts:29,reference:'bench'},'4':{volts:20,reference:'bench'}}}}
 const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
  n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
 assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
 load.stressOperating.terminalVoltages['5'].volts=28
 assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
 load.stressOperating.terminalVoltages['3'].volts=5
 assert.ok(scan().some(f=>f.rule==='CM-AMP-001'&&f.severity==='Unknown'))
 load.stressOperating.totalDissipationW=.57
 assert.ok(!scan().some(f=>f.rule==='CM-PACKAGE-THERMAL-003'))
 load.stressOperating.totalDissipationW=.571
 assert.ok(scan().some(f=>f.rule==='CM-PACKAGE-THERMAL-003'))
})
test('exact timer and MOSFET packages match source pinouts, with drift rejected',()=>{
 const lib=registry()
 for(const [name,id,count] of [['NE555DR','physical:1b4755cdaa52afb7e323',8],['NE555P','physical:27d764b6a757a2c36ca2',8],
  ['BSS138LT1G','physical:682b9066ec68d40682ee',3],['LM358P','physical:bd0aa1b8cce05bb495cc',8]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(e.packagePinout.matchedPins,count);assert.equal(summarize(p).packagePinoutMatches,count)
  assert.equal(summarize(p).status,'verified');assert.equal(evidenceFor({...p,variant:'other'}),null)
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
test('LM358 common mode and absolute limits use actual rails, both channels and common references',()=>{
 const p=registry().search('LM358P').find(p=>p.id==='physical:bd0aa1b8cce05bb495cc')
 const load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:{}}}
 const pins=['8','4','3','2','5','6'],values=[5,0,3,3,2,2]
 pins.forEach((pin,i)=>load.stressOperating.terminalVoltages[pin]={volts:values[i],reference:'bench'})
 const other={definition:{pads:pins.map(id=>({id,label:id}))}}
 const wires=pins.map(pin=>[{i:0,pad:pin},{i:1,pad:pin}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 const set=(pin,volts,reference='bench')=>load.stressOperating.terminalVoltages[pin]={volts,reference}
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-AMP-')),'inclusive 3 V common-mode boundary')
 set('3',4);set('2',4)
 assert.ok(scan().some(f=>f.rule==='CM-AMP-003'&&f.source.includes('lm358')))
 set('5',33);set('6',-30)
 assert.ok(scan().some(f=>f.rule==='CM-AMP-002'),'absolute limit on the other channel')
 set('3',3);set('2',3)
 assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'),'correcting one channel preserves the other channel fault')
 assert.ok(scan().some(f=>f.rule==='CM-AMP-002'))
 set('5',2,'different')
 assert.ok(scan().some(f=>f.rule==='CM-AMP-001'&&f.verification==='unknown'))
 load.electricalEvidence={...load.electricalEvidence,conflicts:['unresolved']}
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-AMP-')),'conflicting evidence cannot authorize a limit')
})
test('TI NAND and ST regulator bind exact packages and enforce sourced electrical limits',()=>{
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-layouts.js',
  'board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 const lib=c.window.CircuitMindPhysicalLibrary
 const nand=lib.search('SN74HC00N').find(p=>p.id==='physical:d5e7f4ce2226a50a4fa5')
 const regulator=lib.search('L7805CV').find(p=>p.id==='physical:571bdb2d54b03a5749f6')
 for(const p of [nand,regulator]){
  assert.equal(summarize(p).packagePinoutMatches,p.pads.length)
  assert.equal(evidenceFor({...p,variant:'unrelated'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
 }
 assert.equal(regulator.libraryElectricalEvidence.fields.outputVoltage.ratingType,'characterized-range')
 assert.equal(summarize(regulator).status,'verified')
 assert.equal(regulator.libraryElectricalEvidence.fields.thermalResistance.value,'50 °C/W θJA; 5 °C/W θJC')
 assert.deepEqual(Array.from(regulator.libraryElectricalEvidence.supportingRequirements,r=>r.value),['330 nF','100 nF'])
 const load={name:nand.name,definition:nand,electricalEvidence:nand.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:{'14':{volts:4.5,reference:'bench'},'7':{volts:0,reference:'bench'},
   '1':{volts:3.15,reference:'bench',logicState:'high'}}}}
 const other={definition:{pads:['a','b','c'].map(id=>({id,label:id}))}}
 const wires=['14','7','1'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-LOGIC-00')))
 load.stressOperating.terminalVoltages['1'].volts=3.1
 assert.ok(scan().some(f=>f.rule==='CM-LOGIC-005'))
 load.stressOperating.terminalVoltages['1'].volts=5
 assert.ok(scan().some(f=>f.rule==='CM-LOGIC-004'))
 load.stressOperating.terminalVoltages['1'].reference='different'
 assert.ok(scan().some(f=>f.rule==='CM-LOGIC-006'&&f.verification==='unknown'))
})
test('TI TLV70018DCKR exact SC70 regulator profile participates in rail checks',()=>{
 const p=registry().search('TLV70018DCKR').find(q=>q.id==='physical:a644512851dd9c3764f7')
 assert.ok(p)
 const e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(summarize(p).packagePinoutMatches,5)
 assert.equal(e.fields.outputVoltage.value.startsWith('1.8 V'),true)
 assert.equal(e.supplyRails[0].maximum,5.5)
 assert.deepEqual(Array.from(e.supportingRequirements,r=>[r.classification,Array.from(r.requiredPads)]),
  [['required',['5','2']],['conditional',['1','2']]])
 assert.equal(e.supportingRequirements[1].source.endsWith('#page=14'),true)
 assert.equal(e.fields.thermalResistance.value.startsWith('307.6 °C/W'),true)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i? q:{...q,x:q.x+1})}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '1':{volts:3.3,reference:'bench'},'2':{volts:0,reference:'bench'},'5':{volts:1.8,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c'].map(id=>({id}))}}
 const wires=['1','2','5'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
 load.stressOperating.terminalVoltages['1'].volts=5.6
 assert.ok(scan().some(f=>f.rule==='CM-RAIL-001'&&f.source.includes('tlv700.pdf')))
 load.stressOperating.terminalVoltages['1'].volts=3.3
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
})
test('Microchip MCP1700-3302E/TO binds reversed TO-92 pin order and operating rail',()=>{
 const p=registry().search('MCP1700-3302E/TO').find(q=>q.id==='physical:4b01d2f4a8d4e8855cbd')
 assert.ok(p)
 const e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(summarize(p).packagePinoutMatches,3)
 assert.deepEqual(Array.from(p.pads,q=>q.id+':'+q.label).sort(),['1:GND','2:VIN','3:VOUT'])
 assert.equal(e.fields.outputVoltage.value.startsWith('3.3 V'),true)
 assert.equal(e.fields.operatingVoltage.normalized.maximum,6)
 assert.match(e.fields.operatingVoltage.condition,/headroom|dropout/i)
 assert.equal(e.supportingRequirements[0].classification,'required')
 assert.equal(e.supportingRequirements[0].value,'≥1 µF')
 assert.equal(evidenceFor({...p,name:'another part'}),null)
 assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i? q:{...q,y:q.y+1})}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '2':{volts:5,reference:'bench'},'1':{volts:0,reference:'bench'},'3':{volts:3.3,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c'].map(id=>({id}))}}
 const wires=['2','1','3'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
 load.stressOperating.terminalVoltages['2'].volts=6.1
 assert.ok(scan().some(f=>f.rule==='CM-RAIL-001'&&f.source.includes('microchip.com')))
 load.stressOperating.terminalVoltages['2'].volts=5
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
})
test('ST LD1117V33 binds standard TO-220 pinout and characterized rail without C-grade substitution',()=>{
 const p=registry().search('LD1117V33').find(q=>q.id==='physical:28138ad7461964b6b98b')
 assert.ok(p)
 const e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(summarize(p).packagePinoutMatches,3)
 assert.deepEqual(Array.from(p.pads,q=>q.id+':'+q.label).sort(),['1:GND','2:VOUT','3:VIN'])
 assert.match(e.fields.outputVoltage.value,/3\.235–3\.365 V/)
 assert.equal(e.supplyRails[0].minimum,4.75)
 assert.equal(e.supplyRails[0].maximum,10)
 assert.equal(e.supportingRequirements[0].value,'≥10 µF')
 assert.match(e.fields.tabConnection.value,/VOUT/)
 assert.equal(evidenceFor({...p,name:'LD1117V33C'}),null)
 assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i? q:{...q,x:q.x+1})}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '3':{volts:5,reference:'bench'},'1':{volts:0,reference:'bench'},'2':{volts:3.3,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c'].map(id=>({id}))}}
 const wires=['3','1','2'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
 load.stressOperating.terminalVoltages['3'].volts=4.5
 assert.ok(scan().some(f=>f.rule==='CM-RAIL-001'&&f.source.includes('st.com')))
 load.stressOperating.terminalVoltages['3'].volts=5
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'))
})
test('additional TI logic and amplifier packages retain exact pin functions and channel limits',()=>{
 const lib=registry()
 for(const [name,id,count] of [['SN74HC04N','1cecf9e6aa1a5f7998f5',14],['SN74HC08N','02734db0489704292b37',14],
  ['LM358DR','eac06cbdea6286bafb5a',8],['LM324AN','2175694b7550da13504c',14],['LM324ADR','83b05c89de74fa622035',14]]){
  const p=lib.search(name).find(p=>p.id==='physical:'+id)
  assert.ok(p,name);assert.equal(summarize(p).packagePinoutMatches,count,name)
  assert.equal(summarize(p).status,'verified');assert.equal(evidenceFor({...p,variant:'different'}),null)
  if(name==='SN74HC04N')assert.deepEqual(Array.from(p.libraryElectricalEvidence.logicInputGuidance.pinIds),['1','3','5','9','11','13'])
  if(name.startsWith('LM324')){
   assert.equal(p.pads.find(q=>q.id==='11').label,'VCC−')
   assert.equal(p.libraryElectricalEvidence.amplifierInputs.channels.length,4)
   assert.equal(p.pads.find(q=>q.id==='12').label,'4IN+')
  }
 }
 const p=lib.search('LM324AN').find(p=>p.id==='physical:2175694b7550da13504c')
 const load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:Object.fromEntries([['4',5],['11',0],['12',4],['13',4]].map(([id,volts])=>[id,{volts,reference:'bench'}]))}}
 const other={definition:{pads:['a','b','c','d'].map(id=>({id,label:id}))}}
 const wires=['4','11','12','13'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c','d'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const findings=inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(findings.some(f=>f.rule==='CM-AMP-003'&&f.source.includes('lm324')))
})
test('TI example land patterns are compared without certifying alternate footprints',()=>{
 const {verify,measure}=require('./tools/verify-package-land-patterns.cjs')
 const {compareLandPattern}=require('./device-electrical-evidence')
 const results=verify()
 assert.equal(results.length,2)
 assert.equal(results[0].comparison.deltasMm.rowSpacing,-.5)
 assert.equal(results[1].comparison.deltasMm.padAlongRow,-.05)
 assert.equal(compareLandPattern({reference:{}}),null)
 assert.throws(()=>measure('<svg/>',8))
 const lib=registry()
 for(const name of ['LM358DR','NE555DR','LM324ADR']){
  const p=lib.search(name).find(p=>p.libraryElectricalEvidence?.landPatternComparison)
  assert.ok(p,name)
  assert.equal(p.libraryElectricalEvidence.landPatternComparison.matchesExample,false)
  assert.match(p.libraryElectricalEvidence.fields.landPatternComparison.source,/^https:\/\/www\.ti\.com\//)
  assert.equal(summarize(p).status,'verified')
  assert.equal(evidenceFor({...p,asset:'/assets/parts/other.svg'}),null)
 }
})
test('Trinamic exact package tables bind independent motor and logic supply checks',()=>{
 const lib=registry()
 const variants=[['TMC2208-LA-T','43709ce3cc5aedaa30e2',29],['TMC2208-LA-T','59bbe971a7f1aa5c3084',29],
  ['TMC2130-LA-T','50f47ca62de42eec2b86',37],['TMC2130-TA-T','aa42ce021db37ca55f34',49],
  ['TMC5160-TA','0e8a93f6de1efd325064',49]]
 for(const [name,id,count] of variants){
  const p=lib.search(name).find(p=>p.id==='physical:'+id)
  assert.ok(p?.libraryElectricalEvidence,name)
  assert.equal(summarize(p).packagePinoutMatches,count)
  assert.equal(summarize(p).status,'verified')
  assert.equal(evidenceFor({...p,variant:'unrelated'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
  assert.equal(p.libraryElectricalEvidence.supplyRails.length,name.startsWith('TMC2208')?2:3)
 }
 const p=lib.search('TMC2208-LA-T').find(p=>p.id==='physical:43709ce3cc5aedaa30e2')
 const load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence,
  stressOperating:{terminalVoltages:{'22':{volts:24,reference:'bench'},'3':{volts:0,reference:'bench'},
   '15':{volts:5.5,reference:'bench'}}}}
 const other={definition:{pads:['a','b','c','d'].map(id=>({id,label:id}))}}
 const wires=['22','3','15','16'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c','d'][i]}])
 const resolve=n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad)
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings
 assert.ok(scan().some(f=>f.rule==='CM-RAIL-001'&&f.verification!=='unknown'))
 load.stressOperating.terminalVoltages['15'].volts=3.3
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-001'&&f.verification!=='unknown'))
 load.stressOperating.terminalVoltages['16']={volts:3.8,reference:'bench'}
 assert.ok(!scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.severity==='Critical'))
 load.stressOperating.terminalVoltages['16'].volts=3.81
 assert.ok(scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.severity==='Critical'))
 load.stressOperating.terminalVoltages['16'].reference='other'
 assert.ok(scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.verification==='unknown'))
})

test('manufacturer reviews verify exact device profiles and reject incomplete or changed evidence',()=>{
 const lib=registry(),{manufacturerReviews,reviewGeometry,applyManufacturerReview}=require('./device-electrical-evidence')
 const signature=require('./pin-agreement-signature')
 for(const [name,id,thermal] of [['SN74HC00N','physical:d5e7f4ce2226a50a4fa5','57.5'],['SN74HC04N','physical:1cecf9e6aa1a5f7998f5','60.7'],['NE555P','physical:27d764b6a757a2c36ca2','98.5'],['SN74HC08N','physical:02734db0489704292b37','66'],['LM358P','physical:bd0aa1b8cce05bb495cc','80.9'],['LM324AN','physical:2175694b7550da13504c','83.5']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence,r=manufacturerReviews[id]
  assert.equal(e.status,'verified');assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10)
  assert.ok(Object.values(e.verification.checks).every(c=>c.result==='verified'&&c.source===r.source&&c.section))
  assert.ok(e.fields.thermalResistance.value.startsWith(thermal))
  assert.equal(e.supportingRequirements[0].value,'100 nF')
  assert.ok(reviewGeometry(p,r.geometry))
  const copy=()=>({...e,status:'partial',verification:undefined})
  assert.equal(applyManufacturerReview(p,copy(),{...r,checks:{...r.checks,thermal:null}},signature).status,'partial')
  assert.equal(applyManufacturerReview(p,copy(),{...r,source:'https://www.ti.com.evil.example/'},signature).status,'partial')
  assert.equal(applyManufacturerReview(p,copy(),{...r,geometry:{...r.geometry,pitchMm:2}},signature).status,'partial')
  assert.equal(applyManufacturerReview(p,{...copy(),conflicts:['disputed']},r,signature).status,'partial')
  assert.equal(evidenceFor({...p,asset:'/changed.svg'}),null)
  assert.equal(summarize({...p,libraryElectricalEvidence:{...e,conflicts:['disputed']}}).status,'partial')
 }
})

test('surface-mount reviews require physical lead overlap and retain alternate land-pattern limitations',()=>{
 const lib=registry(),{manufacturerReviews,reviewLandOverlap}=require('./device-electrical-evidence')
 for(const [name,id] of [['NE555DR','physical:1b4755cdaa52afb7e323'],['LM358DR','physical:eac06cbdea6286bafb5a'],['LM324ADR','physical:83b05c89de74fa622035']]){
  const p=lib.search(name).find(p=>p.id===id),r=manufacturerReviews[id],e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  const overlap=reviewLandOverlap(p,r.geometry)
  assert.ok(overlap.minimumAcrossMm>0&&overlap.minimumAlongMm>0)
  assert.equal(overlap.landPatternMatchesExample,false)
  assert.deepEqual({...e.verification.leadOverlap},overlap)
  assert.equal(reviewLandOverlap(p,{...r.geometry,leadEnvelope:{...r.geometry.leadEnvelope,length:[.01,.02]}}),null)
  assert.equal(reviewLandOverlap(p,{...r.geometry,leadEnvelope:{...r.geometry.leadEnvelope,width:null}}),null)
  assert.equal(summarize({...p,libraryElectricalEvidence:{...e,verification:{...e.verification,leadOverlap:null}}}).status,'partial')
 }
 const p=lib.search('BSS138LT1G').find(p=>p.id==='physical:682b9066ec68d40682ee')
 const r=manufacturerReviews[p.id],overlap=reviewLandOverlap(p,r.geometry)
 assert.equal(overlap.minimumAcrossMm,.03)
 assert.equal(overlap.landPatternMatchesExample,null)
 assert.equal(p.libraryElectricalEvidence.fields.thermalResistance.value,'556 °C/W θJA')
 assert.equal(p.libraryElectricalEvidence.supportingRequirements.length,0)
 assert.equal(reviewLandOverlap({...p,asset:'/assets/parts/other.svg'},r.geometry),null)
 assert.equal(reviewLandOverlap(p,{...r.geometry,leadEnvelope:{...r.geometry.leadEnvelope,length:[.01,.02]}}),null)
})

test('AVR evidence links use the accessible manufacturer datasheet and temperature page',()=>{
 const lib=registry()
 const p=lib.search('ATMEGA328P-PU').find(p=>p.id==='physical:d4830455fe537033ec91')
 const e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.match(e.fields.ambientRange.source,/^https:\/\/ww1\.microchip\.com\/downloads\/aemDocuments\/.+\.pdf#page=2$/)
 assert.match(e.fields.supplyAbsolute.source,/#page=308$/)
 assert.equal(e.packagePinout.matchedPins,28)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{cpuClockHz:16000000,
  terminalVoltages:{'7':{volts:5,reference:'bench'},'8':{volts:0,reference:'bench'}}}}
 const other={definition:{pads:['7','8'].map(id=>({id}))}},wires=['7','8'].map(pad=>[{i:0,pad},{i:1,pad}])
 wires.push([{i:0,pad:'22'},{i:1,pad:'8'}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
  n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings.filter(f=>f.rule.startsWith('CM-CLOCK'))
 assert.equal(scan().length,0)
 load.stressOperating.terminalVoltages['7'].volts=3.3
 assert.equal(scan()[0].severity,'Review')
 load.stressOperating.cpuClockHz=21000000
 assert.equal(scan()[0].severity,'Critical')
 load.stressOperating.cpuClockHz=10000000
 assert.equal(scan().length,0)
 wires.pop();assert.equal(scan()[0].severity,'Unknown')
})

test('Schmitt and OR gate reviews preserve distinct input behavior and exact identity',()=>{
 const lib=registry(),{manufacturerReviews}=require('./device-electrical-evidence')
 for(const [name,id,theta] of [['SN74HC14N','physical:a5068288ba61756baa38','60.7'],['SN74HC32N','physical:2b7023b7079b30fc7378','67']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.ok(e.fields.thermalResistance.value.startsWith(theta))
  assert.equal(e.packagePinout.matchedPins,14);assert.ok(manufacturerReviews[id])
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
  if(name==='SN74HC14N'){
   assert.ok(e.fields.schmittThresholds);assert.equal(e.logicInputGuidance.thresholdKind,'schmitt')
   const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
    '14':{volts:4.5,reference:'bench'},'7':{volts:0,reference:'bench'},'1':{volts:3.13,reference:'bench',logicState:'high'}}}}
   const other={definition:{pads:['a','b','c'].map(id=>({id,label:id}))}}
   const wires=['14','7','1'].map((pad,i)=>[{i:0,pad},{i:1,pad:['a','b','c'][i]}])
   const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
    n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
   assert.ok(!scan().some(f=>f.rule==='CM-LOGIC-005'))
   load.stressOperating.terminalVoltages['1'].volts=3.12
   assert.ok(scan().some(f=>f.rule==='CM-LOGIC-005'&&/Schmitt/.test(f.message)))
   load.stressOperating.terminalVoltages['1']={volts:.9,reference:'bench',logicState:'low'}
   assert.ok(!scan().some(f=>f.rule==='CM-LOGIC-005'))
   load.stressOperating.terminalVoltages['1'].volts=1
   assert.ok(scan().some(f=>f.rule==='CM-LOGIC-005'))
  }else assert.ok(e.logicInputGuidance.pinIds.includes('1'))
 }
})

test('L293D exact package checks ordered supplies and physically connected motor current',()=>{
 const p=registry().search('L293DNE').find(p=>p.id==='physical:80a8d1584da038b0e9e9'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified');assert.equal(e.packagePinout.matchedPins,16)
 assert.equal(e.supportingRequirements.length,2);assert.equal(evidenceFor({...p,variant:'L293NE'}),null)
 const driver={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '16':{volts:5,reference:'bench'},'8':{volts:4.8,reference:'bench'},'4':{volts:0,reference:'bench'}}}}
 const motor={name:'Motor',definition:{pads:[{id:'a'},{id:'b'}]},stressRatings:{kind:'motor'},
  stressOperating:{runningCurrentA:.6,startupCurrentA:1.3,stallCurrentA:.8}}
 const wires=[['3','a'],['6','b']].map(([a,b])=>[{i:0,pad:a},{i:1,pad:b}])
 for(const pin of ['16','8','4'])wires.push([{i:0,pad:pin},{i:2,pad:pin}])
 const other={definition:{pads:['16','8','4'].map(id=>({id}))}}
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[driver,motor,other]},wires,
  n=>[driver,motor,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
 assert.ok(scan().some(f=>f.rule==='CM-RAIL-ORDER-001'))
 assert.ok(scan().some(f=>f.rule==='CM-DRIVER-CURRENT-001'&&f.severity==='Critical'))
 assert.ok(scan().some(f=>f.rule==='CM-DRIVER-CURRENT-001'&&f.severity==='Review'))
 driver.stressOperating.terminalVoltages['8'].volts=6
 motor.stressOperating.startupCurrentA=.6
 assert.ok(!scan().some(f=>f.rule==='CM-RAIL-ORDER-001'||f.rule==='CM-DRIVER-CURRENT-001'&&f.severity==='Critical'))
 assert.ok(scan().some(f=>f.rule==='CM-DRIVER-CURRENT-001'&&f.severity==='Review'))
 wires.splice(1,1)
 assert.ok(!scan().some(f=>f.rule==='CM-DRIVER-CURRENT-001'),'Disconnected motor is not assigned to a bridge')
})

test('TI comparators retain exact pin functions, common-mode limits and open-collector guidance',()=>{
 const lib=registry()
 for(const [name,id,supply,ground,positive,negative] of [
  ['LM393DR','physical:514ff8c457020aaed4bf','8','4','3','2'],
  ['LM339AN','physical:b7e6826ab292ea9b7f99','3','12','5','4']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.outputType.value,'Open collector')
  assert.equal(e.supplyRails[0].maximum,30)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [supply]:{volts:5,reference:'bench'},[ground]:{volts:0,reference:'bench'},
   [positive]:{volts:3,reference:'bench'},[negative]:{volts:3,reference:'bench'}}}}
  const other={definition:{pads:[supply,ground,positive,negative].map(id=>({id}))}}
  const wires=[supply,ground,positive,negative].map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  const inputFault=f=>f.rule==='CM-AMP-003'
  assert.ok(!scan().some(inputFault))
  load.stressOperating.terminalVoltages[positive].volts=5
  assert.ok(!scan().some(inputFault),'one input remains in range')
  load.stressOperating.terminalVoltages[positive].volts=4
  load.stressOperating.terminalVoltages[negative].volts=-.1
  assert.ok(scan().some(inputFault),'an in-range average cannot hide two out-of-range inputs')
  load.stressOperating.terminalVoltages[positive].volts=3.1
  load.stressOperating.terminalVoltages[negative].volts=3.1
  assert.ok(scan().some(inputFault))
  wires.splice(2,1)
  assert.ok(!scan().some(inputFault),'Disconnected input is not assigned a voltage')
 }
})

test('ST LM317T checks floating regulator differentials without assuming ground',()=>{
 const p=registry().search('LM317T').find(p=>p.id==='physical:654e9334071f1139d6e7'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.adjustableRegulator.adjustId,'1')
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '1':{volts:3.75,reference:'bench'},'2':{volts:5,reference:'bench'},'3':{volts:8,reference:'bench'}}}}
 const other={definition:{pads:['1','2','3'].map(id=>({id}))}}
 const wires=['1','2','3'].map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
  n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-ADJUSTABLE-')))
 load.stressOperating.terminalVoltages['3'].volts=6
 load.stressOperating.terminalVoltages['1'].volts=4
 assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-001'))
 assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-002'))
 load.stressOperating.terminalVoltages['3'].volts=8
 assert.ok(!scan().some(f=>f.rule==='CM-ADJUSTABLE-001'))
 assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-002'))
 load.stressOperating.terminalVoltages['1'].reference='other'
 assert.ok(scan().some(f=>f.rule==='CM-ADJUSTABLE-003'))
})

test('TI TL431AIDBZR reviews the DBZ package and checks declared shunt operation',()=>{
 const p=registry().search('TL431AIDBZR').find(p=>p.id==='physical:ffdb58865877848c2df2'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.match(e.fields.thermalResistance.value,/206 °C\/W/)
 assert.equal(e.verification.checks.pinout.result,'verified')
 assert.equal(e.fields.pinFunctions.value['2'],'Reference')
 assert.equal(evidenceFor({...p,variant:'TL432'}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{shuntRegulating:true,shuntCathodeCurrentA:.001,
  terminalVoltages:{'1':{volts:5,reference:'bench'},'3':{volts:0,reference:'bench'}}}}
 const other={definition:{pads:['1','3'].map(id=>({id}))}}
 const wires=['1','3'].map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
  n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-SHUNT-')))
 load.stressOperating.shuntCathodeCurrentA=.0005
 assert.ok(scan().some(f=>f.rule==='CM-SHUNT-002'))
 load.stressOperating.shuntCathodeCurrentA=.11
 load.stressOperating.terminalVoltages['1'].volts=36.5
 assert.ok(scan().some(f=>f.rule==='CM-SHUNT-001'))
 assert.ok(scan().some(f=>f.rule==='CM-SHUNT-003'))
 wires.pop()
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-SHUNT-')))
})

test('TI sequential logic uses exact control pins and supply-dependent thresholds',()=>{
 const lib=registry()
 for(const [name,id,supply,ground,input,output] of [
  ['SN74HC595N','physical:a3b2579fbc283c7b1e7b','16','8','13','15'],
  ['SN74HC74N','physical:d66c094079c88a168185','14','7','3','5'],
  ['SN74HC164N','physical:4c453e7ae84b54eec554','14','7','8','3'],
  ['SN74HC165N','physical:aa3a964b5b1df94e8cab','16','8','15','9']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.ok(e.logicInputGuidance.pinIds.includes(input))
  assert.ok(!e.logicInputGuidance.pinIds.includes(output))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [supply]:{volts:4.5,reference:'bench'},[ground]:{volts:0,reference:'bench'},
   [input]:{volts:3.15,reference:'bench',logicState:'high'}}}}
  const ids=[supply,ground,input],other={definition:{pads:ids.map(id=>({id}))}}
  const wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(!scan().some(f=>f.rule==='CM-LOGIC-005'))
  load.stressOperating.terminalVoltages[input].volts=3.14
  assert.ok(scan().some(f=>f.rule==='CM-LOGIC-005'))
  load.stressOperating.terminalVoltages[supply].volts=3.3
  assert.ok(!scan().some(f=>f.rule==='CM-LOGIC-005'),'No interpolation between test points')
 }
})

test('CD4011BE corrects the imported ground label and checks supply-relative input limits',()=>{
 const p=registry().search('CD4011BE').find(p=>p.id==='physical:694ca40e4e81542fa25e')
 assert.ok(p)
 const e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.match(e.fields.packageDissipation.value,/500 mW.*200 mW/)
 assert.equal(e.fields.thermalResistance,undefined,'The datasheet gives dissipation, not theta JA')
 assert.equal(e.verification.checks.thermal.result,'verified')
 const thermalScan=()=>inspectElectricalSafety({loads:[{name:p.name,electricalEvidence:e,
  stressOperating:{ambientC,totalDissipationW:dissipatedPowerW}}]}).findings
 let ambientC=100,dissipatedPowerW=.5
 assert.ok(!thermalScan().some(f=>f.rule.startsWith('CM-PACKAGE-THERMAL')))
 ambientC=125;dissipatedPowerW=.201
 assert.ok(thermalScan().some(f=>f.rule==='CM-PACKAGE-THERMAL-002'))
 dissipatedPowerW=.2
 assert.ok(!thermalScan().some(f=>f.rule==='CM-PACKAGE-THERMAL-002'))
 ambientC=126
 assert.ok(thermalScan().some(f=>f.rule==='CM-PACKAGE-THERMAL-001'))
 assert.equal(p.pads.find(q=>q.id==='7').label,'VSS')
 assert.equal(p.pads.find(q=>q.id==='7').kind,'ground')
 assert.equal(p.pads.find(q=>q.id==='3').kind,'output')
 assert.equal(e.fields.operatingVoltage.normalized.maximum,18)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const ids=['14','7','1'],load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '14':{volts:5,reference:'bench'},'7':{volts:0,reference:'bench'},'1':{volts:5.5,reference:'bench'}}}}
 const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
  n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
 assert.ok(!scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.severity==='Critical'))
 load.stressOperating.terminalVoltages['1'].volts=5.6
 assert.ok(scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.severity==='Critical'))
 load.stressOperating.terminalVoltages['1'].volts=3
 assert.ok(!scan().some(f=>f.rule==='CM-INPUT-REL-001'&&f.severity==='Critical'))
})

test('TI LM2903 and LM339 variants retain package identity, temperature and channel limits',()=>{
 const lib=registry()
 for(const [name,id,supply,ground,positive,negative,channels] of [
  ['LM2903DR','physical:63798185ceab36c3ea23','8','4','5','6',2],
  ['LM339ADR','physical:83f444f5cd3c6dd55de1','3','12','11','10',4],
  ['LM339N','physical:cf7ebbf98155029788dc','3','12','11','10',4]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.amplifierInputs.channels.length,channels)
  assert.equal(e.fields.ambientRange.value,name==='LM2903DR'?'−40 to 125 °C':'0–70 °C')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const ids=[supply,ground,positive,negative],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [supply]:{volts:5,reference:'bench'},[ground]:{volts:0,reference:'bench'},
   [positive]:{volts:2,reference:'bench'},[negative]:{volts:2,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
  load.stressOperating.terminalVoltages[positive].volts=3.1
  load.stressOperating.terminalVoltages[negative].volts=3.1
  assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
  wires.pop()
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
 }
})

test('TI FET amplifiers preserve variants and assess actual rail-relative input limits',()=>{
 const lib=registry()
 for(const [name,id,high,low,channels] of [
  ['TL072IP','physical:2a1b3331b794b8c60f79','8','4',2],
  ['TL072CP','physical:01f39e5f520c33e10518','8','4',2],
  ['TL082IP','physical:61eb3c901f2398bb04e1','8','4',2],
  ['TL074CN','physical:1304cf6990b906a10d71','4','11',4],
  ['TL084CN','physical:23debbd95dd905287946','4','11',4]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.amplifierInputs.channels.length,channels)
  assert.equal(e.fields.ambientRange.value,name.includes('I')?'−40 to 85 °C':'0–70 °C')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const ids=[high,low,'3','2'],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [high]:{volts:5,reference:'bench'},[low]:{volts:0,reference:'bench'},
   '3':{volts:2,reference:'bench'},'2':{volts:2,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(scan().some(f=>f.rule==='CM-AMP-001'&&f.severity==='Unknown'))
  load.stressOperating.terminalVoltages['3'].volts=5.6
  assert.ok(scan().some(f=>f.rule==='CM-AMP-002'&&f.severity==='Critical'))
  load.stressOperating.terminalVoltages[high].volts=30
  load.stressOperating.terminalVoltages['3'].volts=27
  load.stressOperating.terminalVoltages['2'].volts=27
  assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
  load.stressOperating.terminalVoltages['3'].volts=15
  load.stressOperating.terminalVoltages['2'].volts=15
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-002'||f.rule==='CM-AMP-003'))
 }
})

test('onsemi LM393N and LM324N retain exact DIP evidence and thermal limits',()=>{
 const lib=registry()
 for(const [name,id,supply,ground,maximum,channels] of [
  ['LM393N','physical:8bb13c395ee3105f51e7','8','4',36,2],
  ['LM324N','physical:591eabb9d64858da14a8','4','11',32,4]]){
  const p=lib.search(name,{limit:100}).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.operatingVoltage.normalized.maximum,maximum)
  assert.equal(e.amplifierInputs.channels.length,channels)
  assert.equal(e.amplifierInputs.positiveSupplyId,supply)
  assert.equal(e.amplifierInputs.negativeSupplyId,ground)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [supply]:{volts:30,reference:'bench'},[ground]:{volts:0,reference:'bench'},
   '3':{volts:29,reference:'bench'},'2':{volts:29,reference:'bench'}}}}
  const other={definition:{pads:['1','2','3','4','5','6','7','8','11'].map(id=>({id}))}}
  const wires=[supply,ground,'3','2'].map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
  load.stressOperating.terminalVoltages['3'].volts=15
  load.stressOperating.terminalVoltages['2'].volts=15
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
  if(name==='LM393N'){
   assert.equal(e.packageDissipationLimits.derateWPerC,.0057)
   assert.match(e.fields.packageDissipation.value,/570 mW/)
   const thermal=(ambientC,totalDissipationW)=>inspectElectricalSafety({loads:[{name,electricalEvidence:e,
    stressOperating:{ambientC,totalDissipationW}}]}).findings
   assert.ok(!thermal(50,.4275).some(f=>f.rule==='CM-PACKAGE-THERMAL-002'))
   assert.ok(thermal(50,.43).some(f=>f.rule==='CM-PACKAGE-THERMAL-002'))
   assert.ok(thermal(71,.1).some(f=>f.rule==='CM-PACKAGE-THERMAL-001'))
  }else assert.match(e.fields.thermalResistance.value,/95 °C\/W/)
 }
})

test('ST analog variants use their own pinouts, ratings and evidence',()=>{
 const lib=registry()
 for(const [name,id,high,low,expected,maximum] of [
  ['LM324DT','physical:15a8f8e9bce7edc50cea','4','11','verified',30],
  ['LM358DT','physical:d95e653910d29e5c3de7','8','4','verified',30],
  ['LM393DT','physical:d1d4bbaea73e35fcb367','8','4','verified',36],
  ['LM339DT','physical:c1e8f96384b1cc5425ae','3','12','partial',32]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,expected)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,maximum)
  assert.ok(e.source.startsWith('https://www.st.com/'))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const {positiveId:pos,negativeId:neg}=e.amplifierInputs.channels[0]
  const ids=[high,low,pos,neg],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   [high]:{volts:30,reference:'bench'},[low]:{volts:0,reference:'bench'},
   [pos]:{volts:29,reference:'bench'},[neg]:{volts:29,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(scan().some(f=>f.rule==='CM-AMP-003'))
  if(name==='LM339DT')assert.ok(scan().some(f=>f.rule==='CM-EVIDENCE-001'&&f.severity==='Unknown'))
  load.stressOperating.terminalVoltages[pos].volts=15
  load.stressOperating.terminalVoltages[neg].volts=15
  assert.ok(!scan().some(f=>f.rule==='CM-AMP-003'))
 }
})
