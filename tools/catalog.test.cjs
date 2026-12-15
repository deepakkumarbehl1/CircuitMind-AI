const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('legacy source records normalize into one searchable, placeable registry', () => {
  const context = { window: { addEventListener() {} }, document: { getElementById() { return null } } }
  vm.createContext(context)
  for (const file of ['coreLibrary.js', 'adafruitLibrary.js', 'kicadPackageLibrary.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context)
  vm.runInContext(fs.readFileSync('catalog.js', 'utf8'), context)
  const library = context.window.CircuitMindPhysicalLibrary
  assert.equal(library.stats.sourceDefinitions, 2316)
  assert.equal(library.stats.searchIndexedDefinitions, 2316)
  assert.equal(library.stats.placementEligibleDefinitions, 2316)
  assert.equal(library.stats.uniqueComponentVariants, 2316)
  assert.ok(library.stats.uniquePhysicalArtwork > 0)
  assert.equal(library.search('XL6009').length, 1)
  assert.ok(library.search('sparkfun').length > 0)
  assert.ok(library.search('', {source:'kicad', limit:10}).length > 0)
  assert.equal(library.search('', {limit:2}).length, 2)
  const part = library.search('XL6009')[0]
  assert.ok(part.asset.endsWith('.png'))
  assert.equal(part.art, 'physical')
  assert.equal(part.assetStatus, 'source-backed-physical-artwork')
  assert.ok(part.sourceName)
  assert.ok(part.pads.every(pin => Number.isFinite(pin.x) && Number.isFinite(pin.y)))
  assert.equal(part.id.startsWith('physical:'), true)
})
