const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./device-electrical-evidence')
const {summarize,verificationWorkItem}=require('./tools/audit-electrical-coverage.cjs')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
let cachedRegistry
function registry(){
 if(cachedRegistry)return cachedRegistry
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-layouts.js',
  'board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 cachedRegistry=c.window.CircuitMindPhysicalLibrary
 return cachedRegistry
}
const lib=registry(),devices=lib.search('ATmega328P').filter(p=>p.libraryElectricalEvidence?.packagePinout&&!/-ND$/.test(p.name))

test('reviewed axial Schottky variants bind polarity and distinct reverse limits to circuit stress',()=>{
 const {applyElectricalEvidence}=require('./electrical-bridge')
 for(const [name,reverse] of [['1N5817',20],['1N5819',40]]){
  const p=lib.search(name).find(p=>p.name===name),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(p.profileKind,'discrete-component')
  assert.equal(p.pads.find(q=>q.id==='K').label,'Cathode')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const load={id:'diode',name,definition:p,electricalEvidence:e,stressOperating:{forwardCurrentA:1,reference:'bench'}}
  applyElectricalEvidence(load)
  assert.deepEqual(Array.from(load.stressRatings.pins),['A','K'])
  assert.equal(load.stressRatings.reverseVoltageMax.value,reverse)
  const nets=[{actualVoltage:0,reference:'bench',terminals:[{component:'diode',pin:'A'}]},
   {actualVoltage:reverse,reference:'bench',terminals:[{component:'diode',pin:'K'}]}]
  const scan=()=>inspectElectricalSafety({loads:[load],nets}).findings
  assert.ok(!scan().some(f=>f.rule.startsWith('CM-DIODE-')))
  nets[1].actualVoltage=reverse+1;load.stressOperating.forwardCurrentA=1.1
  assert.ok(scan().some(f=>f.rule==='CM-DIODE-001'))
  assert.ok(scan().some(f=>f.rule==='CM-DIODE-002'))
  load.stressOperating.forwardCurrentA=undefined
  assert.ok(scan().some(f=>f.rule==='CM-DIODE-001'&&f.severity==='Unknown'))
 }
})

test('fast diode package batch binds exact manufacturer variants and enforces voltage/current limits',()=>{
 const {applyElectricalEvidence}=require('./electrical-bridge')
 const cases=[['1N4148TA','physical:9d7aae22de718cadb902',100,.15],['1N4148W-7-F','physical:332f14c41ad0337186b0',100,.15],['1N4148WS','physical:8e9ea57014c68a381266',100,.15],['1N4148WS-7-F','physical:f9ac42514f3b34eec819',100,.15],['1N4148X-TP','physical:974a69d4f7b6bdf0cf66',100,.15],['1N5819HW-7-F','physical:4d967ee70294e73a689e',40,1]]
 for(const [name,id,reverse,current] of cases){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified',name)
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(e.fields.reverseVoltageMax.value,reverse)
  assert.equal(e.fields.forwardCurrentMaxA.value,current)
  assert.equal(e.documentedLabels.K,'Cathode');assert.equal(e.documentedLabels.A,'Anode')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  const load={id:name,name,definition:p,electricalEvidence:e,stressOperating:{forwardCurrentA:current,reference:'bench'}}
  applyElectricalEvidence(load)
  const nets=[{actualVoltage:0,reference:'bench',terminals:[{component:name,pin:'A'}]},{actualVoltage:reverse,reference:'bench',terminals:[{component:name,pin:'K'}]}]
  assert.equal(inspectElectricalSafety({loads:[load],nets}).findings.filter(f=>f.rule.startsWith('CM-DIODE-')).length,0)
  nets[1].actualVoltage=reverse+1;load.stressOperating.forwardCurrentA=current+0.01
  const findings=inspectElectricalSafety({loads:[load],nets}).findings
  assert.ok(findings.some(f=>f.rule==='CM-DIODE-001'),name+' reverse')
  assert.ok(findings.some(f=>f.rule==='CM-DIODE-002'),name+' current')
 }
})

test('1N4001 and 1N4004 rectifier batch preserves exact reverse limits',()=>{
 const cases=[['1N4001-TP','physical:270c160f4869751e9920',50],['1N4004-T','physical:b2eaf939d50be944b61a',400]]
 for(const [name,id,reverse] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.reverseVoltageMax.value,reverse);assert.equal(e.documentedLabels.K,'Cathode');assert.equal(e.documentedLabels.A,'Anode');assert.equal(evidenceFor({...p,variant:'other'}),null)}
})

test('2N7000TA and BSS138-7-F MOSFET batch binds exact package and drive limits',()=>{
 const cases=[['2N7000TA','physical:52d76be5f5fcdfda0637',60],['BSS138-7-F','physical:157c4e4986e8e07a03f2',50]]
 for(const [name,id,vds] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.drainSourceVoltage.value,vds+' V maximum VDS');assert.equal(e.fields.pinFunctions.value['1'],name==='2N7000TA'?'Source':'Gate');assert.equal(evidenceFor({...p,variant:'other'}),null)}
})

test('2N7002 manufacturer batch binds four exact SOT-23 variants and rejects drift',()=>{
 const cases=[['2N7002','physical:0e6938181c2f1dc60301',115],['2N7002-7-F','physical:a64fa2d44daf737a9f02',170],['2N7002LT1G','physical:4f0311f31cc3d03d075a',115],['2N7002P,215','physical:773ea9311906bfc9c778',360]]
 for(const [name,id,current] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.drainSourceVoltage.value,'60 V maximum VDS');assert.match(e.fields.continuousDrainCurrent.value,new RegExp(String(current)));assert.equal(e.fields.pinFunctions.value['1'],'Gate');assert.equal(e.fields.pinFunctions.value['2'],'Source');assert.equal(e.fields.pinFunctions.value['3'],'Drain');assert.equal(evidenceFor({...p,variant:'other'}),null);assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?{...q,x:q.x+1}:q)}),null)}
})

test('onsemi BSS138 and BS170 MOSFET batch binds exact package limits',()=>{
 const cases=[['BSS138','physical:c10a533eee70cc059e52',50,'Gate','Source','Drain'],['BS170','physical:e481923a54d5682a7a0b',60,'Drain','Gate','Source']]
 for(const [name,id,vds,p1,p2,p3] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.drainSourceVoltage.value,vds+' V maximum VDS');assert.equal(e.fields.pinFunctions.value['1'],p1);assert.equal(e.fields.pinFunctions.value['2'],p2);assert.equal(e.fields.pinFunctions.value['3'],p3);assert.equal(evidenceFor({...p,variant:'other'}),null)}
})

test('BSS138LT1G and Vishay 2N7002K manufacturer batch binds exact SOT-23 limits',()=>{
 const cases=[['BSS138LT1G','physical:682b9066ec68d40682ee',50],['2N7002K-T1-E3','physical:560067dafcfae66af56f',60]]
 for(const [name,id,vds] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.drainSourceVoltage.value,vds+' V maximum VDS');assert.equal(e.fields.pinFunctions.value['1'],'Gate');assert.equal(evidenceFor({...p,variant:'other'}),null)}
})

test('BSS123 and FDV digital FET batch binds exact source-backed limits',()=>{
 const cases=[['BSS123','physical:dc02b9ab569b003bbd47',100],['FDV301N','physical:1ba27466fbb4fcf7f5d2',25],['FDV303N','physical:d03141569336c50ad841',25]]
 for(const [name,id,vds] of cases){const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence;assert.equal(summarize(p).status,'verified');assert.equal(e.fields.drainSourceVoltage.value,vds+' V maximum VDS');assert.equal(e.fields.pinFunctions.value['1'],'Gate');assert.equal(evidenceFor({...p,variant:'other'}),null)}
})

test('Diodes Incorporated 1N4007-T exact rectifier review affects CircuitGuard and rejects package drift',()=>{
 const {applyElectricalEvidence}=require('./electrical-bridge')
 const p=lib.search('1N4007-T').find(p=>p.id==='physical:0c8910cd50c5bfc866ea'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.lifecycle.value,'Not recommended for new designs')
 assert.equal(e.fields.forwardCurrentMaxA.value,1)
 assert.equal(e.fields.reverseVoltageMax.value,1000)
 assert.equal(p.pads.find(q=>q.id==='K').label,'Cathode')
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
 const load={id:'rectifier',name:p.name,definition:p,electricalEvidence:e,
  stressOperating:{forwardCurrentA:.5,reference:'bench'}}
 applyElectricalEvidence(load)
 const nets=[{actualVoltage:0,reference:'bench',terminals:[{component:'rectifier',pin:'A'}]},
  {actualVoltage:1000,reference:'bench',terminals:[{component:'rectifier',pin:'K'}]}]
 const scan=()=>inspectElectricalSafety({loads:[load],nets}).findings
 assert.ok(!scan().some(f=>f.rule==='CM-DIODE-001'||f.rule==='CM-DIODE-002'))
 nets[1].actualVoltage=1001;load.stressOperating.forwardCurrentA=1.1
 assert.ok(scan().some(f=>f.rule==='CM-DIODE-001'))
 assert.ok(scan().some(f=>f.rule==='CM-DIODE-002'))
 nets[1].actualVoltage=1000;load.stressOperating.forwardCurrentA=.5
 assert.ok(!scan().some(f=>f.rule==='CM-DIODE-001'||f.rule==='CM-DIODE-002'))
})

test('TI LM741CN/NOPB binds exact PDIP pin functions and rail-relative input limits',()=>{
 const {applyElectricalEvidence}=require('./electrical-bridge')
 const p=lib.search('LM741CN/NOPB').find(p=>p.id==='physical:ee988f1a0f8c5de33912'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.pinFunctions.value['2'],'INVERTING')
 assert.equal(e.fields.pinFunctions.value['3'],'NONINVERTING')
 assert.equal(e.fields.powerDissipation.value,'500 mW maximum')
 assert.match(e.fields.thermalResistance.value,/100 °C\/W θJA/)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
  '7':{volts:15,reference:'bench'},'4':{volts:0,reference:'bench'},'3':{volts:2,reference:'bench'},'2':{volts:2,reference:'bench'}}}}
 applyElectricalEvidence(load)
 load.minimumVoltage=e.supplyRails[0].minimum
 load.maximumVoltage=e.supplyRails[0].maximum
 load.absoluteMaximum=18
 assert.equal(load.minimumVoltage,10)
 assert.equal(load.maximumVoltage,18)
 assert.equal(load.electricalProfile.source,e.source)
 load.actualVoltage=19
 const findings=inspectElectricalSafety({loads:[load]}).findings
 assert.ok(findings.some(f=>f.rule==='CM-VOLT-002'))
})

test('TI TLV62569 exact SOT23-5 profile retains converter limits and required external support',()=>{
 const p=lib.search('TLV62569').find(p=>p.id==='physical:63a22ee2222f8936f874'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.pinFunctions.value['3'],'SW')
 assert.equal(e.fields.operatingVoltage.normalized.maximum,5.5)
 assert.equal(e.fields.outputCurrent.value,'0–2 A recommended')
 assert.match(e.fields.supportingCircuitry.value,/inductor/i)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const load={name:p.name,electricalEvidence:e,minimumVoltage:2.5,maximumVoltage:5.5,absoluteMaximum:6,actualVoltage:6.1}
 assert.ok(inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-002'))
})

test('TI ULN2003AN binds Darlington channel pinout and clamp-support limits',()=>{
 const p=lib.search('ULN2003AN').find(p=>p.id==='physical:063927d0af6b31884d97'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.pinFunctions.value['1'],'IN1')
 assert.equal(e.fields.pinFunctions.value['16'],'OUT1')
 assert.match(e.fields.supportingCircuitry.value,/COM .*clamp/i)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
 const load={name:p.name,definition:p,electricalEvidence:e,minimumVoltage:4.75,maximumVoltage:5.25,absoluteMaximum:7,actualVoltage:7.1}
 assert.ok(inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-002'))
})

test('discrete transistor profiles retain asymmetric TO-18 and linear TO-92 geometry',()=>{
 for(const [name,id,maxCurrent,maxVoltage] of [['2N2222A','physical:bc4907d0decd17da7427','600 mA',30],['BC547BTA','physical:e2064fadb63bf7d1fd8d','100 mA',45]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10)
  assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.collectorCurrent.value,maxCurrent)
  assert.equal(e.terminalVoltageLimits[0].maximum,maxVoltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('onsemi 2N3904 and BC337 batches retain exact TO-92 mappings and source-backed limits',()=>{
 for(const [name,id,current,voltage] of [
  ['2N3904BU','physical:d8680c274b94814bbd69','200 mA',40],
  ['2N3904TA','physical:5099401afb40a82f0b91','200 mA',40],
  ['2N3904TF','physical:85384ec553ab5ad6a872','200 mA',40],
  ['BC33725TA','physical:501e863c2210172bbec4','800 mA',45],
  ['BC33740TA','physical:aa05acad1d1ffb52f1c3','800 mA',45]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10)
  assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.collectorCurrent.value,current)
  assert.equal(e.terminalVoltageLimits[0].maximum,voltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('additional onsemi BJT batch uses lazy registry refresh and exact TO-92 evidence',()=>{
 for(const [name,id,current,voltage] of [['2N3904TFR','physical:29da1ef1a604c8dba1b0','200 mA',40],['BC546BTA','physical:fc497550bcdf75ce7233','100 mA',65],['BC548BTA','physical:9ab2b7e33fede09bcccd','100 mA',30],['BC548CTA','physical:37bfa1dbd3bd638a930e','100 mA',30]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10);assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.collectorCurrent.value,current);assert.equal(e.terminalVoltageLimits[0].maximum,voltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('high-voltage onsemi BJT batch preserves exact TO-92 limits',()=>{
 for(const [name,id,current,voltage] of [['2N4401BU','physical:43884b83708f557667dd','600 mA',40],['2N4401TFR','physical:12069d1a7a0734dabcd5','600 mA',40],['2N5551TA','physical:daf0a5f2b58f4a406bee','600 mA',160],['MPSA42','physical:90e3370461886b190316','500 mA',300]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10);assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.collectorCurrent.value,current);assert.equal(e.terminalVoltageLimits[0].maximum,voltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('additional NPN package batch preserves exact TO-92 limits',()=>{
 for(const [name,id,current,voltage] of [['2N5088BU','physical:e822b6e0036eda95534c','100 mA',30],['MPSA06','physical:c2d20d911ce87ffc56f2','500 mA',80],['PN2222ABU','physical:bf855969a69d30780f80','600 mA',40],['PN2222ATF','physical:5ea9a0aa46de66dc20d6','600 mA',40]]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10);assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.collectorCurrent.value,current);assert.equal(e.terminalVoltageLimits[0].maximum,voltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('PNP package batch preserves polarity-aware emitter/collector limits',()=>{
 for(const [name,id,current,voltage,base,positive,negative] of [['2N3906TA','physical:21095d6b51caa67db377','200 mA',40,'2','1','3'],['2N3906TFR','physical:3b8ccc7b3b598ad822b7','200 mA',40,'2','1','3'],['2N4403BU','physical:761d67898f365455e481','600 mA',40,'2','1','3'],['2N4403TFR','physical:86d7e63c8004ee926100','600 mA',40,'2','1','3'],['2N2907A','physical:a40aa6ffcb06ae4161b7','600 mA',60,'2','1','3'],['2N3906','physical:6433d9456572d67cd135','200 mA',40,'2','1','3'],['2N4403-AP','physical:f5c1b422dc23f0f88623','600 mA',40,'2','1','3'],['BC32725TA','physical:f9cee6b2dea9519b2867','800 mA',45,'2','3','1'],['BC557BTA','physical:2197054f5d2501058bea','100 mA',45,'2','3','1'],['MMBT3906','physical:d0763e26dd01cbf4094f','200 mA',40,'1','3','2']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified');assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10);assert.equal(e.fields.pinFunctions.value[base],'Base')
  assert.equal(e.fields.collectorCurrent.value,current);assert.equal(e.terminalVoltageLimits[0].positiveId,positive)
  assert.equal(e.terminalVoltageLimits[0].negativeId,negative);assert.equal(e.terminalVoltageLimits[0].maximum,voltage)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('MOSFET profiles retain exact gate-drain-source limits and reject unproven gate drive',()=>{
 for(const [name,id,vds,current] of [['2N7000','physical:a08059010e77b0f15089',60,'200 mA'],['FQP30N06L','physical:d431c9425a6d64b0c30f',60,'32 A']]){
  const p=lib.search(name).find(p=>p.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(Object.keys(e.verification.checks).length,10)
  assert.equal(e.fields.pinFunctions.value['1'],name==='2N7000'?'Source':'Gate')
  assert.equal(e.fields.drainSourceVoltage.value,vds+' V maximum VDS')
  assert.equal(e.fields.continuousDrainCurrent.value,current)
  assert.match(e.fields.gateDrive.value,/documented VGS/i)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('LM7805CT binds exact TO-220 regulator pins, headroom and thermal limits',()=>{
 const p=lib.search('LM7805CT').find(p=>p.id==='physical:f91358d15b6516588345'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.pinFunctions.value['1'],'Input')
 assert.equal(e.fields.outputVoltage.value,'5 V nominal')
 assert.equal(e.supplyRails[0].minimum,7)
 assert.equal(e.supplyRails[0].maximum,20)
 assert.match(e.fields.supportingCircuitry.value,/bypass/i)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
})

test('NCP1117ST33T3G binds duplicated output tab geometry and fixed 3.3 V limits',()=>{
 const p=lib.search('NCP1117ST33T3G').find(p=>p.id==='physical:f55ed2f2a7818e2d1419'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(Object.keys(e.verification.checks).length,10)
 assert.equal(e.fields.pinFunctions.value['4'],'Output')
 assert.equal(e.fields.outputVoltage.value,'3.3 V nominal')
 assert.equal(e.supplyRails[0].minimum,4.5)
 assert.match(e.fields.supportingCircuitry.value,/tab isolation/i)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
})

test('instrumentation amplifiers retain exact pinout, distinct rails and source scope',()=>{
 for(const [name,min,max,gain] of [['AD620ANZ',4.6,36,'49.4 kΩ'],['AD623ANZ',2.7,12,'100 kΩ']]){
  const p=lib.search(name).find(p=>p.name===name),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.equal(e.fields.pinFunctions.value['2'],'−IN')
  assert.equal(e.fields.pinFunctions.value['3'],'+IN')
  assert.deepEqual([e.supplyRails[0].minimum,e.supplyRails[0].maximum],[min,max])
  assert.match(e.fields.gainSetting.value,new RegExp(gain))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.map((q,i)=>i?q:{...q,x:q.x+1})}),null)
  const ids=['7','4'],load={name,definition:p,electricalEvidence:e,stressOperating:{terminalVoltages:{
   '7':{volts:max,reference:'bench'},'4':{volts:0,reference:'bench'}}}}
  const other={definition:{pads:ids.map(id=>({id}))}},wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,
   n=>[load,other][n.i].definition.pads.find(q=>q.id===n.pad))).findings
  assert.ok(!scan().some(f=>['CM-RAIL-001','CM-DEVICE-VOLT-002'].includes(f.rule)))
  load.stressOperating.terminalVoltages['7'].volts=max+1
  assert.ok(scan().some(f=>f.rule==='CM-RAIL-001'))
  assert.ok(scan().some(f=>f.rule==='CM-DEVICE-VOLT-002'))
 }
})
test('exact TQFP and DIP variants match every manufacturer pin and reject identity or geometry drift',()=>{
 assert.equal(devices.length,6)
 for(const p of devices){
  const e=p.libraryElectricalEvidence,dip=p.name.endsWith('-PU'),count=dip?28:32
  assert.equal(e.packagePinout.matchedPins,count)
  assert.equal(e.fields.pinFunctions.value[dip?'20':'18'],'AVCC');assert.match(e.fields.pinFunctions.value['27'],/SDA/)
  assert.equal(summarize(p).packagePinoutMatches,count);assert.equal(summarize(p).status,'verified')
  assert.ok(!verificationWorkItem(p).blockers.includes('package-land-pattern-review'))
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

test('Trinamic exposed-pad packages use the reusable perimeter review',()=>{
 const names=['TMC2130-LA-T','TMC2130-TA-T','TMC2208-LA-T','TMC5160-TA']
 const records=names.flatMap(name=>lib.search(name).filter(p=>p.name===name&&p.libraryElectricalEvidence?.packagePinout))
 assert.equal(records.length,5)
 for(const p of records){
  const e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.verification.scope,'manufacturer-device-profile')
  assert.ok(e.verification.geometry?.perimeterValidation||e.verification.geometry?.sidePins)
  assert.equal(e.packagePinout.matchedPins,p.pads.length)
  assert.equal(evidenceFor({...p,variant:'different'}),null)
 }
})

test('grouped BJT batch binds exact MCC and Nexperia source-backed limits',()=>{
 const cases=[
  ['2N4401-AP','physical:49cffff7e95e94813c2d',40,'500 mA'],
  ['BC847C,215','physical:22b83dd91761b1f27351',45,'100 mA']
 ]
 for(const [name,id,vce,current] of cases){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['1'],'Emitter')
  assert.match(e.fields.operatingVoltage.value,new RegExp(vce+' V'))
  assert.match(e.fields.collectorCurrent.value,new RegExp(current.replace(' ','\\s*')))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('grouped Nexperia SOT-23 BJT variants preserve their exact base/emitter mapping',()=>{
 for(const [name,id,vce] of [['BC847B,215','physical:125ceecfff7275133548',45],['BC846B,215','physical:cc7681bb5f6eac1bc6d7',65]]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['1'],'Base')
  assert.equal(e.fields.pinFunctions.value['2'],'Emitter')
  assert.match(e.fields.operatingVoltage.value,new RegExp(vce+' V'))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('grouped MCC formed-lead BJT variants preserve NPN and PNP polarity',()=>{
 for(const [name,id] of [['2N3904-AP','physical:675b029373401d65cb03'],['2N3906-AP','physical:8c4e32137430947dedbd']]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['2'],'Base')
  assert.equal(e.fields.pinFunctions.value['3'],'Collector')
  assert.equal(e.fields.pinFunctions.value['1'],'Emitter')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('grouped SOT-23 BC817 variants preserve exact Base/Emitter/Collector roles',()=>{
 for(const [name,id] of [['BC817-40,215','physical:35bfd96e528f6071f364'],['BC817-25-TP','physical:cd1b18253507cc68b1cb'],['BC817-25LT1G','physical:af315b093d4d2ae42bcd']]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['1'],'Base')
  assert.equal(e.fields.pinFunctions.value['2'],'Emitter')
  assert.equal(e.fields.pinFunctions.value['3'],'Collector')
  assert.equal(e.terminalVoltageLimits[0].maximum,45)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('BC807 PNP package binds source-backed polarity and rail direction',()=>{
 const p=lib.search('BC807-40,215').find(x=>x.id==='physical:b8bab70e7a1b59615644'),e=p.libraryElectricalEvidence
 assert.equal(summarize(p).status,'verified')
 assert.equal(e.fields.pinFunctions.value['1'],'Base')
 assert.equal(e.fields.pinFunctions.value['2'],'Collector')
 assert.equal(e.fields.pinFunctions.value['3'],'Emitter')
 assert.equal(e.terminalVoltageLimits[0].positiveId,'3')
 assert.equal(e.terminalVoltageLimits[0].negativeId,'2')
 assert.equal(e.terminalVoltageLimits[0].maximum,45)
 assert.equal(evidenceFor({...p,variant:'other'}),null)
})

test('grouped MMBT2222A SOT-23 variants bind exact manufacturer limits',()=>{
 for(const [name,id] of [['MMBT2222A','physical:2d7789eddf626fa36b9f'],['MMBT2222A-7-F','physical:9157c0ea40bf6cfba1ca'],['MMBT2222A-TP','physical:f64d1198a62cc073fd9f']]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['1'],'Base')
  assert.equal(e.fields.pinFunctions.value['2'],'Emitter')
  assert.equal(e.fields.pinFunctions.value['3'],'Collector')
  assert.equal(e.terminalVoltageLimits[0].maximum,40)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('grouped MMBT3904 SOT-23 variants bind exact manufacturer limits',()=>{
 for(const [name,id] of [['MMBT3904','physical:1b5f128ca8cddf89ea7c'],['MMBT3904-7-F','physical:901561b308a1f48a7003'],['MMBT3904-TP','physical:f2928d50279bd93fc0fe'],['MMBT3904,215','physical:78256b0d7351a91117f6']]){
  const p=lib.search(name).find(x=>x.id===id),e=p.libraryElectricalEvidence
  assert.equal(summarize(p).status,'verified')
  assert.equal(e.fields.pinFunctions.value['1'],'Base')
  assert.equal(e.fields.pinFunctions.value['2'],'Emitter')
  assert.equal(e.fields.pinFunctions.value['3'],'Collector')
  assert.equal(e.terminalVoltageLimits[0].maximum,40)
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('grouped exact IC batch binds manufacturer pinouts, rails and package geometry',()=>{
 for(const [name,id,pin,voltage] of [
  ['74HC595D,118','physical:13d98bc237d4487b2cc1','QB','2–6'],
  ['TB6612FNG,C,8,EL','physical:65ca8e738e8f62cc9cfa','AO1','2.7–5.5'],
  ['L293D','physical:60f2797fa8f22aae0864','EN1','4.5–36'],
  ['LM7812CT','physical:c7dde2af7207b4949035','IN','14–35']
 ]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.fields.pinFunctions.value['1'],pin)
  assert.match(e.fields.operatingVoltage.value,new RegExp(voltage.replace('–','[-–]')+' V'))
  assert.equal(e.verification.checks.pinout.result,'verified')
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('ST analog SOIC batch accepts repaired runtime labels and rejects unresolved LM339 conflict',()=>{
 for(const [name,id,pin] of [['LM324DT','physical:15a8f8e9bce7edc50cea','1OUT'],['LM358DT','physical:d95e653910d29e5c3de7','1OUT'],['LM393DT','physical:d1d4bbaea73e35fcb367','1OUT']]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.fields.pinFunctions.value['1'],pin)
  assert.equal(e.verification.checks.pinout.result,'verified')
 }
 const conflict=lib.search('LM339DT').find(x=>x.id==='physical:c1e8f96384b1cc5425ae')
 assert.equal(evidenceFor(conflict)?.status,'partial')
 assert.ok(evidenceFor(conflict)?.conflicts?.length)
})

test('ON Semiconductor DIP analog batch binds exact comparator and op-amp variants',()=>{
 for(const [name,id,pin] of [['LM393N','physical:8bb13c395ee3105f51e7','1OUT'],['LM324N','physical:591eabb9d64858da14a8','1OUT']]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.fields.pinFunctions.value['1'],pin)
  assert.equal(e.verification.checks.pinout.result,'verified')
 }
})

test('grouped legacy op-amp variants accept source/runtime label signatures',()=>{
 for(const [name,id] of [
  ['LM358AN','physical:2a5a80e113d5e4b4ba3e'],['LM358N','physical:94801988b058dc6993e9'],
  ['TL072IP','physical:2a1b3331b794b8c60f79'],['TL072CP','physical:01f39e5f520c33e10518'],
  ['TL082IP','physical:61eb3c901f2398bb04e1'],['TL074CN','physical:1304cf6990b906a10d71'],
  ['TL084CN','physical:23debbd95dd905287946']
 ]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.verification.checks.pinout.result,'verified')
 }
})

test('TI LM324 and LM358 order-code batch binds repaired runtime labels',()=>{
 for(const [name,id] of [['LM324N','physical:6bc2079098053836bd90'],['LM324AN','physical:2175694b7550da13504c'],['LM324ADR','physical:83b05c89de74fa622035'],['LM358P','physical:bd0aa1b8cce05bb495cc'],['LM358DR','physical:eac06cbdea6286bafb5a']]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.verification.checks.pinout.result,'verified')
 }
})

test('Microchip MCP6002 and MCP6004 batches bind exact amplifier packages',()=>{
 for(const [name,id] of [['MCP6002-I/P','physical:90f96ed7fb91440f9dcb'],['MCP6004-I/P','physical:197c76992d0e8eb0fe09']]){
  const p=lib.search(name).find(x=>x.id===id),e=evidenceFor(p)
  assert.equal(e?.status,'verified',name)
  assert.equal(e.verification.checks.pinout.result,'verified')
 }
})

test('Microchip MCP600 Digi-Key aliases retain exact amplifier packages',()=>{
 for(const [name,id,pin] of [['MCP6002-I/P-ND','physical:eee63060353eed50ce6f','VDD'],['MCP6004-I/P-ND','physical:6d16244b56e70c9ba805','VDD']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,p.pads.length);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='8'&&p.pads.length===8||q.number==='4'&&p.pads.length===14).id],pin);assert.match(e.source,/DS20001733L\.pdf/);assert.match(e.conditions[0],/supplier ordering alias/)}
})

test('Microchip MCP6001 SOT-23-5 and Digi-Key alias bind exact single-amplifier pinout',()=>{
 for(const [name,id] of [['MCP6001T-I/OT','physical:b74074c1a7a3c257b77c'],['MCP6001T-I/OTCT-ND','physical:8c490636e8176dc4f481']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,5);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='5').id],'VDD');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='2').id],'VSS');assert.match(e.source,/DS20001733L\.pdf/);if(name.endsWith('-ND'))assert.match(e.conditions[0],/supplier ordering alias/)}
})

test('Microchip MCP3008 binds the exact ADC package and SPI interface',()=>{
 const p=registry().search('MCP3008-I/P').find(p=>p.id==='physical:4e4378813ed654563017')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(e.packagePinout.matchedPins,16)
 assert.equal(e.fields.analogInputRange.normalized,undefined)
 assert.equal(e.interfacesData.bus,'SPI')
 assert.deepEqual(e.interfacesData.pins,{chipSelect:'10',mosi:'11',miso:'12',clock:'13'})
 assert.equal(e.terminalVoltageLimits[1].positiveId,'15')
 assert.equal(e.terminalVoltageLimits[1].negativeId,'14')
})

test('Microchip MCP3008 Digi-Key alias retains exact ADC package evidence',()=>{
 const p=registry().search('MCP3008-I/P-ND').find(p=>p.id==='physical:d147988509476712b1de');assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified');assert.equal(e.identity,'MCP3008-I/P-ND');assert.equal(e.packagePinout.matchedPins,16)
 assert.deepEqual(e.interfacesData.pins,{chipSelect:'10',mosi:'11',miso:'12',clock:'13'})
 assert.equal(e.supplyRails[0].minimum,2.7);assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,/21295d\.pdf/)
 assert.match(e.conditions[0],/supplier ordering alias/);assert.equal(e.variant,p.variant)
})

test('Microchip ATMEGA328-PU binds the exact non-P DIP-28 order code',()=>{
 const p=registry().search('ATMEGA328-PU').find(p=>p.id==='physical:c9d286f532d20b820760')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'ATMEGA328-PU')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(e.packagePinout.matchedPins,28)
 assert.equal(e.fields.pinFunctions.value['1'],'PC6 · RESET')
 assert.equal(e.fields.pinFunctions.value['23'],'PC0 · ADC0')
 assert.ok(e.fields.interfaces.value.includes('SPI'))
})
test('Microchip ATMEGA328PB-AU binds the exact PB TQFP-32 pinout',()=>{
 const p=registry().search('ATMEGA328PB-AU').find(p=>p.id==='physical:4f17387e6427cf2fe4f5')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'ATMEGA328PB-AU')
 assert.equal(e.packagePinout.matchedPins,32)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id].startsWith('PE0'),true)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='19').id].startsWith('PE2'),true)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='23').id].startsWith('PC0'),true)
 assert.match(e.source,/40001906A\.pdf/)
})

test('Microchip ATmega328 Digi-Key aliases retain exact order-code profiles',()=>{
 for(const [name,id,pins] of [['ATMEGA328P-AU-ND','physical:8467c74be5301fc08169',32],['ATMEGA328P-AURCT-ND','physical:077bec71546c635c15d5',32],['ATMEGA328-PU-ND','physical:5e5cf3cee34c9439c4ed',28],['ATMEGA328P-PU-ND','physical:de020210f215c06562ac',28],['ATMEGA328PB-AU-ND','physical:78b61d953de5bed3d6c1',32]]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,pins);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='7'||q.number==='4').id]!==undefined,true);assert.match(e.source,/40001906|DS40002061/);assert.match(e.conditions[0],/supplier ordering alias/)}
})
test('Microchip ATTINY84A-PU binds the exact PDIP-14 pinout',()=>{
 const p=registry().search('ATTINY84A-PU').find(p=>p.id==='physical:08cacf54abf58bb7fe0d')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'ATTINY84A-PU')
 assert.equal(e.packagePinout.matchedPins,14)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='2').id],'PB0')
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='13').id],'PA0')
 assert.match(e.source,/DS40002269A\.pdf/)
})
test('TI ADS1115IDGST binds the exact MSOP-10 ADC and I2C pinout',()=>{
 const p=registry().search('ADS1115IDGST').find(p=>p.id==='physical:eb3bcd969d1b69e94cfa')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'ADS1115IDGST')
 assert.equal(e.packagePinout.matchedPins,10)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'SDA')
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='10').id],'SCL')
 assert.equal(e.adcInputs.pinIds.length,4)
 assert.match(e.source,/ads1115\.pdf/)
})
test('TI ADS1015IDGST binds the exact MSOP-10 ADC and I2C pinout',()=>{
 const p=registry().search('ADS1015IDGST').find(p=>p.id==='physical:1bb69edcc98a31253044')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'ADS1015IDGST')
 assert.equal(e.packagePinout.matchedPins,10)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'SDA')
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='10').id],'SCL')
 assert.equal(e.adcInputs.pinIds.length,4)
 assert.match(e.source,/ads1015\.pdf/)
})
test('TI SN74AHCT125N binds the exact PDIP-14 tri-state buffer pinout',()=>{
 const p=registry().search('SN74AHCT125N').find(p=>p.id==='physical:bab4f399b7ed8734b795')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'SN74AHCT125N')
 assert.equal(e.packagePinout.matchedPins,14)
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'1~OE')
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id],'1Y')
 assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='14').id],'VCC')
 assert.match(e.source,/sn74ahct125\.pdf/)
})
test('TI SN74LS14N binds the exact PDIP-14 Schmitt-trigger inverter pinout',()=>{
 const p=registry().search('SN74LS14N').find(p=>p.id==='physical:5a49a8b7fab04398fcfa')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.identity,'SN74LS14N')
 assert.equal(e.packagePinout.matchedPins,14)
 assert.equal(e.fields.pinFunctions.value.connector0,'1A')
 assert.equal(e.fields.pinFunctions.value.connector1,'1Y')
 assert.equal(e.fields.pinFunctions.value.connector6,'GND')
 assert.equal(e.fields.pinFunctions.value.connector13,'VCC')
 assert.match(e.source,/sn74ls14\.pdf/)
})
test('TI SN74LS logic batch binds exact PDIP-14 gate pinouts',()=>{
 for(const [name,id,source,first] of [['SN74LS00N','physical:c3a368348a964c381c7d','sn74ls00', '1A'],['SN74LS02N','physical:130909000043050342bd','sn74ls02','1Y'],['SN74LS08N','physical:2ec5bde7ba3152e63e36','sn74ls08','1A'],['SN74LS32N','physical:57a80efe4fbff95308cd','sn74ls32','1A']]){
  const p=registry().search(name).find(p=>p.id===id);assert.ok(p)
  const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,14)
  assert.equal(e.fields.pinFunctions.value[p.pads[0].id],first);assert.equal(e.fields.pinFunctions.value[p.pads[6].id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads[13].id],'VCC');assert.match(e.source,new RegExp(source+'\\.pdf'))
 }
})
test('Microchip MCP23017-E/SP binds the exact DIP-28 GPIO and I2C pinout',()=>{
 const p=registry().search('MCP23017-E/SP').find(p=>p.id==='physical:2e413af9c91e910f65d5');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23017-E/SP');assert.equal(e.packagePinout.matchedPins,28);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'VDD');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='10').id],'VSS');assert.equal(e.i2cPins.sdaId,p.pads.find(q=>q.number==='13').id);assert.equal(e.i2cPins.sclId,p.pads.find(q=>q.number==='12').id);assert.match(e.source,/20001952C\.pdf/)
})
test('Microchip MCP23017-E/SO binds the exact SOIC-28 GPIO and I2C pinout',()=>{
 const p=registry().search('MCP23017-E/SO').find(p=>p.id==='physical:9c508ac3ee90d564d869');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23017-E/SO');assert.equal(e.packagePinout.matchedPins,28);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'VDD');assert.equal(e.i2cPins.sdaId,p.pads.find(q=>q.number==='13').id);assert.equal(e.i2cPins.sclId,p.pads.find(q=>q.number==='12').id);assert.match(e.source,/20001952C\.pdf/)
})
test('Microchip ATtiny85 package batch binds exact DIP and SOIC pinouts',()=>{
 for(const [name,id] of [['ATTINY85-20PU','physical:4109d37cd337d002606b'],['ATTINY85-20SU','physical:5bf6a481d84d0e19839a']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='4').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='8').id].startsWith('VCC'),true);assert.match(e.source,/ATtiny25-ATtiny45-ATtiny85_Datasheet\.pdf/)}
})
test('Microchip ATtiny85 Digi-Key aliases retain exact package evidence',()=>{
 for(const [name,id] of [['ATTINY85-20PU-ND','physical:f89463d9a1c477125ef8'],['ATTINY85-20SU-ND','physical:fce910044ddb3a70262d']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='4').id],'GND');assert.match(e.source,/ATtiny25-ATtiny45-ATtiny85_Datasheet\.pdf/)}
})
test('Microchip MCP23008-E/P binds the exact DIP-18 GPIO and I2C pinout',()=>{
 const p=registry().search('MCP23008-E/P').find(p=>p.id==='physical:097e1ae70d2362ca2f3d');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23008-E/P');assert.equal(e.packagePinout.matchedPins,18);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='18').id],'VDD');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'VSS');assert.equal(e.i2cPins.sdaId,p.pads.find(q=>q.number==='2').id);assert.equal(e.i2cPins.sclId,p.pads.find(q=>q.number==='1').id);assert.match(e.source,/21919e\.pdf/)
})
test('Microchip MCP23008-E/P Digi-Key alias retains exact package evidence',()=>{
 const p=registry().search('MCP23008-E/P-ND').find(p=>p.id==='physical:b08ba63065fb0e34e554');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23008-E/P-ND');assert.equal(e.packagePinout.matchedPins,18);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='18').id],'VDD');assert.equal(e.supplyRails[0].minimum,1.8);assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,/21919e\.pdf/);assert.match(e.conditions[0],/supplier ordering alias/)
})
test('Microchip MCP23018-E/SP binds the exact open-drain DIP-28 GPIO and I2C pinout',()=>{
 const p=registry().search('MCP23018-E/SP').find(p=>p.id==='physical:ac13058f87d2cf2eb520');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23018-E/SP');assert.equal(e.packagePinout.matchedPins,28);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='11').id],'VDD');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'VSS');assert.equal(e.i2cPins.sdaId,p.pads.find(q=>q.number==='13').id);assert.equal(e.i2cPins.sclId,p.pads.find(q=>q.number==='12').id);assert.match(e.source,/MCP23018-Data-Sheet-DS20002103\.pdf/)
})
test('Microchip MCP23018-E/SP Digi-Key alias retains exact open-drain package evidence',()=>{
 const p=registry().search('MCP23018-E/SP-ND').find(p=>p.id==='physical:724dfa903143ff7fba7d');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'MCP23018-E/SP-ND');assert.equal(e.packagePinout.matchedPins,28);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='11').id],'VDD');assert.equal(e.supplyRails[0].minimum,1.8);assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,/MCP23018-Data-Sheet-DS20002103\.pdf/);assert.match(e.conditions[0],/supplier ordering alias/)
})
test('Microchip ATtiny84A-SS binds the exact SO-14 multifunction pinout',()=>{
 const p=registry().search('ATtiny84A-SS').find(p=>p.id==='physical:9bd90e521599940f2f77');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'ATtiny84A-SS');assert.equal(e.packagePinout.matchedPins,14);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'VCC');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='14').id],'GND');assert.equal(e.i2cPins.sdaId,p.pads.find(q=>q.number==='7').id);assert.equal(e.i2cPins.sclId,p.pads.find(q=>q.number==='9').id);assert.match(e.source,/DS40002269A\.pdf/)
})
test('TI 555 timer batch binds exact SOIC and DIP pinouts and rails',()=>{
 for(const [name,id,source] of [['TLC555CDR','physical:8b0e3c159ec85b651140','tlc555'],['TLC555CP','physical:6ee84e54423f4c237f2e','tlc555'],['LM555CN/NOPB','physical:8d1b79b8e6cd8a49fa68','lm555']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='8').id],'VDD');assert.match(e.source,new RegExp(source+'\\.pdf'))}
})
test('TI SN74LS04N binds the exact PDIP-14 inverter pinout',()=>{
 const p=registry().search('SN74LS04N').find(p=>p.id==='physical:1973e1121603c5088873');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'SN74LS04N');assert.equal(e.packagePinout.matchedPins,14);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'1A');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='2').id],'1Y');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='7').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='14').id],'VCC');assert.match(e.source,/sn74ls04\.pdf/)
})

test('TI ULN2003ADR binds the exact SOIC-16 sink-driver package',()=>{
 const p=registry().search('ULN2003ADR').find(p=>p.id==='physical:7369a43a265bb1ef1ae4')
 assert.ok(p)
 const e=evidenceFor(p)
 assert.equal(e.status,'verified')
 assert.equal(e.verification.scope,'manufacturer-device-profile')
 assert.equal(e.packagePinout.matchedPins,16)
 assert.equal(e.fields.pinFunctions.value['1'],'IN1')
 assert.equal(e.fields.pinFunctions.value['16'],'OUT1')
 assert.equal(e.fields.thermalResistance.value,'95 °C/W θJA')
 assert.equal(e.terminalVoltageLimits[0].positiveId,'9')
})

test('TI LM386 audio-amplifier batch binds exact DIP and SOIC variants',()=>{
 for(const [name,id,min,max] of [['LM386MX-1/NOPB','physical:5538e137459f52db55f7',4,12],['LM386N-1/NOPB','physical:9e83b04b0950dbe3a101',4,12],['LM386N-3/NOPB','physical:32d2ed88afa7472184fe',4,12],['LM386N-4/NOPB','physical:20db555731c7bdfa2f34',5,18]]){
  const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'GAIN');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='4').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='6').id],'V+');assert.equal(e.supplyRails[0].minimum,min);assert.equal(e.supplyRails[0].maximum,max);assert.match(e.source,/lm386\.pdf/)
 }
})
test('TI LM386 Digi-Key alias retains exact SOIC package evidence',()=>{
 const p=registry().search('LM386MX-1/NOPBCT-ND').find(p=>p.id==='physical:a597acc4d944a9fe07f4');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'LM386MX-1/NOPBCT-ND');assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='4').id],'GND');assert.equal(e.supplyRails[0].minimum,4);assert.equal(e.supplyRails[0].maximum,12);assert.match(e.source,/lm386\.pdf/)
})
test('TI flip-flop batch binds exact SN74LS74AN and CD4013BE pinouts',()=>{
 for(const [name,id,ground,supply] of [['SN74LS74AN','physical:3ced56fd109abd0459cf','GND','VCC'],['CD4013BE','physical:51c44ab3aa6df0316123','VSS','VDD']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,14);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='7').id],ground);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='14').id],supply);assert.match(e.source,name==='CD4013BE'?/cd4013b\.pdf/:/sn74ls74\.pdf/)}
})
test('Microchip ATTINY45-20PU binds the shared AVR DIP-8 pinout',()=>{
 const p=registry().search('ATTINY45-20PU').find(p=>p.id==='physical:a7571aac461d319a4aa5');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'ATTINY45-20PU');assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='4').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='8').id].startsWith('VCC'),true);assert.match(e.source,/ATtiny25-ATtiny45-ATtiny85_Datasheet\.pdf/)
})
test('TI HC sequential-logic batch binds exact DIP pinouts and rails',()=>{
 for(const [name,id,pin] of [['SN74HC595N','physical:a3b2579fbc283c7b1e7b','QB'],['SN74HC74N','physical:d66c094079c88a168185','1~CLR'],['SN74HC164N','physical:4c453e7ae84b54eec554','A']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,p.pads.length);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],pin);assert.equal(e.supplyRails[0].minimum,2);assert.equal(e.supplyRails[0].maximum,6);assert.match(e.source,/sn74hc(595|74|164)\.pdf/)}
})
test('TI CMOS gate batch binds exact CD4011BE and CD4093BE rails',()=>{
 for(const [name,id] of [['CD4011BE','physical:694ca40e4e81542fa25e'],['CD4093BE','physical:7f611698f36b5e5a2f1e']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,14);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='7').id],'VSS');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='14').id],'VDD');assert.equal(e.supplyRails[0].minimum,3);assert.equal(e.supplyRails[0].maximum,18);assert.match(e.source,/cd40(11|93)b\.pdf/)}
})
test('MCP23017 Digi-Key -ND aliases retain exact Microchip package evidence',()=>{
 for(const [name,id] of [['MCP23017-E/SO-ND','physical:ef71798c4c7cd5093202'],['MCP23017-E/SP-ND','physical:4be68e09487953d6139e']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,28);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='9').id],'VDD');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='10').id],'VSS');assert.equal(e.supplyRails[0].minimum,1.8);assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,/20001952C\.pdf/);assert.match(e.conditions[0],/supplier ordering suffix/);assert.equal(e.variant,p.variant)}
})
test('Microchip MCP1700 and ATtiny84 Digi-Key aliases retain exact package evidence',()=>{
 const regulator=registry().search('MCP1700-3302E/TO-ND').find(p=>p.id==='physical:a576fdd4c90b08c1aaf5');assert.ok(regulator)
 const re=evidenceFor(regulator);assert.equal(re.status,'verified');assert.equal(re.identity,regulator.name);assert.equal(re.packagePinout.matchedPins,3);assert.equal(re.fields.pinFunctions.value[regulator.pads.find(q=>q.number==='2').id],'VIN');assert.equal(re.supplyRails[0].minimum,2.3);assert.equal(re.supplyRails[0].maximum,6);assert.match(re.source,/20001826F\.pdf/)
 const mcu=registry().search('ATTINY84A-PU-ND').find(p=>p.id==='physical:44a50fbf503a834280f3');assert.ok(mcu)
 const me=evidenceFor(mcu);assert.equal(me.status,'verified');assert.equal(me.identity,mcu.name);assert.equal(me.packagePinout.matchedPins,14);assert.equal(me.fields.pinFunctions.value[mcu.pads.find(q=>q.number==='1').id],'VCC');assert.equal(me.fields.pinFunctions.value[mcu.pads.find(q=>q.number==='14').id],'GND');assert.match(me.source,/DS40002269A\.pdf/)
 const sot=registry().search('MCP1700T-3302E/TT').find(p=>p.id==='physical:8896cf2d68a16ce2f49d');assert.ok(sot);const se=evidenceFor(sot);assert.equal(se.status,'verified');assert.equal(se.packagePinout.matchedPins,3);assert.equal(se.fields.pinFunctions.value[sot.pads.find(q=>q.number==='3').id],'IN');assert.equal(se.supplyRails[0].maximum,6);assert.match(se.source,/20001826F\.pdf/)
 const sota=registry().search('MCP1700T3302ETTCT-ND').find(p=>p.id==='physical:8cc39207eb83455905b6');assert.ok(sota);const sae=evidenceFor(sota);assert.equal(sae.status,'verified');assert.equal(sae.identity,sota.name);assert.equal(sae.packagePinout.matchedPins,3);assert.match(sae.conditions[0],/supplier ordering alias/)
})
test('TI TL431CLPM binds the exact TO-92 shunt-reference pinout and limits',()=>{
 const p=registry().search('TL431CLPM').find(p=>p.id==='physical:9e4b3868c477ff09e801');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,'TL431CLPM');assert.equal(e.packagePinout.matchedPins,3);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'REF');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='2').id],'A');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id],'K');assert.equal(e.supplyRails[0].maximum,36);assert.match(e.source,/tl431\.pdf/)
})
test('Nexperia TL431AQDBZR,215 binds the exact SOT-23 shunt-reference pinout',()=>{
 const p=registry().search('TL431AQDBZR,215').find(p=>p.id==='physical:7323cdb9efc52ae91eb2');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,p.name);assert.equal(e.packagePinout.matchedPins,3);assert.equal(e.fields.pinFunctions.value['1'],'K');assert.equal(e.fields.pinFunctions.value['2'],'REF');assert.equal(e.fields.pinFunctions.value['3'],'A');assert.equal(e.supplyRails[0].maximum,36);assert.match(e.source,/assets\.nexperia\.com\/documents\/data-sheet\/TL431\.pdf/)
})
test('ST ULN2003D1013TR binds the exact SOIC sink-driver profile',()=>{
 const p=registry().search('ULN2003D1013TR').find(p=>p.id==='physical:b80fc153a2354f7edf53');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,p.name);assert.equal(e.packagePinout.matchedPins,16);assert.equal(e.fields.pinFunctions.value['1'],'IN1');assert.equal(e.fields.pinFunctions.value['8'],'GND');assert.equal(e.fields.pinFunctions.value['9'],'COM');assert.equal(e.fields.pinFunctions.value['16'],'OUT1');assert.equal(e.supplyRails[0].maximum,5.25);assert.match(e.source,/st\.com\/resource\/en\/datasheet\/uln2003\.pdf/)
})
test('TI SN74LVC1G SOT-23-5 logic batch binds exact functions and rails',()=>{
 for(const [name,id,first,source] of [['SN74LVC1G04DBVR','physical:71a730ad36a3fa623626','NC','sn74lvc1g04'],['SN74LVC1G07DBVR','physical:72e48565696821398a57','NC','sn74lvc1g07'],['SN74LVC1G08DBVR','physical:c310a85f6ee374200802','A','sn74lvc1g08'],['SN74LVC1G125DBVR','physical:a5d71364a50f46fea9a6','~OE','sn74lvc1g125']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,5);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],first);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id],'GND');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='5').id],'VCC');assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,new RegExp(source+'\\.pdf'))}
})
test('TI SN74LVC1G Schmitt and supplier-package variants reuse the generic review',()=>{
 for(const [name,id,first] of [['SN74LVC1G14DBVR','physical:0d3c281493351b06a79e','NC'],['SN74LVC1G17DBVR','physical:36f9d23b17541152317a','NC'],['SN74LVC1G07DCKR','physical:498cb7d50290d0d4ee5e','NC'],['SN74LVC1G125DCKR','physical:62d039cf3fe0c48936c5','~OE']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,name);assert.equal(e.packagePinout.matchedPins,5);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],first);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id],'GND');assert.equal(e.supplyRails[0].maximum,5.5)}
})
test('TI SN74LVC1G SC-70-5 variants retain their measured narrow-pitch geometry',()=>{
 for(const [name,id,first] of [['SN74LVC1G08DCKR','physical:301602dbc12aefb934e6','A'],['SN74LVC1G17DCKR','physical:a4a3d10d59dea5d692e7','NC']]){const p=registry().search(name).find(p=>p.id===id);assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.packagePinout.matchedPins,5);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],first);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='3').id],'GND');assert.equal(e.supplyRails[0].maximum,5.5)}
})
test('TI SN74LVC1G123DCTR binds the exact MSOP-8 timing-device profile',()=>{
 const p=registry().search('SN74LVC1G123DCTR').find(p=>p.id==='physical:b435bbc6d83d7bc6d1da');assert.ok(p);const e=evidenceFor(p);assert.equal(e.status,'verified');assert.equal(e.identity,p.name);assert.equal(e.packagePinout.matchedPins,8);assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='1').id],'~A');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='6').id],'Cext');assert.equal(e.fields.pinFunctions.value[p.pads.find(q=>q.number==='8').id],'VCC');assert.equal(e.supplyRails[0].maximum,5.5);assert.match(e.source,/sn74lvc1g123\.pdf/)
})
