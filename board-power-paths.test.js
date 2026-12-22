const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {render}=require('./tools/build-board-power-paths.cjs')
const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
test('power-path evidence reproduces pinned manufacturer PCB nets and parts',()=>{
 assert.equal(render(),fs.readFileSync('board-power-paths.js','utf8').replace(/\r\n/g,'\n'))
})
test('direct BME280 interface follows the actual internal I/O rail',()=>{
 const path=require('./board-power-paths').find(p=>p.name==='Adafruit BME280'),limit=path.directInterfaceLimits[0]
 assert.equal(limit.dieSignal,'U1:5')
 assert.equal(limit.signalId,'connector10')
 const ids=[limit.signalId,limit.supplyId,limit.groundId]
 const board={name:path.name,definition:{pads:ids.map(id=>({id,kind:'passive'}))},
  electricalEvidence:{boardPowerPath:path},stressOperating:{terminalVoltages:{
   [limit.signalId]:{volts:3.3,reference:'bench'},[limit.supplyId]:{volts:3.3,reference:'bench'},
   [limit.groundId]:{volts:0,reference:'bench'}}}}
 const other={definition:{pads:ids.map(id=>({id,kind:'passive'}))}}
 const wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,other]},wires,
  n=>[board,other][n.i].definition.pads.find(p=>p.id===n.pad))).findings
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-ADC-')||f.rule.startsWith('CM-BOARD-DIRECT')))
 board.stressOperating.terminalVoltages[limit.signalId].volts=3.6
 assert.ok(!scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
 board.stressOperating.terminalVoltages[limit.signalId].volts=-.31
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
 board.stressOperating.terminalVoltages[limit.signalId].volts=5
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'&&f.severity==='Critical'))
 board.stressOperating.terminalVoltages[limit.supplyId].volts=0
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
 board.stressOperating.terminalVoltages[limit.supplyId].reference='other'
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-001'))
 delete board.stressOperating.terminalVoltages[limit.supplyId]
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-001'&&f.severity==='Unknown'))
})

test('ADS1115 analog limits retain ferrite uncertainty and operating-range distinction',()=>{
 const path=require('./board-power-paths').find(p=>p.name==='Adafruit ADS1115 16Bit I2C ADC')
 assert.equal(path.directInterfaceLimits.length,4)
 const limit=path.directInterfaceLimits[0]
 assert.equal(limit.dieSignal,'U1:7')
 assert.deepEqual(limit.seriesParts,['FB1','FB2'])
 const ids=[limit.signalId,limit.supplyId,limit.groundId]
 const board={name:path.name,definition:{pads:ids.map(id=>({id,kind:'passive'}))},
  electricalEvidence:{boardPowerPath:path,adcInputs:{source:limit.source,pinIds:[limit.signalId],
   supplyId:limit.supplyId,groundId:limit.groundId,operatingMinOffset:0,operatingMaxOffset:0,
   absoluteMinOffset:-.3,absoluteMaxOffset:.3}},stressOperating:{terminalVoltages:{
   [limit.signalId]:{volts:3.3,reference:'bench'},[limit.supplyId]:{volts:3.3,reference:'bench'},
   [limit.groundId]:{volts:0,reference:'bench'}}}}
 const wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,{definition:board.definition}]},wires,
  n=>board.definition.pads.find(p=>p.id===n.pad))).findings
 assert.ok(!scan().some(f=>f.rule.startsWith('CM-BOARD-DIRECT')))
 board.stressOperating.terminalVoltages[limit.signalId].volts=3.5
 assert.ok(scan().some(f=>f.rule==='CM-ADC-003'&&f.severity==='Review'))
 board.stressOperating.terminalVoltages[limit.signalId].volts=5
 const findings=scan()
 assert.equal(findings.filter(f=>f.rule==='CM-ADC-004').length,1)
 assert.ok(findings.some(f=>f.rule==='CM-ADC-004'&&f.severity==='Review'&&f.classification==='calculated-risk'&&
  f.calculation.basis==='external-series-ferrites'))
 assert.ok(!findings.some(f=>f.rule.startsWith('CM-BOARD-DIRECT')))
 board.stressOperating.terminalVoltages[limit.supplyId].reference='other'
 assert.ok(scan().some(f=>f.rule==='CM-ADC-003'&&f.severity==='Unknown'))
})

test('fixed digital pin limits follow the documented ground path and retain uncertainty',()=>{
 const paths=require('./board-power-paths')
 for(const [name,expected,severity] of [['Adafruit VL53L0X Time of Flight Distance Sensor',1,'Critical'],
  ['Adafruit ADS1115 16Bit I2C ADC',4,'Review']]){
  const path=paths.find(p=>p.name===name),limit=path.fixedInterfaceLimits[0]
  assert.equal(path.fixedInterfaceLimits.length,expected)
  const ids=[limit.signalId,limit.groundId],definition={pads:ids.map(id=>({id,kind:'passive'}))}
  const board={name,definition,electricalEvidence:{boardPowerPath:path},stressOperating:{terminalVoltages:{
   [limit.signalId]:{volts:limit.maximumV+1,reference:'bench'},[limit.groundId]:{volts:1,reference:'bench'}}}}
  const wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,{definition}]},wires,
   n=>definition.pads.find(p=>p.id===n.pad))).findings
  board.stressOperating.terminalVoltages[limit.signalId].volts=1+limit.maximumV
  assert.ok(!scan().some(f=>f.rule==='CM-BOARD-FIXED-002'))
  board.stressOperating.terminalVoltages[limit.signalId].volts=1+limit.maximumV+.01
  assert.ok(scan().some(f=>f.rule==='CM-BOARD-FIXED-002'&&f.severity===severity))
  board.stressOperating.terminalVoltages[limit.signalId].volts=1+limit.minimumV-.01
  assert.ok(scan().some(f=>f.rule==='CM-BOARD-FIXED-002'))
  board.stressOperating.terminalVoltages[limit.groundId].reference='isolated'
  assert.ok(scan().some(f=>f.rule==='CM-BOARD-FIXED-001'&&f.severity==='Unknown'))
 }
})

test('INA219 shunt bypass and clock overvoltage are independently detected',()=>{
 const path=require('./board-power-paths').find(p=>p.name==='Adafruit INA219')
 const [positive,negative]=path.shunts[0].terminalIds,clock=path.directInterfaceLimits[0]
 assert.equal(path.shunts[0].part,'R5')
 const ids=[positive,negative,clock.signalId,clock.supplyId,clock.groundId]
 const definition={pads:ids.map(id=>({id,kind:'passive'}))}
 const board={name:path.name,definition,electricalEvidence:{boardPowerPath:path},stressOperating:{terminalVoltages:{
  [clock.signalId]:{volts:5,reference:'bench'},[clock.supplyId]:{volts:3.3,reference:'bench'},
  [clock.groundId]:{volts:0,reference:'bench'}}}}
 const wires=[...ids.map(pad=>[{i:0,pad},{i:1,pad}]),[{i:0,pad:positive},{i:0,pad:negative}]]
 const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,{definition}]},wires,
  n=>definition.pads.find(p=>p.id===n.pad))).findings
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-SHUNT-001'))
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
 wires.pop()
 assert.ok(!scan().some(f=>f.rule==='CM-BOARD-SHUNT-001'))
 assert.ok(scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
 board.stressOperating.terminalVoltages[clock.signalId].volts=3.3
 assert.ok(!scan().some(f=>f.rule==='CM-BOARD-DIRECT-002'))
})

test('RTC backup and light-sensor regulated rails retain separate PCB paths',()=>{
 const paths=require('./board-power-paths')
 const rtc=paths.find(p=>p.name==='Adafruit DS3231 STEMMA QT')
 const tsl=paths.find(p=>p.name==='Adafruit TSL2561')
 assert.equal(rtc.fixedInterfaceLimits.length,5)
 assert.ok(rtc.paths.some(p=>p.pads.includes('IC2:14')&&p.pads.includes('B1:+$1')))
 assert.equal(tsl.regulatorLimits.nominalOutputV,3.3)
 assert.deepEqual(tsl.regulatorLimits.internalSupplyRequirements[0].supplyPads,['VDD'])
 assert.deepEqual(tsl.signalChannels.map(c=>c.role).sort(),['SCL','SDA'])
 assert.equal(tsl.fixedInterfaceLimits[0].dieSignal,'U1:INT')
})

test('direct sensor headers preserve supply-relative limits and independent faults',()=>{
 const paths=require('./board-power-paths')
 for(const [name,count] of [['Adafruit SHT31-D Sensirion Temperature/Humidity Sensor',5],
  ['MCP9808 High Accuracy I2C Temperature Sensor',6]]){
  const path=paths.find(p=>p.name===name)
  assert.equal(path.directInterfaceLimits.length,count)
  const [first,second]=path.directInterfaceLimits
  const ids=[...new Set([first.signalId,second.signalId,first.supplyId,first.groundId])]
  const definition={pads:ids.map(id=>({id,kind:'passive'}))}
  const board={name,definition,electricalEvidence:{boardPowerPath:path},stressOperating:{terminalVoltages:{
   [first.signalId]:{volts:5,reference:'bench'},[second.signalId]:{volts:5,reference:'bench'},
   [first.supplyId]:{volts:3.3,reference:'bench'},[first.groundId]:{volts:0,reference:'bench'}}}}
  const wires=ids.map(pad=>[{i:0,pad},{i:1,pad}])
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,{definition}]},wires,
   n=>definition.pads.find(p=>p.id===n.pad))).findings.filter(f=>f.rule==='CM-BOARD-DIRECT-002')
  assert.equal(scan().length,2)
  board.stressOperating.terminalVoltages[first.signalId].volts=3.3
  assert.equal(scan().length,1)
  board.stressOperating.terminalVoltages[second.signalId].reference='isolated'
  assert.equal(scan().length,0)
 }
})

test('AHT20 series supply and DAC direct signal paths retain their distinct limits',()=>{
 const paths=require('./board-power-paths')
 const aht=paths.find(p=>p.name==='Adafruit AHT20 Temperature and Humidity Sensor')
 const dac=paths.find(p=>p.name==='Adafruit MCP4725 Breakout Board - 12-Bit DAC')
 assert.deepEqual(aht.series,['R1'])
 assert.ok(aht.paths.some(p=>p.pads.includes('JP2:1')&&p.pads.includes('R1:1')))
 assert.ok(aht.paths.some(p=>p.pads.includes('R1:2')&&p.pads.includes('U1:2')))
 assert.equal(aht.directInterfaceLimits.length,0)
 assert.equal(dac.directInterfaceLimits.length,4)
 assert.ok(dac.directInterfaceLimits.some(p=>p.dieSignal==='U1:1'))
 assert.ok(dac.directInterfaceLimits.every(p=>p.maximumOffsetV===.3&&p.source.includes('microchip.com')))
})

test('RTC backup and all eight multiplexer channels retain distinct physical nets',()=>{
 const paths=require('./board-power-paths')
 const rtc=paths.find(p=>p.name==='Adafruit PCF8523 STEMMA QT')
 const mux=paths.find(p=>p.name==='Adafruit TCA9548A')
 assert.deepEqual(rtc.series,['R3'])
 assert.ok(rtc.paths.some(p=>p.pads.includes('IC1:3')&&p.pads.includes('B1:+$1')))
 assert.equal(mux.paths.length,24)
 assert.equal(new Set(mux.paths.map(p=>p.net)).size,24)
 for(let channel=0;channel<8;channel++){
  for(const role of ['SDA','SCL'])assert.ok(mux.paths.some(p=>p.net===channel+role))
 }
})
test('exact board records expose power paths and shorted external rails remain independently detectable',()=>{
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js',
  'board-layouts.js','board-pullups.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js',
  'package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 const lib=c.window.CircuitMindPhysicalLibrary
 for(const [query,variant] of [['Adafruit BME280','adafruit_136a07ae8aaf30250653a8807cd44496_1'],
  ['Adafruit VL53L0X','adafruit_f744bdce577b81d3e9eea180f60030cf_7'],['Adafruit ADS1115','adafruit_b5f9951570be0e9678775cd7193acf99_1'],
  ['Adafruit DS3231 STEMMA QT','adafruit_700d5a4a02a3a52cece25300cec6ed45_1'],['Adafruit TSL2561','adafruit_cc5b3ba21102141e0b29d49141454cc8_1']]){
  const p=lib.search(query).find(p=>p.variant===variant);assert.ok(p?.libraryElectricalEvidence?.boardPowerPath)
  const path=p.libraryElectricalEvidence.boardPowerPath,ids=path.isolated[0]
  if(p.name==='Adafruit DS3231 STEMMA QT'){
   assert.equal(p.libraryElectricalEvidence.supplyRails.length,2)
   assert.equal(p.libraryElectricalEvidence.onboardPullups.connections.length,2)
  }
  if(p.name==='Adafruit TSL2561'){
   assert.equal(p.libraryElectricalEvidence.supplyRails[0].minimum,3.3)
   assert.equal(p.libraryElectricalEvidence.boardPowerPath.signalChannels.length,2)
  }
  const load={name:p.name,definition:p,electricalEvidence:p.libraryElectricalEvidence}
  const wires=[[{i:0,pad:ids[0]},{i:0,pad:ids[1]}]]
  const scan=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load]},wires,n=>p.pads.find(q=>q.id===n.pad))).findings
  assert.ok(scan().some(f=>f.rule==='CM-BOARD-RAIL-001'))
  wires.length=0;assert.ok(!scan().some(f=>f.rule==='CM-BOARD-RAIL-001'))
 }
})
