const test=require('node:test'),assert=require('node:assert/strict')
const {moduleProjection,processLibrary,sources}=require('./import-digikey-kicad.cjs')
test('module footprint annotation preserves source pads and labels the generated view',()=>{
 const physical={w:100,h:80,pads:[{x:10,y:10},{x:90,y:10}],
  svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><rect x="1" y="1" width="98" height="78"/></svg>',hash:'old'}
 const result=moduleProjection(physical,'Example <board>')
 assert.match(result.svg,/PCB footprint/)
 assert.match(result.svg,/Example board/)
 assert.match(result.hash,/^[a-f0-9]{64}$/)
 assert.deepEqual(physical.pads,[{x:10,y:10},{x:90,y:10}])
})
test('Digi-Key importer rejects unpinned archives',()=>{
 assert.throws(()=>processLibrary(Buffer.from('invalid'),sources.primary),/Unexpected archive hash/)
})
