const test=require('node:test'),assert=require('node:assert/strict'),{inspect}=require('./enrichment-inventory.cjs')
test('inventory reports separate physical and identity counts',()=>{const r=inspect(process.cwd());assert.ok(r.records>0);assert.ok(r.interactive>0);assert.ok(r.unique>0);assert.ok(r.interactive<=r.records)})
