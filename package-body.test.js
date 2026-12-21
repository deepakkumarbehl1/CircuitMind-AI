const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {outline}=require('./package-body')
test('generated package bodies follow closed footprint fabrication outlines',()=>{
 for(const hash of ['27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1',
  'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de',
  'a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b']){
  const shape=outline(fs.readFileSync('assets/parts/'+hash+'.svg','utf8'))
  assert.ok(shape&&shape.points.length>=3&&shape.width>0&&shape.height>0)
 }
 assert.equal(outline('<svg viewBox="0 0 10 10"/>'),null)
 assert.equal(outline('x'.repeat(2000001)),null)
})
