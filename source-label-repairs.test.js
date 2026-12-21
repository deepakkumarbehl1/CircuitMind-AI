const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
test('only pinned whitespace-only reviews restore their exact artwork and terminals',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(context)
 for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','catalog.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
 const lib=context.window.CircuitMindPhysicalLibrary,repairs=context.window.CircuitMindSourceLabelRepairs
 assert.equal(repairs.length,3)
 for(const r of repairs){
  const p=lib.profiles.find(p=>p.id==='physical:'+r.id&&p.variant===r.variant)
  assert.ok(p);assert.equal(p.sourceReview,null);assert.equal(p.asset,'/assets/parts/'+r.artwork+'.svg');assert.ok(p.pads.length>1)
  assert.match(r.sha256,/^[a-f0-9]{64}$/)
 }
 assert.ok(lib.profiles.some(p=>p.sourceReview&&p.asset===null),'Unresolved reviews must remain quarantined')
})
