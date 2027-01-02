const test = require('node:test')
const assert = require('node:assert/strict')
const { exactVariantIsIndexed } = require('./search-index-audit.cjs')

test('exact variants satisfy the same normalized substring predicate as the catalog index', () => {
  assert.equal(exactVariantIsIndexed({
    name: 'Adafruit XIAO RP2040', variant: 'Seeed: XIAO-RP2040 v1.1',
    manufacturer: 'Seeed Studio', category: 'controller', profileKind: 'controller',
    sourceName: 'Seeed Wiki', aliases: ['XIAO RP2040'], props: ['RP2040']
  }), true)
  assert.equal(exactVariantIsIndexed({ name: 'Part', variant: '  ' }), false)
})
