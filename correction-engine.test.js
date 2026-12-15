const test=require('node:test'),assert=require('node:assert/strict'),{calculateDivider,calculateBiasResistor,planVoltageDivider,applyCorrection,qualifyDivider}=require('./correction-engine')
const evidence={source:'Synthetic operating limits fixture',unidirectional:true,sequenceSafe:true,
 highMin:4.8,highMax:5.2,lowMax:0.3,inputMin:-0.1,inputMax:3.3,vih:2,vil:0.8,
 driveA:0.002,sourceOhms:30,leakageA:1e-6,capacitanceF:20e-12,
 riseS:1e-6,tolerance:0.01,watts:0.125}
test('calculates safe nominal divider values',()=>{const v=calculateDivider(5,3.3);assert.equal(v.rTop,10000);assert.ok(v.actualVolts<=3.3)})
test('calculates an evidence-backed pull-up or pull-down resistance interval',()=>{const v=calculateBiasResistor({supplyVolts:3.3,highMinVolts:2.4,lowMaxVolts:.4,leakageA:50e-6,sinkCurrentA:4e-3});assert.ok(v.minimumOhms<v.nominalOhms&&v.nominalOhms<v.maximumOhms);assert.equal(v.calculation.method,'open-drain bias interval');assert.equal(calculateBiasResistor({supplyVolts:3.3,highMinVolts:2.4,lowMaxVolts:.4,leakageA:undefined,sinkCurrentA:4e-3}),null)})
test('rejects incomplete topology',()=>{assert.equal(planVoltageDivider({},{}).status,'insufficient-evidence')})
test('approved correction connects the target to the midpoint and preserves an unrelated wire', () => {
 const source={i:-1,pad:'S'}, target={i:0,pad:'T'}, ground={i:-1,pad:'G'}
 const unrelated=[{i:0,pad:'A'},{i:-1,pad:'B'}]
 const circuit={loads:[{}],wires:[[source,target],unrelated]}
 const plan={...planVoltageDivider(circuit,{source,target,ground,evidence}),approved:true}
 const before=structuredClone(circuit)
 const parts={peripheral:x=>({...x}),connect:(c,a,b)=>c.wires.push([a,b])}
 assert.throws(()=>applyCorrection(circuit,plan,{...parts,connect:()=>false}),/incomplete/)
 assert.deepEqual(circuit,before)
 assert.throws(()=>applyCorrection(circuit,plan,{...parts,edges:c=>c.loads.length>1?[...c.wires,[source,target]]:c.wires}),/still exists/)
 assert.deepEqual(circuit,before)
 const stale=structuredClone(circuit)
 stale.wires.push([{i:1,pad:'x'},{i:2,pad:'y'}])
 assert.throws(()=>applyCorrection(stale,plan,parts),/changed/)
 const shared=structuredClone(circuit)
 shared.wires.push([target,{i:0,pad:'other'}])
 assert.equal(planVoltageDivider(shared,{source,target,ground,evidence}).status,'insufficient-evidence')
 assert.equal(planVoltageDivider(circuit,{source,target,ground}).status,'insufficient-evidence')
 const result=applyCorrection(circuit,plan,parts)
 assert.deepEqual(result.before,before)
 assert.deepEqual(circuit.wires[0],unrelated)
 assert.deepEqual(circuit.wires.at(-1),[{i:result.inserted[0],pad:'P2'},target])
 assert.equal(circuit.wires.length,5)
})

test('qualifies tolerances, logic thresholds, loading, drive, timing and sequencing',()=>{
 const result=qualifyDivider(evidence)
 assert.ok(result.minimumHigh>=evidence.vih && result.maximumHigh<=evidence.inputMax)
 for(const limits of [{sequenceSafe:false},{unidirectional:false},{highMin:undefined},{vih:3.29},
  {leakageA:0.001},{driveA:0.00001},{riseS:1e-9},{watts:0.00001},{tolerance:0.8}]){
  assert.equal(qualifyDivider({...evidence,...limits}),null)
 }
})

test('real Studio wires preserve an unrelated fault across correction and project reload',()=>{
 const Parts=require('./components')
 const {encodeWorkspace,decodeWorkspace}=require('./engine')
 const {inspectElectricalSafety,studioSafetyTopology}=require('./electrical-safety')
 const pad=id=>({id,label:id,kind:'passive',x:0,y:0})
 const part=(name,ids)=>Parts.peripheral({name,pads:ids.map(pad)})
 const driver=part('Source',['out','return'])
 driver.stressOperating={terminalVoltages:{out:{volts:5,reference:'ground'}}}
 const receiver=part('Receiver',['input'])
 receiver.stressRatings={inputLimits:{input:{value:3.3,source:'Receiver fixture'}}}
 const fuse=part('Fuse',['a','b'])
 fuse.stressRatings={kind:'fuse',pins:['a','b']}
 const circuit={ports:[],loads:[driver,receiver,fuse],wires:[]}
 const source={i:0,pad:'out'},target={i:1,pad:'input'},ground={i:0,pad:'return'}
 const bypass=[{i:2,pad:'a'},{i:2,pad:'b'}]
 Parts.connect(circuit,source,target)
 Parts.connect(circuit,...bypass)
 const audit=state=>inspectElectricalSafety(studioSafetyTopology(state,Parts.edges(state),
  endpoint=>Parts.ref(state,endpoint)?.pad)).findings
 const focused=state=>audit(state).filter(f=>['CM-PIN-001','CM-FUSE-005'].includes(f.rule)).map(f=>[f.rule,f.severity])
 assert.deepEqual(focused(circuit),[['CM-FUSE-005','Critical'],['CM-PIN-001','Critical']])
 const plan=planVoltageDivider(circuit,{source,target,ground,evidence,edges:Parts.edges(circuit)})
 const result=applyCorrection(circuit,{...plan,approved:true},Parts)
 assert.deepEqual(circuit.wires[0],bypass)
 const reopened=decodeWorkspace(encodeWorkspace(circuit))
 assert.deepEqual(reopened.wires,circuit.wires)
 assert.deepEqual(focused(reopened),[['CM-FUSE-005','Critical'],['CM-PIN-001','Unknown']])
 assert.deepEqual(focused(result.before),[['CM-FUSE-005','Critical'],['CM-PIN-001','Critical']])
 assert.deepEqual(focused(result.after),focused(reopened))
})
