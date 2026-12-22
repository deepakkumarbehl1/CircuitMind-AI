const test=require('node:test'),assert=require('node:assert/strict')
const {compile,build}=require('./build-board-pullups.cjs')
const generated=require('../board-pullups')
test('pinned board pullups reproduce exact resistor values and exclude resistor packs',()=>{
 const actual=build()
 assert.deepEqual(actual,generated)
 assert.equal(actual.length,5)
 for(const board of actual){
  assert.deepEqual(board.pullups.map(p=>p.role).sort(),['SCL','SDA'])
  assert.ok(board.pullups.every(p=>p.resistanceOhm===10000))
 }
})
test('unrelated nets, unsupported values and changed board hashes cannot certify pullups',()=>{
 const proof={sha256:'a',pins:[{id:'s',label:'SDA',net:'SDA'},{id:'v',label:'VIN',net:'VIN'}]}
 const board={sha256:'a',elements:[
  {name:'R1',value:'10K',pads:[{net:'SDA'},{net:'GND'}]},
  {name:'R2',value:'10K Pack',pads:[{net:'SDA'},{net:'VIN'}]},
  {name:'R3',value:'10K',pads:[{net:'SDA'},{net:'VIN'}]}]}
 assert.deepEqual(compile(board,proof).pullups.map(p=>p.resistor),['R3'])
 assert.throws(()=>compile({...board,sha256:'b'},proof),/hash mismatch/)
})

test('duplicate connector aliases do not multiply a physical pullup',()=>{
 const proof={sha256:'a',pins:[{id:'s1',label:'SDA',net:'SDA'},{id:'s2',label:'SDA',net:'SDA'},
  {id:'v',label:'VCC',net:'VCC'}]}
 const board={sha256:'a',elements:[{name:'R1',value:'10K',pads:[{net:'SDA'},{net:'VCC'}]}]}
 assert.equal(compile(board,proof).pullups.length,1)
})
