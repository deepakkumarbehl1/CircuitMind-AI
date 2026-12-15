const test = require('node:test')
const assert = require('node:assert/strict')
const {inspectElectricalSafety,studioSafetyTopology} = require('./electrical-safety')
const {encodeWorkspace,decodeWorkspace} = require('./engine')
const {bindDocumentStress} = require('./component-stress')
const {engineeringBom,safetyBomRequirements} = require('./engineering-bom')
const {reviewCircuit,bindSupportingPads}=require('./engineering-review')

test('datasheet support pad binding requires exact part, component value and unambiguous pin identities',()=>{
 const requirement={kind:'decoupling-capacitor',value:'100 nF',classification:'mandatory'}
 const evidence={identity:'MCU-42',source:'Fixture PDF',evidence:[
  {page:1,text:'Part number: MCU-42'},
  {page:6,text:'Connect a 100 nF decoupling capacitor between pins VCC and GND.'},
  {page:7,text:'Connect a 10 nF decoupling capacitor between pins REF and GND.'}
 ]}
 const component={name:'MCU-42',electricalEvidence:evidence}
 const pads=[{id:'p1',label:'VCC'},{id:'p2',label:'GND'},{id:'p3',label:'REF'}]
 const run=(pins=pads)=>bindSupportingPads(component,[requirement],pins)[0]
 assert.deepEqual(run().requiredPads,['p1','p2'])
 assert.equal(run().padPairSource,'Fixture PDF · p. 6')
 assert.equal(run([...pads,{id:'p4',label:'GND'}]).requiredPads,undefined)
 evidence.evidence.push({page:8,text:'Connect a 100 nF decoupling capacitor between pins REF and GND.'})
 assert.equal(run().requiredPads,undefined)
 evidence.evidence.pop()
 evidence.evidence[0].text='Part number: MCU-43'
 assert.equal(run().requiredPads,undefined)
})

test('dependency audit preserves per-instance requirements and verifies wired supporting terminals',()=>{
 const need={id:'decouple',kind:'decoupling-capacitor',classification:'mandatory',scope:'external',
  source:'Fixture',requiredPads:['power','return'],nonpolar:true,value:'100 nF'}
 const loads=[{name:'A',supportingRequirements:[need]},{name:'B',supportingRequirements:[need]}]
 const run=wires=>reviewCircuit({loads,wires},4,studioSafetyTopology({loads},wires,()=>({kind:'passive'})))
 let findings=run([])
 assert.equal(findings.length,2)
 assert.equal(new Set(findings.map(f=>f.requirement.id)).size,2)
 assert.equal(engineeringBom(findings).length,2)
 loads.push({name:'Cap',supportingRole:{kind:need.kind,rating:'100 nF',source:'Cap fixture',pins:['a','b']}})
 const edge=(pad,port)=>[{i:0,pad},{i:2,pad:port}]
 findings=run([edge('power','a'),edge('return','b')])
 assert.deepEqual(findings.map(f=>[f.component,f.severity,f.missing]),[['B','Review',false]])
 loads[2].supportingRole.rating='1000 nF'
 assert.equal(run([edge('power','a'),edge('return','b')]).length,2)
 const {extractSupportingRequirements}=require('./supporting-requirements')
 const scope=extractSupportingRequirements('Onboard 100 nF decoupling capacitor.\nUse an external 10 µH inductor.','Fixture')
 assert.equal(scope.find(r=>r.kind==='inductor').scope,'external')
 const child=(kind,componentProfile)=>({kind,classification:'mandatory',source:'Cycle fixture',componentProfile})
 const cyclic={root:{supportingRequirements:[child('driver','driver')]},
  driver:{supportingRequirements:[child('power','root')]}}
 const chain=reviewCircuit({loads:[{profile:'root'}]},4,undefined,cyclic)
 assert.deepEqual(chain.map(f=>f.kind),['driver','power'])
})

test('MOSFET conduction loss requires the documented on-state drive when declared',()=>{
 const profile={kind:'mosfet',pins:['d','s','g'],onStateGateMagnitudeMin:rating(4),powerWatts:rating(0.5),
  onResistanceOhms:{...rating(0.1),condition:'fixture drive'},gatePositiveVoltageMax:rating(12),
  gateNegativeVoltageMagnitudeMax:rating(12)}
 const load={id:'f',stressRatings:profile,stressOperating:{reference:'r',gateDrivePolarity:'positive',
  rmsCurrentA:3,onResistanceCondition:'fixture drive'}}
 const run=(gate)=>{
  const nets=[['d',10],['s',5],['g',gate]].map(([pin,actualVoltage])=>({
   terminals:[{component:'f',pin}],actualVoltage,reference:'r'
  }))
  return inspectElectricalSafety({loads:[load],nets}).findings.filter(f=>['CM-MOSFET-003','CM-MOSFET-006'].includes(f.rule))
 }
 assert.deepEqual(run(8).map(f=>[f.rule,f.severity]),[['CM-MOSFET-006','Review'],['CM-MOSFET-003','Unknown']])
 assert.deepEqual(run(9).map(f=>[f.rule,f.severity]),[['CM-MOSFET-003','Critical']])
 load.stressOperating.gateDrivePolarity='negative'
 assert.equal(run(1)[0].rule,'CM-MOSFET-003')
 assert.equal(run(undefined)[0].severity,'Unknown')
})

test('MOSFET VGS uses its physical source potential and independent positive and negative limits',()=>{
 const load={id:'f',stressRatings:{kind:'mosfet',pins:['d','s','g'],
  gatePositiveVoltageMax:rating(10),gateNegativeVoltageMagnitudeMax:rating(4)},stressOperating:{reference:'fixture'}}
 const run=(gate,reference='fixture')=>inspectElectricalSafety({loads:[load],
  nets:[['d',18],['s',8],['g',gate]].map(([pin,actualVoltage])=>({
   terminals:[{component:'f',pin}],actualVoltage,reference:pin==='g'?reference:'fixture'
  }))}).findings.find(f=>f.rule==='CM-MOSFET-005')
 assert.equal(run(18),undefined)
 assert.equal(run(18.1).severity,'Critical')
 assert.equal(run(4),undefined)
 assert.equal(run(3.9).severity,'Critical')
 assert.equal(run(18,'isolated').severity,'Unknown')
})

test('transient thermal check uses matching impedance point and initial junction temperature',()=>{
 const profile={kind:'diode',forwardCurrentMaxA:rating(1),reverseVoltageMax:rating(20),junctionMaximumC:rating(100),
  transientImpedanceCPerW:{...rating(5),condition:'pulse fixture and mount'},thermalPulseDurationS:rating(0.01)}
 const operating={forwardCurrentA:1,thermalPulsePowerW:10,initialJunctionC:50,thermalPulseDurationS:0.01,
  thermalPulseCondition:'pulse fixture and mount'}
 const run=overrides=>inspect(profile,-10,{...operating,...overrides})
 assert.deepEqual(run({}),[])
 assert.equal(run({initialJunctionC:51})[0].severity,'Critical')
 assert.equal(run({thermalPulseDurationS:0.02})[0].severity,'Unknown')
 assert.equal(run({thermalPulseCondition:'different mount'})[0].severity,'Unknown')
 assert.equal(run({initialJunctionC:undefined})[0].severity,'Unknown')
})

test('diode checks reverse peaks and matches documented forward surge pulse conditions',()=>{
 const profile={kind:'diode',forwardCurrentMaxA:rating(1),reverseVoltageMax:rating(20),
  surgeCurrentMaxA:{...rating(10),condition:'single pulse fixture'},surgeDurationS:rating(0.01)}
 const operating={forwardCurrentA:1,reversePeakVoltageV:20,surgePeakCurrentA:10,
  surgeDurationS:0.01,surgeCondition:'single pulse fixture'}
 const run=overrides=>inspect(profile,-10,{...operating,...overrides})
 assert.deepEqual(run({}),[])
 assert.deepEqual(run({reversePeakVoltageV:21,surgePeakCurrentA:11}).map(f=>[f.rule,f.severity]),
  [['CM-DIODE-003','Critical'],['CM-DIODE-004','Critical']])
 assert.equal(run({surgeDurationS:0.02})[0].severity,'Unknown')
 assert.equal(run({surgeCondition:'repetitive pulse fixture'})[0].severity,'Unknown')
})

test('resistor current-driven heating uses maximum resistance and documented rating conditions',()=>{
 const profile={kind:'resistor',resistanceOhms:rating(80),toleranceFraction:rating(0.25),
  powerWatts:{...rating(1.5625),condition:'fixture mounting'}}
 const run=(current,condition='fixture mounting',voltage=undefined)=>inspect(profile,voltage,
  {resistorRmsCurrentA:current,resistorPowerCondition:condition})
 assert.deepEqual(run(0.125),[])
 assert.equal(run(0.126)[0].severity,'Critical')
 assert.equal(run(0.126,'different mounting')[0].severity,'Unknown')
 assert.equal(run(undefined)[0].severity,'Unknown')
 assert.equal(run(0.1,'fixture mounting',10)[0].severity,'Critical')
})

test('charging traces only documented closed protection switches and detects an alternate bypass',()=>{
 const pack={kind:'battery',pins:['p','n'],chargeCurrentMaxA:rating(1)}
 const charger={kind:'charger',pins:['p','n'],chargeCurrentMaxA:rating(1.1)}
 const protecting={kind:'protection-switch',pins:['a','b'],pathSource:'Switch fixture'}
 const state={switchState:'closed-bidirectional'}
 const circuit={loads:[{stressRatings:pack,stressOperating:{charging:true}},
  {stressRatings:charger},{stressRatings:protecting,stressOperating:state}]}
 const wire=(i,pad,j,other)=>[{i,pad},{i:j,pad:other}]
 const wires=[wire(0,'p',2,'a'),wire(2,'b',1,'p'),wire(0,'n',1,'n')]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'passive'}))).findings
 const current=()=>audit().find(f=>f.rule==='CM-CHARGE-003').severity
 assert.equal(current(),'Critical')
 state.switchState='conducts-first-to-second'
 assert.equal(current(),'Unknown')
 state.switchState='conducts-second-to-first'
 assert.equal(current(),'Critical')
 state.switchState='open'
 assert.equal(current(),'Unknown')
 state.switchState=undefined
 assert.equal(audit().find(f=>f.rule==='CM-CHARGE-011').severity,'Unknown')
 state.switchState='closed-bidirectional'
 protecting.pathConflict=true
 assert.equal(current(),'Unknown')
 protecting.pathConflict=false
 state.switchState='open'
 circuit.loads.push({stressRatings:{kind:'fuse',pins:['a','b'],pathSource:'Fuse fixture'}})
 wires.push(wire(0,'p',3,'a'),wire(3,'b',1,'p'))
 assert.equal(current(),'Critical')
 assert.equal(audit().find(f=>f.rule==='CM-CHARGE-011').severity,'Critical')
 circuit.loads.pop()
 wires.splice(3)
 circuit.loads.push({stressRatings:{...protecting},stressOperating:{switchState:'conducts-first-to-second'}})
 state.switchState='conducts-second-to-first'
 wires.splice(2,1,wire(0,'n',3,'a'),wire(3,'b',1,'n'))
 assert.equal(current(),'Critical')
 circuit.loads[3].stressOperating.switchState='conducts-second-to-first'
 assert.equal(current(),'Unknown')
})

test('charging audit follows a documented series fuse without assuming unknown or ambiguous paths',()=>{
 const pack={kind:'battery',pins:['p','n'],chemistry:rating('fixture'),chargeMethod:rating('fixture'),seriesCells:rating(2),
  chargeVoltageMax:rating(8),chargeCurrentMaxA:rating(1)}
 const charger={...pack,kind:'charger',chargeCurrentMaxA:rating(1.1)}
 const fuse={kind:'fuse',pins:['a','b'],pathSource:'Series fuse fixture'}
 const circuit={loads:[{stressRatings:pack,stressOperating:{charging:true}},{stressRatings:charger},{stressRatings:fuse}]}
 const wire=(i,pad,j,other)=>[{i,pad},{i:j,pad:other}]
 const wires=[wire(0,'p',2,'a'),wire(2,'b',1,'p'),wire(0,'n',1,'n')]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'passive'}))).findings
 const current=()=>audit().find(f=>f.rule==='CM-CHARGE-003')
 assert.equal(current().severity,'Critical')
 fuse.pathConflict=true
 assert.equal(current().severity,'Unknown')
 fuse.pathConflict=false
 circuit.loads.push({stressRatings:charger})
 wires.push(wire(2,'b',3,'p'),wire(0,'n',3,'n'))
 assert.equal(current().severity,'Unknown')
 circuit.loads.pop()
 wires.splice(3)
 circuit.loads[1].stressRatings={...charger,pins:['n','p']}
 assert.equal(audit().find(f=>f.rule==='CM-CHARGE-004').severity,'Critical')
 circuit.loads[1].stressRatings=charger
 circuit.loads.push({stressRatings:{...fuse}})
 wires.splice(2,1,wire(0,'n',3,'a'),wire(3,'b',1,'n'))
 assert.equal(current().severity,'Critical')
 circuit.loads[3].stressRatings.pathConflict=true
 assert.equal(current().severity,'Unknown')
 circuit.loads[3].stressRatings.pathConflict=false
 wires.push(wire(2,'b',3,'b'))
 assert.equal(audit().find(f=>f.rule==='CM-CHARGE-010').severity,'Critical')
 assert.equal(current().severity,'Unknown')
})

test('PWM timer audit finds conflicting rates only within the same controller timer',()=>{
 const control={
  stressOperating:{pinFunctions:{a:['pwm'],b:['pwm']},pinFrequencyHz:{a:1000,b:2000}},
  stressRatings:{pinCapabilities:{
   a:{source:'Timer fixture',allowed:['pwm'],pwmTimer:'T0',pwmChannel:'C0'},
   b:{source:'Timer fixture',allowed:['pwm'],pwmTimer:'T0',pwmChannel:'C1'}},
  pinLimits:{a:{pwmMaximumHz:rating(3000)},b:{pwmMaximumHz:rating(3000)}}}
 }
 const circuit={loads:[control,{},{},{stressOperating:{pinFunctions:{a:['pwm']},pinFrequencyHz:{a:500}},
  stressRatings:{pinCapabilities:{a:{...control.stressRatings.pinCapabilities.a}},pinLimits:{a:{pwmMaximumHz:rating(3000)}}}},{}]}
 const wires=[[{i:0,pad:'a'},{i:1,pad:'p'}],[{i:0,pad:'b'},{i:2,pad:'p'}],[{i:3,pad:'a'},{i:4,pad:'p'}]]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'gpio'}))).findings
 assert.deepEqual(audit().map(f=>[f.rule,f.affected]),[['CM-PWM-003',['instance:0']]])
 control.stressOperating.pinFrequencyHz.b=1000
 assert.deepEqual(audit(),[])
 control.stressRatings.pinCapabilities.b.pwmChannel='C0'
 assert.equal(audit()[0].rule,'CM-PWM-002')
 delete control.stressOperating.pinFrequencyHz.b
 assert.ok(audit().some(f=>f.rule==='CM-PWM-003'&&f.severity==='Unknown'))
})

test('SPI clock and PWM frequency checks require documented limits and match boundary rates',()=>{
 const make=(mode,pinLimits={})=>({
  stressOperating:{pinFunctions:{p:[mode]},pinFrequencyHz:{p:1000}},
  stressRatings:{pinCapabilities:{p:{source:'Fixture',allowed:[mode]}},pinLimits:{p:pinLimits}}
 })
 const clock=make('spi-sck-out'), receiver=make('spi-sck-in',{spiClockMaximumHz:rating(1000)})
 const pwm=make('pwm',{pwmMaximumHz:rating(1000)})
 const circuit={loads:[clock,receiver,pwm,{}]}
 const wires=[[{i:0,pad:'p'},{i:1,pad:'p'}],[{i:2,pad:'p'},{i:3,pad:'p'}]]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'gpio'}))).findings
 assert.deepEqual(audit(),[])
 clock.stressOperating.pinFrequencyHz.p=1001
 pwm.stressOperating.pinFrequencyHz.p=1001
 assert.deepEqual(audit().map(f=>[f.rule,f.severity]),[['CM-SPI-006','Critical'],['CM-PWM-001','Critical']])
 receiver.stressRatings.pinLimits.p.spiClockMaximumHz.conflict=true
 delete pwm.stressOperating.pinFrequencyHz.p
 assert.deepEqual(audit().map(f=>f.severity),['Unknown','Unknown'])
})

test('declared wired UART and SPI roles catch TX contention and missing or crossed chip-select',()=>{
 const parts=['uart-tx','uart-tx','spi-cs-in','spi-sck-out'].map(role=>({
  stressOperating:{pinFunctions:{p:[role]}},
  stressRatings:{pinCapabilities:{p:{source:'Fixture',allowed:[role,'uart-rx','spi-cs-out']}}}
 }))
 const edge=(a,b)=>[{i:a,pad:'p'},{i:b,pad:'p'}]
 const audit=edges=>inspectElectricalSafety(studioSafetyTopology({loads:parts},edges,()=>({kind:'gpio'})))
  .findings.filter(f=>/^CM-(UART|SPI)-/.test(f.rule)).map(f=>[f.rule,f.severity])
 assert.deepEqual(audit([edge(0,1)]),[['CM-UART-002','Critical'],['CM-SPI-004','Critical'],['CM-SPI-004','Unknown']])
 assert.ok(audit([edge(0,1),edge(2,3)]).some(([rule])=>rule==='CM-SPI-002'))
 parts[1].stressOperating.pinFunctions.p=['uart-rx']
 parts[3].stressOperating.pinFunctions.p=['spi-cs-out']
 assert.deepEqual(audit([edge(0,1),edge(2,3)]),[])
})

test('wired pin assignments check unsupported functions, simultaneous mux use and boot sensitivity',()=>{
 const capabilities={source:'Variant fixture',allowed:['gpio-in','adc'],bootSensitive:true}
 const controller={stressRatings:{pinCapabilities:{P:capabilities}},stressOperating:{pinFunctions:{P:['gpio-in','adc','pwm']}}}
 const circuit={loads:[{}],...controller}
 const wires=[[{i:-1,pad:'P'},{i:0,pad:'signal'}]]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'gpio'}))).findings
 assert.deepEqual(audit().map(f=>f.rule),['CM-MUX-001','CM-MUX-002','CM-MUX-003'])
 controller.stressOperating.pinFunctions.P=['gpio-in','adc']
 capabilities.concurrent=[['gpio-in','adc']]
 assert.deepEqual(audit().map(f=>f.rule),['CM-MUX-003'])
 capabilities.conflict=true
 assert.deepEqual(audit().map(f=>[f.rule,f.severity]),[['CM-MUX-001','Unknown']])
})

test('unpowered receiver uses only the documented power-off limit on its wired net',()=>{
 const source={stressOperating:{terminalVoltages:{out:{volts:3.3,reference:'return'}}}}
 const receiver={stressRatings:{inputLimits:{in:rating(3.3)},pinLimits:{in:{unpoweredMaximum:rating(0.3)}}},
  stressOperating:{powerState:'off'}}
 const circuit={loads:[source,receiver]}
 const wires=[[{i:0,pad:'out'},{i:1,pad:'in'}]]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'passive'}))).findings
 assert.deepEqual(audit().map(f=>[f.rule,f.severity]),[['CM-SEQUENCE-001','Critical']])
 source.stressOperating.terminalVoltages.out.volts=0.3
 assert.deepEqual(audit(),[])
 receiver.stressRatings.pinLimits.in.unpoweredMaximum.conflict=true
 assert.equal(audit()[0].severity,'Unknown')
 receiver.stressOperating.powerState='on'
 assert.deepEqual(audit(),[])
 receiver.stressOperating.powerState=undefined
 assert.equal(audit()[0].severity,'Unknown')
})

test('wired ADC and logic limits distinguish equality, incompatible levels and unknown states',()=>{
 const circuit={loads:[
  {stressOperating:{terminalVoltages:{out:{volts:2,reference:'g',logicState:'high'}}}},
  {stressRatings:{pinLimits:{in:{
   adcMinimum:rating(0),adcMaximum:rating(2),logicHighMinimum:rating(2),logicLowMaximum:rating(0.8)
  }}}}
 ]}
 const voltage=circuit.loads[0].stressOperating.terminalVoltages.out
 const wires=[[{i:0,pad:'out'},{i:1,pad:'in'}]]
 const audit=(edges=wires)=>inspectElectricalSafety(studioSafetyTopology(circuit,edges,()=>({kind:'passive'}))).findings
 assert.deepEqual(audit(),[])
 voltage.volts=1.9
 assert.equal(audit()[0].rule,'CM-LOGIC-001')
 voltage.volts=2.1
 assert.equal(audit()[0].rule,'CM-ADC-002')
 voltage.volts=1
 voltage.logicState='low'
 assert.equal(audit()[0].rule,'CM-LOGIC-002')
 delete voltage.logicState
 assert.equal(audit()[0].severity,'Unknown')
 assert.ok(audit([]).some(f=>f.rule==='CM-ADC-002'&&f.severity==='Unknown'))
})

test('missing-component BOM includes confirmed pack-specific protection gaps only', () => {
 const makePack=(id,protectionStatus,source='Pack manual p. 6')=>({
  id,stressRatings:{kind:'battery',externalProtection:{value:'required',source}},
  stressOperating:{protectionStatus}
 })
 const loads=[makePack('pack-a','absent'),makePack('pack-b','absent'),
  makePack('pack-c','present'),makePack('pack-d','absent',null)]
 const audit=()=>inspectElectricalSafety({loads}).findings
 const bom=()=>engineeringBom(safetyBomRequirements(audit()))
 assert.deepEqual(bom().map(item=>[item.kind,item.affected,item.source]),[
  ['battery-protection',['pack-a'],'Pack manual p. 6'],
  ['battery-protection',['pack-b'],'Pack manual p. 6']
 ])
 loads[0].stressOperating.protectionStatus='present'
 assert.deepEqual(bom().map(item=>item.affected),[['pack-b']])
 assert.equal(audit().find(item=>item.affected.includes('pack-a')).severity,'Unknown')
})

test('document stress binding requires exact part identity, explicit units and consistent page evidence', () => {
 const load={name:'D42',stressRatings:{kind:'diode'},electricalEvidence:{
  identity:'D42',source:'Fixture PDF',evidence:[
   {page:1,text:'Part number: D42'},
   {page:3,text:'Maximum continuous forward current: 2 A'},
   {page:3,text:'Maximum DC reverse voltage: 20 V at 25 C'}
  ]
 }}
 assert.deepEqual(bindDocumentStress(load).forwardCurrentMaxA,{value:2,source:'Fixture PDF · p. 3',conflict:false})
 assert.equal(bindDocumentStress(load).reverseVoltageMax,undefined)
 load.electricalEvidence.evidence.push({page:4,text:'Maximum continuous forward current: 3 A'})
 assert.equal(bindDocumentStress(load).forwardCurrentMaxA.conflict,true)
 load.electricalEvidence.evidence[0].text='Part number: D43'
 assert.equal(bindDocumentStress(load).forwardCurrentMaxA,undefined)
})

test('Studio physical wire chains propagate operating evidence and quarantine conflicting potentials', () => {
 const circuit={loads:[
  {stressOperating:{terminalVoltages:{out:{volts:6,reference:'r'},gnd:{volts:0,reference:'r'}}}},
  {},
  {stressRatings:{kind:'capacitor',pins:['a','b'],voltageMax:rating(5)},stressOperating:{reference:'r'}}
 ]}
 const node=(i,pad)=>({i,pad})
 const edges=[[node(0,'out'),node(1,'tap')],[node(1,'tap'),node(2,'a')],[node(0,'gnd'),node(2,'b')]]
 const audit=()=>inspectElectricalSafety(studioSafetyTopology(circuit,edges,()=>({kind:'passive'})))
 assert.equal(audit().findings[0].severity,'Critical')
 const reloaded=decodeWorkspace(encodeWorkspace({circuit,edges}))
 const restored=inspectElectricalSafety(studioSafetyTopology(reloaded.circuit,reloaded.edges,()=>({kind:'passive'})))
 assert.deepEqual(restored.findings,audit().findings)
 circuit.loads[1].stressOperating={terminalVoltages:{tap:{volts:4,reference:'r'}}}
 assert.equal(audit().findings[0].severity,'Unknown')
})

const rating = value => ({value, source:'Synthetic regression fixture'})
function inspectPair(kind, local, peerKind, peer, operating, connected = true) {
 const loads = [
  {id:'load', stressRatings:{kind, pins:['+','-'], ...local}, stressOperating:operating},
  {id:'peer', stressRatings:{kind:peerKind, pins:['+','-'], ...peer}}
 ]
 const nets = ['+','-'].map(pin => ({terminals:[{component:'load',pin},
  ...(connected ? [{component:'peer',pin}] : [])]}))
 return inspectElectricalSafety({loads,nets}).findings
}

test('fuse checks continuous load, opening voltage and interrupt capacity independently', () => {
 const profile = {kind:'fuse', continuousCurrentMaxA:rating(2), voltageMax:rating(32), interruptCurrentMaxA:rating(100)}
 const operating = {continuousCurrentA:2,openCircuitVoltage:32,prospectiveFaultCurrentA:100}
 assert.deepEqual(inspect(profile,0,operating),[])
 assert.equal(inspect(profile,0,{...operating,prospectiveFaultCurrentA:101})[0].rule,'CM-FUSE-003')
 assert.equal(inspect(profile,0,{...operating,openCircuitVoltage:undefined})[0].severity,'Unknown')
})

test('fuse interrupt check uses the conservative documented fault-loop bound',()=>{
 const profile={kind:'fuse',interruptCurrentMaxA:rating(100)}
 const bounds={faultVoltageUpperV:10,faultLoopResistanceLowerOhms:0.1,faultBoundsSource:'Fault loop fixture'}
 const run=operating=>inspect(profile,0,operating).find(f=>f.rule==='CM-FUSE-003')
 assert.equal(run(bounds),undefined)
 assert.equal(run({...bounds,faultLoopResistanceLowerOhms:0.05,prospectiveFaultCurrentA:80}).severity,'Critical')
 assert.equal(run({...bounds,prospectiveFaultCurrentA:101}).severity,'Critical')
 assert.equal(run({...bounds,faultLoopResistanceLowerOhms:0}).severity,'Unknown')
 assert.equal(run({...bounds,faultBoundsSource:''}).severity,'Unknown')
})

test('fuse clearing time requires a matching fault point and documented downstream withstand', () => {
 const point='DC fault fixture'
 const profile={kind:'fuse',clearingTestCurrentA:rating(80),
  clearingTimeMaxS:{...rating(0.1),condition:point},
  downstreamWithstandTimeS:{...rating(0.1),condition:point}}
 const run=(current,maximum=0.1)=>inspect({...profile,clearingTimeMaxS:{...rating(maximum),condition:point}},0,
  {prospectiveFaultCurrentA:current,clearingCondition:point}).find(f=>f.rule==='CM-FUSE-004')
 assert.equal(run(80),undefined)
 assert.equal(run(80,0.11).severity,'Critical')
 assert.equal(run(81).severity,'Unknown')
})

test('Studio fuse checks distinguish a physical bypass, parallel paths and an unmapped terminal', () => {
 const ratingProfile={kind:'fuse',pins:['a','b']}
 const circuit={loads:[{stressRatings:ratingProfile},{stressRatings:ratingProfile}]}
 const a={i:0,pad:'a'}, b={i:0,pad:'b'}, c={i:1,pad:'a'}, d={i:1,pad:'b'}
 const check=edges=>inspectElectricalSafety(studioSafetyTopology(circuit,edges,()=>({kind:'passive'}))).findings
 const parallel=check([[a,c],[b,d]])
 assert.equal(parallel.filter(f=>f.rule==='CM-FUSE-006').length,2)
 assert.equal(parallel.some(f=>f.rule==='CM-FUSE-005'),false)
 const bypass=check([[a,c],[b,d],[a,b]])
 assert.equal(bypass.filter(f=>f.rule==='CM-FUSE-005' && f.severity==='Critical').length,2)
 assert.equal(check([[a,c]]).filter(f=>f.rule==='CM-FUSE-005' && f.severity==='Unknown').length,2)
})

test('MOSFET SOA comparison requires matching voltage, pulse duration and conditions', () => {
 const condition='single pulse fixture'
 const profile={kind:'mosfet',soaDrainVoltage:rating(20),soaPulseDurationS:rating(0.01),
  soaCurrentMaxA:{...rating(2),condition}}
 const run=overrides=>inspect(profile,0,{pulseDrainVoltage:20,pulseDurationS:0.01,
  pulseDrainCurrentA:2,soaCondition:condition,...overrides}).find(f=>f.rule==='CM-MOSFET-004')
 assert.equal(run({}),undefined)
 assert.equal(run({pulseDrainCurrentA:2.1}).severity,'Critical')
 assert.equal(run({pulseDrainVoltage:19}).severity,'Unknown')
 assert.equal(run({soaCondition:'different fixture'}).severity,'Unknown')
})

test('motor compares startup and stall against the wired driver and its pulse duration', () => {
 const driver = {continuousCurrentMaxA:rating(1),peakCurrentMaxA:rating(2),peakDurationMaxS:rating(0.1)}
 const operating = {runningCurrentA:1,startupCurrentA:2,startupDurationS:0.1,stallCurrentA:1.5,stallDurationS:0.2}
 const run = (state, connected = true) => inspectPair('motor',{},'motor-driver',driver,state,connected)
 assert.deepEqual(run(operating).map(f=>f.rule),['CM-MOTOR-003'])
 assert.deepEqual(run({...operating,stallCurrentA:1}),[])
 assert.ok(run(operating,false).every(f=>f.severity==='Unknown'))
 assert.equal(run({...operating,startupDurationS:undefined}).find(f=>f.rule==='CM-MOTOR-002').severity,'Unknown')
 const conditional={...driver,peakCurrentMaxA:{...rating(2),condition:'specified board and pulse duty'},
  peakDurationMaxS:{...rating(0.1),condition:'specified board and pulse duty'}}
 const check=state=>inspectPair('motor',{},'motor-driver',conditional,state)
 assert.equal(check(operating).find(f=>f.rule==='CM-MOTOR-002').severity,'Unknown')
 assert.equal(check({...operating,driverCondition:'specified board and pulse duty'}).some(f=>f.rule==='CM-MOTOR-002'),false)
 assert.equal(check({...operating,driverCondition:'specified board and pulse duty',startupCurrentA:2.1})
  .find(f=>f.rule==='CM-MOTOR-002').severity,'Critical')
 const voltage=(volts)=>inspect({kind:'motor',motorOperatingVoltageMax:rating(6)},volts,operating)
  .find(f=>f.rule==='CM-MOTOR-004')
 assert.equal(voltage(-6),undefined)
 assert.equal(voltage(-6.1).severity,'Critical')
 assert.equal(voltage(undefined).severity,'Unknown')
})

test('charging compares verified pack and connected charger fields and retains conflicts', () => {
 const profile = {chemistry:rating('fixture chemistry'),chargeMethod:rating('fixture method'),seriesCells:rating(2),
  chargeVoltageMax:rating(8),chargeCurrentMaxA:rating(1)}
 const run = charger => inspectPair('battery',profile,'charger',charger,{charging:true})
 assert.deepEqual(run(profile),[])
 assert.equal(run({...profile,chargeCurrentMaxA:rating(1.1)})[0].rule,'CM-CHARGE-003')
 assert.equal(run({...profile,seriesCells:rating(3)})[0].severity,'Critical')
 assert.equal(run({...profile,chemistry:{...profile.chemistry,conflict:true}})[0].severity,'Unknown')
 const reversed=inspectPair('battery',profile,'charger',{...profile,pins:['-','+']},{charging:true})
 assert.equal(reversed.find(f=>f.rule==='CM-CHARGE-004').severity,'Critical')
})

test('charging checks lower regulation bound and only lists confirmed missing balancing',()=>{
 const pack={chemistry:rating('fixture chemistry'),chargeMethod:rating('fixture method'),seriesCells:rating(2),
  chargeVoltageMin:rating(7.9),chargeVoltageMax:rating(8),chargeCurrentMaxA:rating(1),
  balancingRequirement:rating('required')}
 const check=(charger,status)=>inspectPair('battery',pack,'charger',charger,{charging:true,balancingStatus:status})
 assert.deepEqual(check(pack,'present').map(f=>[f.rule,f.severity]),[['CM-CHARGE-006','Unknown']])
 const low={...pack,chargeVoltageMin:rating(7.8)}
 assert.deepEqual(check(low,'absent').map(f=>[f.rule,f.severity]),[['CM-CHARGE-005','Review'],['CM-CHARGE-006','Critical']])
 assert.deepEqual(engineeringBom(safetyBomRequirements(check(low,'absent'))).map(x=>x.kind),['cell-balancing'])
 assert.equal(check({...pack,chargeVoltageMin:rating(8.1)},'present')[0].severity,'Unknown')
})

test('balancing audit detects swapped ordered taps, bridged cell taps and incomplete wiring',()=>{
 const pack={kind:'battery',seriesCells:rating(2),balancingRequirement:rating('required'),
  balanceTaps:{source:'Pack fixture',byPad:{p0:0,p1:1,p2:2}}}
 const balancer={kind:'balancer',seriesCells:rating(2),balanceTaps:{source:'Balancer fixture',byPad:{t0:0,t1:1,t2:2}}}
 const circuit={loads:[{stressRatings:pack,stressOperating:{charging:true,balancingStatus:'present'}},{stressRatings:balancer}]}
 const edge=(a,b)=>[{i:0,pad:'p'+a},{i:1,pad:'t'+b}]
 const check=wires=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'passive'})))
  .findings.filter(f=>f.rule==='CM-CHARGE-007')
 assert.deepEqual(check([edge(0,0),edge(1,1),edge(2,2)]),[])
 assert.equal(check([edge(0,0),edge(1,2),edge(2,1)])[0].severity,'Critical')
 assert.equal(check([edge(0,0),edge(1,1),edge(2,1)])[0].severity,'Critical')
 assert.equal(check([edge(0,0),edge(1,1)])[0].severity,'Unknown')
})

test('correctly wired balancing compares individual cell voltages, threshold and current evidence',()=>{
 const pack={kind:'battery',seriesCells:rating(2),balancingRequirement:rating('required'),
  cellVoltageMax:rating(4),balanceCurrentMaxA:rating(0.2),balanceTaps:{source:'Pack fixture',byPad:{p0:0,p1:1,p2:2}}}
 const balancer={kind:'balancer',seriesCells:rating(2),balanceActivationVoltageMax:rating(4),
  balanceOutputCurrentMaxA:rating(0.2),balanceTaps:{source:'Balancer fixture',byPad:{t0:0,t1:1,t2:2}}}
 const readings={p0:{volts:0,reference:'r'},p1:{volts:4,reference:'r'},p2:{volts:8,reference:'r'}}
 const circuit={loads:[{stressRatings:pack,stressOperating:{charging:true,terminalVoltages:readings}},{stressRatings:balancer}]}
 const wires=[0,1,2].map(index=>[{i:0,pad:'p'+index},{i:1,pad:'t'+index}])
 const check=()=>inspectElectricalSafety(studioSafetyTopology(circuit,wires,()=>({kind:'passive'}))).findings
  .filter(f=>['CM-CHARGE-006','CM-CHARGE-008','CM-CHARGE-009'].includes(f.rule))
 assert.deepEqual(check(),[])
 readings.p1.volts=4.1 // Pack voltage remains 8 V.
 assert.deepEqual(check().map(f=>[f.rule,f.severity]),[['CM-CHARGE-009','Critical']])
 readings.p1.reference='floating'
 balancer.balanceActivationVoltageMax=rating(4.1)
 balancer.balanceOutputCurrentMaxA={...rating(0.2),conflict:true}
 assert.deepEqual(check().map(f=>[f.rule,f.severity]),[
  ['CM-CHARGE-006','Critical'],['CM-CHARGE-008','Unknown'],['CM-CHARGE-009','Unknown'],['CM-CHARGE-009','Unknown']
 ])
})
function inspect(profile, voltage, operating = {}) {
 const load = {id:'part', stressRatings:{pins:['a','b'], ...profile},
  stressOperating:{reference:'return', ...operating}}
 const nets = ['a','b'].map((pin, index) => ({
  actualVoltage:index ? 0 : voltage, reference:'return', terminals:[{component:'part', pin}]
 }))
 return inspectElectricalSafety({loads:[load], nets}).findings
}

test('resistor stress uses minimum resistance, accepts equality and retains unknown conflicts', () => {
 const profile = {kind:'resistor', resistanceOhms:rating(100), toleranceFraction:rating(0.2), powerWatts:rating(0.2)}
 assert.deepEqual(inspect(profile, 4), [])
 assert.equal(inspect(profile, 4.01)[0].severity, 'Critical')
 assert.equal(inspect({...profile, resistanceOhms:{...rating(100), conflict:true}}, 4)[0].severity, 'Unknown')
 assert.equal(inspect(profile, undefined)[0].severity, 'Unknown')
})

test('capacitor and diode check voltage across their own physical terminals', () => {
 const cap = {kind:'capacitor', voltageMax:rating(5), polarized:true}
 assert.deepEqual(inspect(cap, 5), [])
 assert.equal(inspect(cap, -6).length, 2)
 const diode = {kind:'diode', forwardCurrentMaxA:rating(1), reverseVoltageMax:rating(20)}
 assert.deepEqual(inspect(diode, -20, {forwardCurrentA:1}), [])
 assert.equal(inspect(diode, -21, {forwardCurrentA:1.1}).filter(item => item.severity === 'Critical').length, 2)
})

test('capacitor excursion catches a peak above rating or reverse bias despite an in-range DC point',()=>{
 const cap={kind:'capacitor',voltageMax:rating(5),polarized:true}
 assert.deepEqual(inspect(cap,4,{positiveExcursionV:1,negativeExcursionV:4}),[])
 const excessive=inspect(cap,4,{positiveExcursionV:1.1,negativeExcursionV:4.1})
 assert.deepEqual(excessive.map(f=>[f.rule,f.severity]),[
  ['CM-CAPACITOR-003','Critical'],['CM-CAPACITOR-004','Critical']
 ])
 assert.equal(inspect(cap,4,{positiveExcursionV:1})[0].severity,'Unknown')
 assert.equal(inspect({...cap,polarized:false},4,{positiveExcursionV:0,negativeExcursionV:9.1})[0].severity,'Critical')
})

test('decoupling capacitor sizing uses explicit transient evidence',()=>{
 const cap={kind:'capacitor',voltageMax:rating(10),capacitanceF:rating(1.1e-6)}
 assert.deepEqual(inspect(cap,5,{decouplingTransientCurrentA:.1,decouplingTransientDurationS:10e-6,decouplingAllowedRippleV:1}),[])
 const insufficient=inspect({...cap,capacitanceF:rating(0.5e-6)},5,{decouplingTransientCurrentA:.1,decouplingTransientDurationS:10e-6,decouplingAllowedRippleV:1})
 assert.equal(insufficient[0].rule,'CM-CAPACITOR-005');assert.equal(insufficient[0].severity,'Critical');assert.ok(Math.abs(insufficient[0].calculation.requiredCapacitanceF-1e-6)<1e-15)
 assert.equal(inspect(cap,5,{decouplingTransientCurrentA:.1,decouplingAllowedRippleV:1})[0].severity,'Unknown')
})

test('MOSFET conduction and thermal checks require matching documented conditions', () => {
 const profile = {kind:'mosfet', drainVoltageMax:rating(30), drainCurrentMaxA:rating(5),
  onResistanceOhms:{...rating(0.1), condition:'10 V gate'}, powerWatts:rating(1),
  thermalResistanceCPerW:{...rating(20), condition:'test board'}, junctionMaximumC:rating(100)}
 const operating = {drainCurrentA:4, rmsCurrentA:4, onResistanceCondition:'10 V gate',
  ambientC:60, totalDissipationW:3, thermalCondition:'test board'}
 const findings = inspect(profile, 10, operating)
 assert.equal(findings.find(item => item.rule === 'CM-MOSFET-003').severity, 'Critical')
 assert.equal(findings.find(item => item.rule === 'CM-THERMAL-001').severity, 'Critical')
 assert.equal(inspect(profile, 10, {...operating, thermalCondition:'different board'})
  .find(item => item.rule === 'CM-THERMAL-001').severity, 'Unknown')
})

test('removing one short preserves an independent driven-output finding and wire', () => {
 const short = {terminals:[{component:'supply', role:'power-source'}, {component:'ground', role:'ground'}]}
 const conflict = {terminals:[{component:'out-a', role:'output'}, {component:'out-b', role:'output'}]}
 const before = {nets:[short, conflict]}
 const after = {nets:before.nets.filter(net => net !== short)}
 assert.equal(inspectElectricalSafety(before).findings.some(f => f.rule === 'CM-POWER-002'), true)
 assert.deepEqual(inspectElectricalSafety(after).findings.map(f => f.rule), ['CM-SIGNAL-001'])
 assert.equal(after.nets[0], before.nets[1])
})
