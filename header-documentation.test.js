const test=require('node:test'),assert=require('node:assert/strict')
const docs=require('./header-documentation'),parts=require('./components')
const board=parts.definitions.find(p=>p.id==='p4@1')
const c3=parts.definitions.find(p=>p.id==='c3@1')
test('C3 dual headers match manufacturer functions without certifying positions',()=>{
 assert.equal(c3.headerDocumentation.matched,30)
 assert.deepEqual(c3.headerDocumentation.missing,[])
 assert.equal(c3.geometryStatus,'illustrative-unverified')
 assert.deepEqual(c3.pads.filter(p=>p.label==='GND').map(p=>p.id),['J1.1','J1.6','J1.8','J1.12','J1.15','J3.1','J3.4','J3.7','J3.12','J3.15'])
 assert.equal(c3.pads.find(p=>p.id==='J3.2').headerDocumentation.note,'U0TXD')
 assert.match(c3.pads.find(p=>p.id==='J3.6').headerDocumentation.note,/strapping/)
 const changed={...c3,pads:c3.pads.map(p=>p.id==='J3.2'?{...p,gpio:20}:p)}
 const result=docs.apply(changed)
 assert.equal(result.headerDocumentation.matched,29)
 assert.equal(result.pads.find(p=>p.id==='J3.2').locked,true)
})
test('documented header functions match the exact board without certifying geometry',()=>{
 assert.equal(board.headerDocumentation.matched,40)
 assert.deepEqual(board.headerDocumentation.missing,[])
 assert.equal(board.geometryStatus,'illustrative-unverified')
 assert.deepEqual(board.pads.filter(p=>p.label==='GND').map(p=>p.id),['J1.6','J1.9','J1.14','J1.20','J1.25','J1.30','J1.34','J1.39'])
 assert.deepEqual(board.pads.filter(p=>p.locked).map(p=>p.id),['J1.22','J1.23','J1.27','J1.28','J1.40'])
 assert.equal(board.pads.find(p=>p.id==='J1.8').headerDocumentation.note,'U0TXD')
 assert.ok(board.pads.every(p=>p.headerDocumentation.status==='function-matched'))
})
test('conflicting functions are locked and a different variant is not certified',()=>{
 const changed={...board,pads:board.pads.map(p=>p.id==='J1.6'?{...p,label:'5V'}:{...p})}
 const checked=docs.apply(changed),pin=checked.pads.find(p=>p.id==='J1.6')
 assert.equal(checked.headerDocumentation.matched,39)
 assert.equal(pin.headerDocumentation.status,'conflict');assert.equal(pin.locked,true)
 const other={...board,name:'Different revision'}
 assert.equal(docs.apply(other),other)
})
