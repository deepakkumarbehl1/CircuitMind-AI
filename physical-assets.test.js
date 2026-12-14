const test = require('node:test')
const assert = require('node:assert/strict')
const { sanitizeSvg, assetRecord, manifest } = require('./physical-assets')

test('physical asset manifest tracks category assets and verification state', () => {
  assert.ok(manifest.some(asset => asset.path.endsWith('ds3231-breakout.svg')))
  assert.equal(manifest.find(asset => asset.path.endsWith('resistor-axial.svg')).status, 'provisional-asset')
})

test('SVG importer strips executable and remote content', () => {
  const result = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><image href="https://evil.test/x" onload="run()"/><rect width="2" height="2"/></svg>')
  assert.equal(result.mimeType, 'image/svg+xml')
  assert.doesNotMatch(result.content, /script|evil\.test|onload/i)
  assert.ok(result.hash)
})

test('asset records reject unknown media types', () => {
  assert.throws(() => assetRecord('/tmp/component.exe', { mimeType: 'application/x-msdownload' }), /Unsupported/)
})
