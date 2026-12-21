const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
const {match,describe}=require('./pin-agreement')
test('shared source illustrations retain exact source pins and remain electrically unverified',()=>{
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
  'imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js',
  'source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file})
 const index=JSON.parse(fs.readFileSync('source-pin-agreement.json','utf8'))
 const lookup={sources:new Map(index.sources.map(s=>[s.file,s.sha256])),
  records:new Map(index.records.map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))}
 const lib=c.window.CircuitMindPhysicalLibrary,manifest=c.window.CircuitMindSharedSourceIllustrations
 assert.equal(manifest.length,195)
 for(const row of manifest){
  const p=lib.get(row.id,row.variant)
  assert.equal(p.assetStatus,'source-shared-illustration')
  assert.equal(p.asset,'/assets/parts/'+row.artwork+'.svg')
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('.'+p.asset)).digest('hex'),row.artwork)
  const evidence=match(lookup,p,lib)
  assert.ok(evidence?.sharedIllustration)
  assert.match(describe(evidence),/shared/)
  assert.equal(p.libraryElectricalEvidence,undefined)
  assert.equal(match(lookup,{...p,sourcePinSignature:'changed'},lib),null)
 }
})
