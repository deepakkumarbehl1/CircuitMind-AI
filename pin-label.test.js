const test=require('node:test'),assert=require('node:assert/strict')
const {format}=require('./pin-label')
test('KiCad overbar syntax is readable while preserving the source label',()=>{
 assert.deepEqual(format('~{RST}'),{text:'RST',activeLow:true,raw:'~{RST}'})
 assert.deepEqual(format('D11'),{text:'D11',activeLow:false,raw:'D11'})
 assert.equal(format('~{CS}/D11').text,'¬CS/D11')
 assert.equal(format('~{CS}/D11').activeLow,false)
 assert.equal(format('GND').activeLow,false)
})

test('source connector identifiers stay out of the primary pin name',()=>{
 assert.deepEqual(format('connector45 · D11'),{text:'D11',activeLow:false,raw:'connector45 · D11'})
 assert.equal(format('connector45').text,'Name unknown')
 assert.equal(format('GND').text,'GND')
})
