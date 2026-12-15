const test=require('node:test'),assert=require('node:assert/strict'),{extract}=require('./datasheet-engine')
test('normalizes inequalities and scientific notation',()=>{const p=extract(`Quiescent current: ≤ 2.5e-4 A\nInput impedance: ≥ 10 kΩ`,'doc.pdf','U3');assert.equal(p.fields.quiescentCurrent.normalized.maximum,0.00025);assert.equal(p.fields.inputImpedance.normalized.minimum,10000)})
