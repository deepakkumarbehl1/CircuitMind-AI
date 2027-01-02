const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./module-electrical-evidence')
const {applyElectricalEvidence}=require('./electrical-bridge')
const {inspectElectricalSafety,studioSafetyTopology}=require('./electrical-safety')

test('thermocouple, security, temperature, spectral and angle boards use exact source bindings',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary,{addressFor}=require('./i2c-probe')
 for(const [query,source] of [['Adafruit AD8495',/ad8495-thermocouple/],['Adafruit ADT7410',/adt7410/],
  ['Adafruit ATECC608',/atecc608/],['Adafruit AS7341',/as7341/],['Adafruit AS5600 Magnetic Angle Sensor',/as5600/]]){
  const p=lib.search(query).find(p=>p.libraryElectricalEvidence)
  assert.ok(p,query);const e=p.libraryElectricalEvidence
  assert.match(e.source,source);assert.equal(Object.keys(e.fields.pinFunctions.value).length,p.pads.length)
  assert.equal(evidenceFor({...p,sourcePinSignature:'wrong'}),null)
  assert.equal(w.CircuitMindParts.peripheral(p).electricalEvidence.status,'partial')
  if(query.includes('ADT7410')){
   const address=(bit)=>addressFor(p.variant,e.i2cDefaultAddress,x=>x===bit,(a,b)=>a===bit&&b==='VDD',e.addressStraps)
   assert.equal(address('A0'),0x49);assert.equal(address('A1'),0x4a)
  }
 }
 const p=lib.search('Adafruit AD8495').find(p=>p.libraryElectricalEvidence),load=w.CircuitMindParts.peripheral(p)
 const ids=['VIN','GND'].map(label=>p.pads.find(q=>q.label===label).id)
 load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:[19,0][i],reference:'bench'}]))}
 const wires=ids.map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?{pad:p.pads.find(q=>q.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{}]},wires,resolve)).findings
 assert.ok(findings().some(f=>f.rule==='CM-RAIL-001'&&f.severity==='Review'))
 load.stressOperating.terminalVoltages[ids[0]].volts=5
 assert.ok(!findings().some(f=>f.rule==='CM-RAIL-001'&&f.severity==='Review'))
 const ads=['Adafruit ADS1115 16Bit I2C ADC','Adafruit ADS1015 12Bit I2C ADC'].map(q=>lib.search(q).find(p=>p.libraryElectricalEvidence))
 assert.ok(ads.every(Boolean))
 assert.match(ads[1].libraryElectricalEvidence.fields.adcDieSupplyCurrent.source,/ads1015/)
 assert.match(ads[1].libraryElectricalEvidence.fields.adcDieDecoupling.source,/ads1015/)
 assert.match(ads[1].libraryElectricalEvidence.fields.adcDieSampleRates.value,/3300/)
 const pads=ads.map(p=>Object.fromEntries(p.pads.map(q=>[q.label,q.id])))
 {
 const loads=ads.map(p=>w.CircuitMindParts.peripheral(p))
 const wires=['SDA','SCL'].map(label=>[{i:0,pad:pads[0][label]},{i:1,pad:pads[1][label]}])
 const resolve=e=>({pad:ads[e.i].pads.find(q=>q.id===e.pad)})
 const bus=()=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings.filter(f=>f.rule==='CM-I2C-002')
 assert.equal(bus().length,1)
 for(const [label,address] of [['GND',0x48],['VDD',0x49],['SDA',0x4a],['SCL',0x4b]]){
  const strap=[{i:1,pad:pads[1].ADDR},{i:1,pad:pads[1][label]}];wires.push(strap)
  const result=require('./i2c-probe').scan({loads,wires},require('./components'),0,{assumeDefaults:true})
  assert.equal(result.devices[1].address,address);assert.equal(result.conflicts.length,address===0x48?1:0)
  assert.equal(bus().length,address===0x48?1:0)
  wires.pop()
 }
 }
})

test('reviewed accelerometer, thermal camera and ADC breakouts retain exact source bindings',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 for(const [query,source] of [['Adafruit ADXL326',/analog-accelerometer/],['Adafruit ADXL335',/analog-accelerometer/],
  ['Adafruit ADXL377',/analog-accelerometer/],['Adafruit AMG8833 8x8 GRID EYE',/amg8833/],['Adafruit ADS1015 12Bit I2C ADC',/4-channel-adc/]]){
  const p=lib.search(query).find(p=>p.libraryElectricalEvidence)
  assert.ok(p,query);assert.match(p.libraryElectricalEvidence.source,source)
  assert.equal(Object.keys(p.libraryElectricalEvidence.fields.pinFunctions.value).length,p.pads.length)
  if(query.includes('ADXL')){
   assert.match(p.libraryElectricalEvidence.fields.dieSensitivity.source,/analog\.com/)
   assert.equal(p.libraryElectricalEvidence.fields.dieSupply.value,'1.8–3.6 V')
  }
  assert.equal(evidenceFor({...p,sourcePinSignature:'changed'}),null)
  assert.equal(evidenceFor({...p,asset:'/assets/parts/other.svg'}),null)
  assert.equal(w.CircuitMindParts.peripheral(p).electricalEvidence.status,'partial')
 }
 const p=lib.search('Adafruit ADS1015 12Bit I2C ADC').find(p=>p.libraryElectricalEvidence)
 const load=w.CircuitMindParts.peripheral(p),ids=['VDD','GND','AIN0'].map(label=>p.pads.find(q=>q.label===label).id)
 load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:[3.3,0,3.7][i],reference:'bench'}]))}
 const wires=ids.map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?{pad:p.pads.find(p=>p.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,resolve)).findings
 assert.ok(findings().some(f=>f.rule==='CM-ADC-004'&&/ads1015/.test(f.source)))
 load.stressOperating.terminalVoltages[ids[2]].volts=3.3
 assert.ok(!findings().some(f=>f.rule==='CM-ADC-004'))
})

test('documented display SPI roles detect missing and shared chip selects on physical nets',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 const parts=['Mini TFT Display','2.13in eInk Breakout Rev D'].map(q=>lib.search(q).find(p=>p.libraryElectricalEvidence))
 const loads=parts.map(p=>w.CircuitMindParts.peripheral(p))
 const pin=(i,label)=>parts[i].pads.find(p=>p.label===label).id
 const wire=(a,pa,b,pb)=>[{i:a,pad:pin(a,pa)},{i:b,pad:pin(b,pb)}]
 const wires=[wire(0,'SCK',1,'SCLK')]
 const resolve=e=>({pad:parts[e.i].pads.find(p=>p.id===e.pad)})
 const audit=()=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 assert.equal(audit().filter(f=>f.rule==='CM-SPI-007').length,2)
 wires.push(wire(0,'TFTCS',1,'DISPCS'))
 assert.ok(!audit().some(f=>f.rule==='CM-SPI-007'))
 assert.ok(audit().some(f=>f.rule==='CM-SPI-005'))
})

test('display profiles distinguish SPI chip selects, SD output and power requirements',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 for(const [query,select] of [['Mini TFT Display','TFTCS'],['2.13in eInk Breakout Rev D','DISPCS']]){
  const p=lib.search(query).find(p=>p.libraryElectricalEvidence)
  assert.ok(p,query)
  const e=p.libraryElectricalEvidence,functions=e.fields.pinFunctions.value
  const label=name=>functions[p.pads.find(a=>a.label===name).id]
  assert.deepEqual(Array.from(e.fields.interfaces.value),['SPI'])
  assert.match(label(select),/chip select/)
  assert.match(label('SDCS'),/chip select/)
  assert.match(label('MISO'),/output/)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,5)
 }
})

test('Bosch and ST IC supply checks use the regulated breakout pin, not board VIN',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 for(const [query,regulated,nominal,limit,source] of [
  ['BME280','3.3V',3.3,3.6,/bosch-sensortec/],['VL53L0X','2.8V',2.8,3.5,/st\.com/]]){
  const p=lib.search(query).find(p=>p.libraryElectricalEvidence),load=w.CircuitMindParts.peripheral(p)
  const pin=label=>p.pads.find(a=>a.label.toUpperCase()===label).id
  const ids=['VIN',regulated,'GND'].map(pin)
  load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:[5,nominal,0][i],reference:'bench'}]))}
  const wires=ids.map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
  const resolve=e=>e.i===0?{pad:p.pads.find(a=>a.id===e.pad)}:{pad:{kind:'unknown'}}
  const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,resolve)).findings
  assert.ok(load.electricalEvidence.supplyRails.some(r=>source.test(r.source)))
  assert.ok(!findings().some(f=>f.rule==='CM-RAIL-001'))
  load.stressOperating.terminalVoltages[ids[1]].volts=limit+0.01
  const fault=findings().find(f=>f.rule==='CM-RAIL-001')
  assert.ok(fault);assert.match(fault.source,source)
  load.stressOperating.terminalVoltages[ids[1]].volts=limit
  assert.ok(!findings().some(f=>f.rule==='CM-RAIL-001'))
 }
})

test('breakout supply checks use board limits and reassess only with a common reference',()=>{
 const w=registry()
 for(const [query,input,minimum,maximum] of [['ADS1115','VDD',2,5],['BME280','VIN',3,5],['VL53L0X','VIN',3,5]]){
 const p=w.CircuitMindPhysicalLibrary.search(query).find(p=>p.libraryElectricalEvidence)
 const load=w.CircuitMindParts.peripheral(p),pin=label=>p.pads.find(a=>a.label===label).id
 const ids=[input,'GND'].map(pin),wires=ids.map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?{pad:p.pads.find(a=>a.id===e.pad)}:{pad:{kind:'unknown'}}
 load.stressOperating={terminalVoltages:{[ids[0]]:{volts:3.3,reference:'bench'},[ids[1]]:{volts:0,reference:'bench'}}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{}]},wires,resolve)).findings.filter(f=>f.rule==='CM-RAIL-001')
 for(const volts of [minimum,3.3,maximum]){
  load.stressOperating.terminalVoltages[ids[0]].volts=volts;assert.equal(findings().length,0)
 }
 for(const volts of [minimum-0.01,maximum+0.01]){
  load.stressOperating.terminalVoltages[ids[0]].volts=volts
  const fault=findings().find(f=>f.severity==='Review');assert.ok(fault,query+' at '+volts+' V; rails '+JSON.stringify(load.electricalEvidence.supplyRails));assert.match(fault.source,/learn\.adafruit\.com/)
 }
 load.stressOperating.terminalVoltages[ids[1]].reference='different'
 assert.ok(findings().some(f=>f.verification==='unknown'))
 load.stressOperating.terminalVoltages[ids[1]].reference='bench'
 load.stressOperating.terminalVoltages[ids[0]].volts=3.3
 assert.equal(findings().length,0)
 }
})

test('DS3231 backup supply and MCP4725 address strap use documented independent roles',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 const rtc=lib.search('Adafruit DS3231').find(p=>p.variant==='adafruit_2733c17b59ee58d6fb19255d43d47d62_1'&&p.libraryElectricalEvidence)
 const dac=lib.search('MCP4725').find(p=>p.libraryElectricalEvidence)
 assert.ok(rtc&&dac)
 const load=w.CircuitMindParts.peripheral(rtc),pin=(p,label)=>p.pads.find(a=>a.label.toUpperCase()===label).id
 const ids=['VIN','BAT','GND'].map(label=>pin(rtc,label))
 load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:[3.3,6,0][i],reference:'bench'}]))}
 const wires=ids.map((id,i)=>[{i:0,pad:id},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?{pad:rtc.pads.find(a=>a.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,resolve)).findings.filter(f=>f.rule==='CM-RAIL-001')
 assert.equal(findings().length,1)
 load.stressOperating.terminalVoltages[ids[1]].volts=2.3
 assert.equal(findings().length,0)
 const probe=require('./i2c-probe'),Parts=require('./components'),loads=[0,1].map(()=>w.CircuitMindParts.peripheral(dac))
 const wire=(a,pa,b,pb)=>[{i:a,pad:pin(dac,pa)},{i:b,pad:pin(dac,pb)}]
 const bus=[wire(0,'SDA',1,'SDA'),wire(0,'SCL',1,'SCL')]
 assert.equal(probe.scan({loads,wires:bus},Parts,0,{assumeDefaults:true}).conflicts[0].address,0x62)
 bus.push(wire(1,'A0',1,'VDD'))
 assert.equal(probe.scan({loads,wires:bus},Parts,0,{assumeDefaults:true}).devices[1].address,0x63)
})

test('PCA9685 separates optional servo power from logic and checks the wired logic rail',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('PCA9685').find(p=>p.libraryElectricalEvidence)
 assert.ok(p)
 const load=w.CircuitMindParts.peripheral(p),pin=label=>p.pads.find(p=>p.label===label).id
 const [v,g,servo]=['VCC','GND','PWRIN'].map(pin)
 assert.equal(load.electricalEvidence.supplyRails[0].minimum,3)
 assert.match(load.electricalEvidence.fields.servoSupplyGuidance.source,/adafruit\.com/)
 load.stressOperating={terminalVoltages:{[v]:{volts:3.3,reference:'bench'},[g]:{volts:0,reference:'bench'},
  [servo]:{volts:3.3,reference:'bench'}}}
 const resolve=e=>e.i===0?{pad:p.pads.find(p=>p.id===e.pad)}:{pad:{kind:'unknown'}}
 const audit=wires=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,resolve)).findings
 const wires=[v,g,servo].map((pad,i)=>[{i:0,pad},{i:i+1,pad:'test'}])
 assert.ok(!audit(wires).some(f=>f.rule==='CM-RAIL-002'))
 assert.ok(audit([...wires,[{i:0,pad:v},{i:0,pad:servo}]]).some(f=>f.rule==='CM-RAIL-002'))
 load.stressOperating.terminalVoltages[v].volts=5.5
 assert.ok(audit(wires).some(f=>f.rule==='CM-RAIL-001'))
})

test('TCA9548A upstream bus and documented address straps reach Studio and the I2C probe',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('TCA9548A').find(p=>p.libraryElectricalEvidence)
 assert.ok(p)
 const loads=[0,1].map(()=>w.CircuitMindParts.peripheral(p))
 const pin=label=>p.pads.filter(p=>p.label===label).at(-1).id
 const wire=(a,pa,b,pb)=>[{i:a,pad:pin(pa)},{i:b,pad:pin(pb)}]
 const wires=[wire(0,'INPUTSDA',1,'INPUTSDA'),wire(0,'INPUTSCL',1,'INPUTSCL')]
 const Parts=require('./components'),probe=require('./i2c-probe')
 const resolve=e=>({pad:p.pads.find(p=>p.id===e.pad)})
 const audit=()=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 assert.ok(audit().some(f=>f.rule==='CM-I2C-002'))
 assert.equal(probe.scan({loads,wires},Parts,0,{assumeDefaults:true}).conflicts[0].address,0x70)
 wires.push(wire(1,'A0',1,'VCC'),wire(1,'A2',1,'VCC'))
 assert.ok(!audit().some(f=>f.rule==='CM-I2C-002'))
 assert.equal(probe.scan({loads,wires},Parts,0,{assumeDefaults:true}).devices[1].address,0x75)
 wires.push(wire(1,'A0',1,'GND'))
 assert.equal(probe.scan({loads,wires},Parts,0,{assumeDefaults:true}).devices[1].address,null)
})

test('INA219 separates supply and sense limits using actual wired potentials',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('Adafruit INA219').find(p=>p.libraryElectricalEvidence)
 assert.ok(p)
 const load=w.CircuitMindParts.peripheral(p),pin=name=>p.pads.find(p=>p.label===name).id
 const labels=['VCC','GND','VIN+','VIN-'],ids=labels.map(pin)
 assert.equal(load.electricalEvidence.differentialInputs.positiveId,ids[2])
 assert.match(load.electricalEvidence.fields.senseAbsolute.source,/ti\.com/)
 const values=volts=>{load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:volts[i],reference:'bench'}]))}}
 const wires=ids.map((id,i)=>[{i:0,pad:id},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?{pad:p.pads.find(p=>p.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{},{}]},wires,resolve)).findings
 values([3.3,0,24,23.95]);assert.equal(findings().filter(f=>f.rule.startsWith('CM-SENSE')).length,0)
 values([2.8,0,26.1,25.9])
 assert.ok(findings().some(f=>f.rule==='CM-RAIL-001'))
 assert.ok(findings().some(f=>f.rule==='CM-SENSE-002'))
 values([3.3,0,26,26]);assert.equal(findings().filter(f=>f.rule.startsWith('CM-SENSE')).length,0)
 values([3.3,0,-0.4,0]);assert.ok(findings().some(f=>f.rule==='CM-SENSE-002'))
 values([3.3,0,24,23.95]);load.stressOperating.terminalVoltages[ids[2]].reference='other'
 assert.ok(findings().some(f=>f.rule==='CM-SENSE-001'))
 // The breakout exposes multiple physical connectors with the same roles.
 const alternate=labels.map(label=>p.pads.filter(p=>p.label===label).at(-1).id)
 load.stressOperating={terminalVoltages:Object.fromEntries(alternate.map((id,i)=>[id,{volts:[3.3,0,27,26.9][i],reference:'bench'}]))}
 const alternateWires=alternate.map((id,i)=>[{i:0,pad:id},{i:i+1,pad:'test'}])
 const alternateFindings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{},{}]},alternateWires,resolve)).findings
 assert.ok(alternateFindings().some(f=>f.rule==='CM-SENSE-002'))
 load.electricalEvidence.conflicts=['unresolved'];assert.equal(findings().filter(f=>f.rule.startsWith('CM-SENSE')).length,0)
})

test('ADS1115 manufacturer input limits follow the actual supply and return on every wired channel',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('ADS1115').find(p=>p.libraryElectricalEvidence)
 const load=w.CircuitMindParts.peripheral(p),id=label=>p.pads.find(p=>p.label===label).id
 const ids=['VDD','GND','AIN0','AIN1','AIN2','AIN3'].map(id)
 const circuit={loads:[load],wires:[]}
 const operating=volts=>{
  load.stressOperating={terminalVoltages:Object.fromEntries(ids.map((pin,i)=>[pin,{volts:volts[i],reference:'bench'}]))}
 }
 // Connect each physical terminal to a distinct external endpoint.
 circuit.loads.push({definition:{pads:ids.map(pin=>({id:pin,kind:'passive'}))}})
 const wires=ids.map(pin=>[{i:0,pad:pin},{i:1,pad:pin}])
 const resolve=e=>({pad:circuit.loads[e.i].definition.pads.find(p=>p.id===e.pad)})
 const findings=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,resolve)).findings.filter(f=>/^CM-ADC-00[34]$/.test(f.rule))
 assert.equal(load.electricalEvidence.adcInputs.pinIds.length,4)
 assert.match(load.electricalEvidence.fields.adcInputAbsolute.source,/ti\.com/)
 operating([3.3,0,0,3.3,1.65,2]);assert.equal(findings().length,0)
 operating([3.3,0,3.5,-0.1,3.6,-0.3])
 assert.equal(findings().filter(f=>f.rule==='CM-ADC-003').length,4)
 operating([3.3,0,3.61,-0.31,3.6,-0.3])
 assert.equal(findings().filter(f=>f.rule==='CM-ADC-004').length,2)
 assert.equal(findings().filter(f=>f.rule==='CM-ADC-003').length,2)
 operating([5,0,4.5,0,0,0]);assert.equal(findings().length,0,'actual rail changes the limit')
 load.stressOperating.terminalVoltages[ids[0]].reference='different'
 assert.ok(findings().every(f=>f.severity==='Unknown'))
 load.electricalEvidence.conflicts=['unresolved source'];assert.equal(findings().length,0)
})
function registry(){
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','reference-modules.js','board-pin-evidence.js','board-pullups.js','catalog.js','components.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context)
 return context.window
}

test('pinned PCB pull-ups reach placed profiles and prevent duplicate supporting-part advice',()=>{
 const w=registry(),{resolveDependencies,hasDocumentedI2cPullups}=require('./dependency-rules')
 for(const query of ['BME280','VL53L0X','ADS1115']){
  const p=w.CircuitMindPhysicalLibrary.search(query).find(p=>p.libraryElectricalEvidence?.onboardPullups)
  assert.ok(p,query)
  const e=w.CircuitMindParts.peripheral(p).electricalEvidence
  assert.equal(e.onboardPullups.connections.length,2)
  assert.ok(e.onboardPullups.connections.every(r=>r.resistanceOhm===10000))
  assert.ok(hasDocumentedI2cPullups(e))
  const review=profile=>resolveDependencies({electrical:profile},[]).some(f=>f.kind==='pull-up')
  assert.equal(review(e),false)
  assert.equal(review({...e,onboardPullups:null}),true)
  const incomplete={...e,onboardPullups:{...e.onboardPullups,connections:e.onboardPullups.connections.slice(0,1)}}
  assert.equal(review(incomplete),true)
 }
})

test('Reverse TFT Feather loads only documented GPIO aliases and shared physical nets',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('ESP32-S3 Reverse TFT Feather').find(p=>p.libraryElectricalEvidence)
 assert.ok(p);assert.equal(p.type,'board');assert.equal(p.target,'ESP32-S3')
 const pin=label=>p.pads.find(a=>a.label===label)
 assert.equal(pin('A0').gpio,18);assert.equal(pin('TX').gpio,39);assert.equal(pin('SDA').gpio,3)
 assert.equal(pin('D11').kind,'unknown');assert.equal(pin('D11').gpio,undefined)
 assert.equal(pin('VBAT').kind,'unknown');assert.equal(pin('GND').kind,'ground')
 assert.match(p.libraryElectricalEvidence.fields.controllerGpios.source,/arduino-esp32/)
 const load=w.CircuitMindParts.peripheral(p)
 assert.equal(load.controller,true);assert.equal(load.ports.filter(n=>n===3).length,1)
 assert.ok(p.internal.some(group=>p.pads.filter(a=>a.label==='GND').every(a=>group.includes(a.id))))
 assert.equal(evidenceFor({...p,sourcePinSignature:'other'}),null)
})
test('manufacturer evidence binds only exact source variants and survives placement',()=>{
 const w=registry(),library=w.CircuitMindPhysicalLibrary
 for(const [query,min,max] of [['BME280',3,5],['VL53L0X',3,5],['ADS1115',2,5]]){
  const matches=library.search(query).filter(p=>p.libraryElectricalEvidence)
  assert.equal(matches.length,1)
  const p=matches[0],e=p.libraryElectricalEvidence
  assert.equal(e.fields.operatingVoltage.normalized.minimum,min)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,max)
  assert.equal(e.fields.pinFunctions.value&&Object.keys(e.fields.pinFunctions.value).length,p.pads.length)
  assert.equal(evidenceFor({...p,variant:p.variant+'-other'}),null)
  assert.equal(evidenceFor({...p,sourceReview:'unresolved'}),null)
  assert.equal(evidenceFor({...p,asset:'/assets/parts/other.svg'}),null)
  assert.equal(evidenceFor({...p,sourcePinSignature:'changed'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.slice(1)}),null)
  const load=w.CircuitMindParts.peripheral(p)
  assert.notEqual(load.electricalEvidence,e)
  applyElectricalEvidence(load)
  assert.equal(load.minimumVoltage,min);assert.equal(load.maximumVoltage,max)
  assert.equal(load.absoluteMaximum,undefined)
  load.actualVoltage=max+1
  assert.ok(inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
  load.actualVoltage=max
  assert.ok(!inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
 }
})
test('missing or conflicting operating evidence does not assert an overvoltage',()=>{
 const load={name:'unknown',actualVoltage:9,electricalEvidence:{fields:{operatingVoltage:{source:'guide',confidence:'conflicting',normalized:{maximum:5,unit:'V'}}}}}
 assert.ok(!inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
})
test('default address warnings require shared physical I2C nets and unstrapped addresses',()=>{
 const w=registry(),profile=w.CircuitMindPhysicalLibrary.search('ADS1115').find(p=>p.libraryElectricalEvidence)
 const loads=[w.CircuitMindParts.peripheral(profile),w.CircuitMindParts.peripheral(profile)]
 const pin=label=>profile.pads.find(p=>p.label===label).id
 const wire=label=>[{i:0,pad:pin(label)},{i:1,pad:pin(label)}]
 const resolve=e=>loads[e.i]?.definition.pads.find(p=>p.id===e.pad)?{pad:loads[e.i].definition.pads.find(p=>p.id===e.pad)}:null
 const findings=wires=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 assert.ok(!findings([wire('SDA')]).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(findings([wire('SDA'),wire('SCL')]).some(f=>f.rule==='CM-I2C-002'&&f.severity==='Review'))
 assert.ok(!findings([wire('SDA'),wire('SCL'),wire('ADDR')]).some(f=>f.rule==='CM-I2C-002'))
 const strap=(i)=>[{i,pad:pin('ADDR')},{i,pad:pin('SDA')}]
 assert.ok(findings([wire('SDA'),wire('SCL'),strap(0),strap(1)]).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(!findings([wire('SDA'),wire('SCL'),strap(1)]).some(f=>f.rule==='CM-I2C-002'))
})

test('dual-interface BME280 boards participate only when SPI selection is unwired',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('BME280').find(p=>p.libraryElectricalEvidence)
 const loads=[w.CircuitMindParts.peripheral(p),w.CircuitMindParts.peripheral(p)]
 const pin=label=>p.pads.find(a=>a.label===label).id
 const wire=label=>[{i:0,pad:pin(label)},{i:1,pad:pin(label)}]
 const resolve=e=>{const pad=loads[e.i]?.definition.pads.find(p=>p.id===e.pad);return pad?{pad}:null}
 const findings=wires=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 const bus=[wire('SDI/SDA'),wire('SCK/SCL')]
 assert.ok(findings(bus).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(!findings([...bus,wire('CS')]).some(f=>f.rule==='CM-I2C-002'))
})

test('all reviewed variants expose bound, source-backed profiles and reject identity drift',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary,found=[]
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500})
  // Catalog-level legacy references are intentionally exposed as partial
  // evidence too; this contract counts only exact module-resolver profiles.
  for(const p of page.items)if(p.libraryElectricalEvidence&&w.CircuitMindModuleEvidence?.evidenceFor(p))found.push(p)
  if(offset+500>=page.total)break
 }
 assert.equal(found.length,72)
 assert.equal(new Set(found.map(p=>p.variant)).size,72)
 assert.equal(found.filter(p=>p.libraryElectricalEvidence.status==='verified').length,8)
 for(const p of found){
  const e=p.libraryElectricalEvidence
  if(e.status==='verified'){
   assert.equal(e.verification?.scope,'manufacturer-board-profile')
   assert.equal(e.verification?.reviewed,true)
   assert.equal(e.verification.checks.pinout.result,'verified')
   assert.equal(e.verification.checks.identity.result,'verified')
   assert.ok(Object.values(e.verification.checks).every(check=>['verified','not-applicable'].includes(check.result)&&check.source))
  }else assert.equal(e.status,'partial')
  assert.match(e.source,/^https:\/\/[^\s/]+\//)
  if(e.fields.operatingVoltage)assert.ok(e.fields.operatingVoltage.normalized.minimum<=e.fields.operatingVoltage.normalized.maximum)
  else assert.ok(e.supplyRails.length>0||e.fields.controllerGpios||e.fields.passThrough||e.fields.measurementRange||e.fields.boardSupply)
  assert.equal(Object.keys(e.fields.pinFunctions.value).length,p.pads.length)
  assert.equal(evidenceFor({...p,sourcePinSignature:'changed'}),null)
  assert.equal(evidenceFor({...p,asset:'/assets/parts/wrong.svg'}),null)
  const load=w.CircuitMindParts.peripheral(p)
  applyElectricalEvidence(load)
  if(!e.fields.operatingVoltage)continue
  assert.equal(load.minimumVoltage,e.fields.operatingVoltage.normalized.minimum)
  assert.equal(load.maximumVoltage,e.fields.operatingVoltage.normalized.maximum)
  load.actualVoltage=load.maximumVoltage+0.1
  assert.ok(inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'),p.name)
 }
})

test('unknown addresses and unreviewed address straps cannot create false bus conflicts',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary,probe=require('./i2c-probe'),Parts=require('./components')
 const adc=lib.search('ADS1115').find(p=>p.libraryElectricalEvidence)
 const unknown=lib.search('BMP280').find(p=>p.libraryElectricalEvidence)
 const selectable=lib.search('MCP9808').find(p=>p.libraryElectricalEvidence)
 const loads=[adc,unknown,unknown,selectable].map(p=>w.CircuitMindParts.peripheral(p))
 const pin=(i,label)=>loads[i].definition.pads.find(p=>p.label===label||String(p.label).split('/').includes(label)).id
 const wires=[]
 for(const i of [1,2,3])for(const label of ['SDA','SCL'])wires.push([{i:0,pad:pin(0,label)},{i,pad:pin(i,label)}])
 wires.push([{i:3,pad:pin(3,'A0')},{i:3,pad:pin(3,'VDD')}])
 const result=probe.scan({loads,wires},Parts,0,{assumeDefaults:true})
 assert.equal(result.ok,true)
 assert.deepEqual(result.devices.map(d=>d.address),[0x48,null,null,null])
 assert.equal(result.conflicts.length,0)
 assert.equal(probe.scan({loads,wires},Parts,1,{assumeDefaults:true}).ok,false)
})

test('A4988 logic and motor supplies are checked independently against the wired return',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('Adafruit A4988').find(p=>p.libraryElectricalEvidence)
 assert.ok(p)
 const load=w.CircuitMindParts.peripheral(p),pin=name=>p.pads.find(a=>a.label===name).id
 assert.equal(load.electricalEvidence.fields.operatingVoltage,undefined)
 assert.equal(load.electricalEvidence.supplyRails.length,2)
 const ids=['VDD','VMOTOR','GND'].map(pin)
 load.stressOperating={reference:'bench',terminalVoltages:Object.fromEntries(ids.map((id,i)=>[id,{volts:[3.3,35,0][i],reference:'bench'}]))}
 const wires=ids.map((id,i)=>[{i:0,pad:id},{i:i+1,pad:'test'}])
 const resolve=e=>e.i===0?p.pads.find(a=>a.id===e.pad)&&{pad:p.pads.find(a=>a.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,{},{},{}]},wires,resolve)).findings.filter(f=>f.rule==='CM-RAIL-001')
 assert.equal(findings().length,0)
 load.stressOperating.terminalVoltages[ids[1]].volts=36
 assert.equal(findings().length,1)
 assert.match(findings()[0].message,/8–35/)
 load.stressOperating.terminalVoltages[ids[1]].volts=8
 assert.equal(findings().length,0)
 load.stressOperating.terminalVoltages[ids[2]].reference='other'
 assert.ok(findings().every(f=>f.severity==='Unknown'))
 assert.equal(findings().length,2)
})
test('VL53L0X board shutdown guidance is tied to the physical pin and common return',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('VL53L0X').find(p=>p.libraryElectricalEvidence?.signalGuidance&&p.pads.some(x=>x.label==='XSHUT'))
 assert.ok(p)
 const board=w.CircuitMindParts.peripheral(p),pin=label=>p.pads.find(x=>x.label===label).id
 const input=pin('XSHUT'),ground=pin('GND')
 assert.equal(board.electricalEvidence.signalGuidance[pin('GPIO')].nominalHigh,2.8)
 assert.match(board.electricalEvidence.signalGuidance[input].source,/adafruit-vl53l0x/)
 const source={stressOperating:{terminalVoltages:{out:{volts:5,reference:'bench',logicState:'high'},g:{volts:0,reference:'bench'}}}}
 const wires=[[{i:0,pad:input},{i:1,pad:'out'}],[{i:0,pad:ground},{i:1,pad:'g'}]]
 const resolve=e=>e.i===0?{pad:p.pads.find(x=>x.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,source]},wires,resolve)).findings.filter(f=>f.rule==='CM-BOARD-SIGNAL-001')
 assert.equal(findings().length,0)
 source.stressOperating.terminalVoltages.out.volts=5.1
 assert.equal(findings()[0].severity,'Review')
 source.stressOperating.terminalVoltages.out.volts=2.8
 assert.equal(findings()[0].severity,'Review')
 source.stressOperating.terminalVoltages.g.reference='isolated'
 assert.equal(findings()[0].severity,'Unknown')
})
test('documented breakout pull-ups are checked against the wired ESP32-S3 RTC-domain input',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 const sensor=lib.search('BME280').find(p=>p.libraryElectricalEvidence?.onboardPullups)
 const feather=lib.search('Adafruit ESP32-S3 Reverse TFT Feather').find(p=>p.libraryElectricalEvidence?.digitalInputGuidance)
 assert.ok(sensor&&feather)
 const loads=[sensor,feather].map(p=>w.CircuitMindParts.peripheral(p))
 const pin=(p,label)=>p.pads.find(a=>a.label===label).id
 const [vin,sg,sd]=['VIN','GND','SDI/SDA'].map(x=>pin(sensor,x))
 const [vdd,cg,cd]=['3.3V','GND','SDA'].map(x=>pin(feather,x))
 const guidance=loads[1].electricalEvidence.digitalInputGuidance
 assert.ok(guidance.pinIds.includes(cd));assert.ok(!guidance.pinIds.includes(pin(feather,'SCK')))
 loads[0].stressOperating={terminalVoltages:{[vin]:{volts:5,reference:'bench'},[sg]:{volts:0,reference:'bench'}}}
 loads[1].stressOperating={terminalVoltages:{[vdd]:{volts:3.3,reference:'bench'}}}
 const wires=[[{i:0,pad:sd},{i:1,pad:cd}],[{i:0,pad:sg},{i:1,pad:cg}]]
 const resolve=e=>({pad:[sensor,feather][e.i].pads.find(p=>p.id===e.pad)})
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings.filter(f=>f.rule==='CM-PULLUP-INPUT-001')
 let f=findings();assert.equal(f.length,1);assert.equal(f[0].severity,'Review')
 assert.equal(f[0].calculation.highVolts,5);assert.ok(Math.abs(f[0].calculation.maximumVolts-3.6)<1e-9)
 assert.match(f[0].source,/espressif\.com/)
 loads[0].stressOperating.terminalVoltages[vin].volts=3.6
 assert.equal(findings().length,0)
 loads[0].stressOperating.terminalVoltages[vin].volts=3.61
 assert.equal(findings()[0].severity,'Review')
 loads[1].stressOperating.terminalVoltages[vdd].volts=3.0
 assert.equal(findings()[0].severity,'Unknown')
 loads[1].stressOperating.terminalVoltages[vdd].volts=3.3
 loads[1].stressOperating.powerState='off'
 assert.equal(findings()[0].severity,'Unknown')
 loads[1].stressOperating.powerState='on'
 wires.pop();assert.equal(findings()[0].severity,'Unknown')
})
test('parallel documented pull-ups use conductance and reject missing or conflicting conditions',()=>{
 const check={component:'instance:0',pins:['sda'],powered:true,commonReturn:true,
  guidance:{source:'https://example.org/input',supplyRange:[3,3.6],highMaximumOffset:0.3},
  supply:{volts:3.3,reference:'bench'},ground:{volts:0,reference:'bench'},
  branches:[{ohms:10000,rail:{volts:5,reference:'bench'}},{ohms:20000,rail:{volts:3.3,reference:'bench'}}]}
 const inspect=()=>inspectElectricalSafety({pullupInputChecks:[check]}).findings.filter(f=>f.rule==='CM-PULLUP-INPUT-001')
 const finding=inspect()[0];assert.equal(finding.severity,'Review')
 assert.ok(Math.abs(finding.calculation.highVolts-(5/10000+3.3/20000)/(1/10000+1/20000))<1e-9)
 check.branches[1].rail.reference='isolated';assert.equal(inspect()[0].severity,'Unknown')
 check.branches[1].rail.reference='bench';check.branches[1].ohms=0;assert.equal(inspect()[0].severity,'Unknown')
 check.branches.pop();check.supply.volts=4;assert.equal(inspect()[0].severity,'Unknown')
})

test('EYESPI passthrough documents signals without inventing a supply range',()=>{
 const w=registry(),parts=w.CircuitMindPhysicalLibrary.search('Adafruit EYESPI Breakout Board',{limit:20}).filter(p=>p.libraryElectricalEvidence)
 assert.equal(parts.length,4)
 for(const p of parts){
  const e=p.libraryElectricalEvidence
  assert.equal(e.fields.operatingVoltage,undefined)
  assert.equal(e.supplyRails.length,0)
  assert.match(e.fields.passThrough.condition,/attached display/)
  assert.equal(e.spiSignals[p.pads.find(pin=>pin.label==='MISO').id],'spi-miso-out')
  assert.equal(e.requiredSpiSelects.length,0,'The required select depends on the attached display')
 }
})

test('SPI storage breakout guidance distinguishes input, output and chip select',()=>{
 const lib=registry().CircuitMindPhysicalLibrary
 for(const query of ['Adafruit SPI Flash SD Card','Adafruit SPI FLASH Breakout']){
  const p=lib.search(query).find(p=>p.name===query&&p.libraryElectricalEvidence)
  assert.ok(p,query)
  const e=p.libraryElectricalEvidence,pin=label=>p.pads.find(p=>p.label===label).id
  assert.equal(e.fields.operatingVoltage.normalized.minimum,3)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,5)
  assert.equal(e.spiSignals[pin('MISO_3.3V')],'spi-miso-out')
  assert.equal(e.requiredSpiSelects[0].selectIds[0],pin('SS'))
  assert.equal(evidenceFor({...p,variant:'other'}),null)
 }
})

test('motor, audio and proximity guides preserve separate operating conditions',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary
 const find=q=>lib.search(q).find(p=>p.libraryElectricalEvidence)
 const motor=find('Adafruit DRV8871'),audio=find('MAX98357A I2S 3W Class D Amplifier'),sensor=find('Adafruit APDS-9960')
 assert.ok(motor&&audio&&sensor)
 const me=motor.libraryElectricalEvidence,ae=audio.libraryElectricalEvidence,se=sensor.libraryElectricalEvidence
 assert.equal(me.fields.operatingVoltage,undefined)
 assert.equal(me.supplyRails[0].pinIds.length,2);assert.equal(me.supplyRails[0].groundIds.length,2)
 assert.equal(me.supplyRails[0].minimum,6.5);assert.equal(me.supplyRails[0].maximum,45)
 assert.match(ae.fields.speakerLoad.condition,/Do not connect either speaker terminal to ground/)
 assert.equal(ae.fields.operatingVoltage.normalized.maximum,5.5)
 assert.equal(se.i2cDefaultAddress,0x39)
 assert.equal(evidenceFor({...motor,sourcePinSignature:'changed'}),null)
 const board=w.CircuitMindParts.peripheral(motor)
 const pin=label=>motor.pads.find(p=>p.label===label).id
 const source={stressOperating:{terminalVoltages:{p:{volts:45,reference:'bench'},g:{volts:0,reference:'bench'}}}}
 const wires=[[{i:0,pad:pin('VMOTOR')},{i:1,pad:'p'}],[{i:0,pad:pin('GND')},{i:1,pad:'g'}]]
 const resolve=e=>e.i===0?{pad:motor.pads.find(p=>p.id===e.pad)}:{pad:{kind:'unknown'}}
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[board,source]},wires,resolve)).findings.filter(f=>f.rule==='CM-RAIL-001')
 assert.equal(findings().length,0)
 source.stressOperating.terminalVoltages.p.volts=46
 assert.equal(findings().length,1)
})

test('documented bridge speaker outputs cannot be grounded or shorted on physical Studio nets',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('MAX98357A I2S 3W Class D Amplifier').find(p=>p.libraryElectricalEvidence)
 const load=w.CircuitMindParts.peripheral(p),pin=label=>p.pads.find(q=>q.label===label).id
 const wire=(a,b)=>[{i:0,pad:pin(a)},{i:0,pad:pin(b)}]
 const wires=[],resolve=e=>({pad:p.pads.find(q=>q.id===e.pad)})
 const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load]},wires,resolve)).findings
 const has=rule=>findings().some(f=>f.rule===rule&&f.source===p.libraryElectricalEvidence.source)
 assert.ok(load.electricalEvidence.speakerOutput)
 assert.equal(has('CM-AUDIO-001'),false)
 wires.push(wire('VO+','VO-'))
 assert.equal(has('CM-AUDIO-002'),true)
 wires.push(wire('VO-','GND'))
 assert.equal(has('CM-AUDIO-001'),true)
 wires.shift()
 assert.equal(has('CM-AUDIO-002'),false)
 assert.equal(has('CM-AUDIO-001'),true)
 wires.length=0
 assert.equal(has('CM-AUDIO-001'),false)
 const evidence=load.electricalEvidence
 load.electricalEvidence={...evidence,speakerOutput:{...evidence.speakerOutput,source:null}}
 wires.push(wire('VO+','GND'))
 assert.equal(has('CM-AUDIO-001'),false)
})

test('SHT31 and TSL2591 exact variants expose documented I2C limits and address behavior',()=>{
 const w=registry(),lib=w.CircuitMindPhysicalLibrary,{addressFor}=require('./i2c-probe')
 const sht=lib.search('Adafruit SHT31-D').find(p=>p.variant==='adafruit_42d5b33c5bec07b4d095001feeca45a1_7'&&p.libraryElectricalEvidence)
 const tsl=lib.search('Adafruit TSL2591 High Dynamic Range Digital Light Sensor').find(p=>p.libraryElectricalEvidence)
 assert.ok(sht&&tsl)
 const se=sht.libraryElectricalEvidence,te=tsl.libraryElectricalEvidence
 assert.equal(se.fields.operatingVoltage.normalized.minimum,2.5)
 assert.equal(te.fields.operatingVoltage.normalized.maximum,5)
 const address=(connected,same)=>addressFor(sht.variant,se.i2cDefaultAddress,connected,same,se.addressStraps)
 assert.equal(address(()=>false,()=>false),0x44)
 assert.equal(address(x=>x==='ADDR',(a,b)=>a==='ADDR'&&b==='VIN'),0x45)
 assert.equal(address(x=>x==='ADDR',()=>false),null)
 assert.equal(te.i2cDefaultAddress,0x29)
 assert.equal(evidenceFor({...sht,asset:'/wrong.svg'}),null)
})
