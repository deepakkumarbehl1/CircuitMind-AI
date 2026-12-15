const test=require('node:test'),assert=require('node:assert/strict'),{calculateDivider,planVoltageDivider,applyCorrection}=require('./correction-engine'),Parts=require('./components')
test('calculates safe nominal divider values',()=>{const v=calculateDivider(5,3.3);assert.equal(v.rTop,10000);assert.ok(v.actualVolts<=3.3)})
test('rejects incomplete topology',()=>{assert.equal(planVoltageDivider({},{}).status,'insufficient-evidence')})
test('approved correction connects the target to the midpoint and preserves an unrelated wire', () => {
 const source={i:-1,pad:'S'}, target={i:0,pad:'T'}, ground={i:-1,pad:'G'}
 const unrelated=[{i:0,pad:'A'},{i:-1,pad:'B'}]
 const circuit={loads:[{}],wires:[[source,target],unrelated]}
 const plan={...planVoltageDivider(circuit,{source,target,ground}),approved:true}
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
 assert.equal(planVoltageDivider(shared,{source,target,ground}).status,'insufficient-evidence')
 const result=applyCorrection(circuit,plan,parts)
 assert.deepEqual(result.before,before)
 assert.deepEqual(circuit.wires[0],unrelated)
 assert.deepEqual(circuit.wires.at(-1),[{i:result.inserted[0],pad:'P2'},target])
 assert.equal(circuit.wires.length,5)
})
