const test=require('node:test'),assert=require('node:assert/strict')
const {legacySymbols}=require('./kicad-legacy-symbols.cjs')
const {mapIdentity}=require('./kicad-symbol-footprint.cjs')
test('legacy KiCad fields and electrical pins map to physical numbers',()=>{
 const text='EESchema-LIBRARY Version 2.3\nDEF TEST U 0 40 Y Y 1 F N\nF1 "TEST" 0 0 50 H V C C N N\nF2 "lib:SOIC" 0 0 50 H I C C N N\nF5 "TEST" 0 0 50 H I C C N N "MPN"\nX VCC 1 0 0 100 R 50 50 1 1 W\nX OUT 2 0 0 100 R 50 50 1 1 O\nENDDEF'
 const {symbols,rejected}=legacySymbols(text)
 assert.equal(rejected.length,0)
 assert.equal(symbols[0].properties.MPN,'TEST')
 assert.equal(symbols[0].properties.F2,'lib:SOIC')
 const pins=mapIdentity(symbols[0],{pads:[{id:'1',number:'1',x:0,y:0},{id:'2',number:'2',x:1,y:0}]})
 assert.equal(pins[0].electrical,'power_in')
 assert.equal(pins[1].label,'OUT')
 assert.throws(()=>mapIdentity(symbols[0],{pads:[{id:'1',number:'1'}]}),/differ/)
})
test('legacy reader rejects malformed and unterminated input',()=>{
 assert.throws(()=>legacySymbols('not a library'))
 assert.equal(legacySymbols('EESchema-LIBRARY Version 2.3\nDEF X U 0').rejected.length,1)
})
