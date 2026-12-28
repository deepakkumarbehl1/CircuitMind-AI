const test=require('node:test')
const assert=require('node:assert/strict')

test('account client module is safe to import from Node tooling',()=>{
  assert.deepEqual(require('./account.js'),{})
})
