const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')

test('runtime origin permits HTTP deployment hosts and rejects file pages',()=>{
 const source=fs.readFileSync('runtime-origin.js','utf8')
 const context={window:{location:{protocol:'http:'}}}
 vm.runInNewContext(source,context)
 assert.equal(context.window.CircuitMindRuntime.canUseServer(),true)
 context.window.location.protocol='https:'
 assert.equal(context.window.CircuitMindRuntime.canUseServer(),true)
 context.window.location.protocol='file:'
 assert.equal(context.window.CircuitMindRuntime.canUseServer(),false)
})

test('runtime origin remains safe when location is unavailable',()=>{
 const context={window:{}}
 vm.runInNewContext(fs.readFileSync('runtime-origin.js','utf8'),context)
 assert.equal(context.window.CircuitMindRuntime.canUseServer(),false)
})
