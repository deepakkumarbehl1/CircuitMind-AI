const test=require('node:test'),assert=require('node:assert/strict'),{extractSupportingRequirements}=require('./supporting-requirements')
test('marks onboard circuitry separately from external requirements',()=>{const r=extractSupportingRequirements('The onboard 100 nF decoupling capacitor is integrated.','doc.pdf',4,'MODULE');assert.equal(r[0].scope,'internal')})
