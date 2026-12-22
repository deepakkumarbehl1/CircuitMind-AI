const test=require('node:test'),assert=require('node:assert/strict')
const {suggestHeaders}=require('./suggest-board-headers.cjs')
test('header suggestions preserve pin identities and remain review-only',()=>{
 const board={elements:[{name:'JP1',pads:[
  {id:'1',net:'VCC',x:0,y:0},{id:'2',net:'GND',x:2.54,y:0},{id:'3',net:'SDA_5V',x:5.08,y:0}]}]}
 const pins=[{id:'a',label:'VCC',x:10,y:20},{id:'b',label:'GND',x:20.16,y:20},{id:'c',label:'SDA',x:30.32,y:20}]
 assert.deepEqual(suggestHeaders(board,pins),[])
 const result=suggestHeaders(board,pins,{SDA:'SDA_5V'})
 assert.equal(result.length,1);assert.equal(result[0].status,'review-required')
 assert.deepEqual(result[0].pins.map(p=>p.boardPad),['JP1:1','JP1:2','JP1:3'])
 assert.deepEqual(suggestHeaders(board,pins.map(p=>p.id==='c'?{...p,y:22}:p),{SDA:'SDA_5V'}),[])
})
