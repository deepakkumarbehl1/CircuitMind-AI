const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
test('reviewed physical additions retain identity, artwork, terminals and attribution',()=>{
 const manifest=require('../competition/verification/visual-usability/adafruit-recovery/manifest.json')
 const context={};vm.runInNewContext(fs.readFileSync('imported-library.js','utf8')+';globalThis.rows=importedLibrary',context)
 for(const entry of manifest.selected){
  const matches=context.rows.filter(r=>r[5]===entry.identity);assert.equal(matches.length,1)
  const row=matches[0];assert.equal(row[1],entry.name);assert.equal(row[2],entry.entry)
  assert.equal(row[3],manifest.repository);assert.equal(row[6],entry.artworkSha256);assert.equal(row[9].length,entry.terminalCount)
  assert.equal(row[14],manifest.revision);assert.equal(row[15],manifest.license)
  assert.equal(row[16].kind,'illustrative-visual')
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('assets/parts/'+row[6]+'.svg')).digest('hex'),row[6])
  assert.ok(row[9].every(p=>Number.isFinite(p[2])&&Number.isFinite(p[3])&&p[2]>=0&&p[2]<=row[7]&&p[3]>=0&&p[3]<=row[8]))
 }
})
