const test=require('node:test'),assert=require('node:assert/strict')
const {reviewDefinition}=require('./registry-quality-review.cjs')
test('quality review identifies individual ambiguous pins without asserting hardware correctness',()=>{
 const result=reviewDefinition({id:'fixture',name:'Fixture',variant:'v1',w:20,h:20,
  assetStatus:'ambiguous-source-artwork',pads:[
   {id:'a',label:'Pin 1',x:2,y:3,kind:'unknown'},
   {id:'b',label:'GND',x:2,y:3,kind:'ground',electricalType:'power_in'},
   {id:'a',label:'VIN',x:21,y:2,kind:'power'}]})
 assert.deepEqual(result.flags.numberOnlyPins,['a'])
 assert.deepEqual(result.flags.unknownRoles,['a'])
 assert.deepEqual(result.flags.duplicatePinIds,['a'])
 assert.deepEqual(result.flags.invalidCoordinates,['a'])
 assert.deepEqual(result.flags.coincidentPositions,[{position:'2,3',pinIds:['a','b']}])
 assert.equal(result.flags.artworkNeedsReview,true)
})
test('unflagged definitions are not treated as manufacturer verified',()=>{
 assert.equal(reviewDefinition({id:'fixture',w:20,h:20,asset:'/x.svg',
  pads:[{id:'v',label:'VIN',x:2,y:3,kind:'power',electricalType:'power_in'}]}),null)
})
