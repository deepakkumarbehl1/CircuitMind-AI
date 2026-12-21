const test=require('node:test'),assert=require('node:assert/strict')
const docs=require('./header-documentation'),parts=require('./components')
const board=parts.definitions.find(p=>p.id==='p4@1')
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
