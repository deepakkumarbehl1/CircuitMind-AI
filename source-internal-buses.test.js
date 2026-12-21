const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
test('source-declared buses reach every matching production definition and survive old snapshots',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(context)
 for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','catalog.js','components.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
 const lib=context.window.CircuitMindPhysicalLibrary,parts=context.window.CircuitMindParts,records=context.window.CircuitMindSourceInternalBuses
 const profiles=new Map(lib.profiles.map(p=>[p.id+'|'+p.variant,p]))
 for(const record of records){
  const p=profiles.get('physical:'+record.id+'|'+record.variant)||lib.profiles.find(p=>p.id.replace(/:v[0-9a-f]{16}$/,'')==='physical:'+record.id&&(p.variant===record.variant||p.aliases.includes(record.variant)))
  assert.ok(p,record.variant)
  if(p.assetStatus==='ambiguous-source-artwork'||p.identityConflict){assert.equal(p.internalBusEvidence,null);assert.equal(p.internal.length,0);continue}
  assert.equal(p.asset?.split('/').at(-1),record.artwork+'.svg')
  assert.equal(p.internalBusEvidence?.sha256,record.sourceSha256)
  assert.equal(JSON.stringify(p.internal),JSON.stringify(record.buses))
  const ids=new Set(p.pads.map(a=>a.id));assert.ok(record.buses.every(g=>g.every(id=>ids.has(id))))
 }
 const sample=lib.profiles.find(p=>p.internalBusEvidence&&p.internal.some(g=>g.length>1))
 const snapshot=JSON.parse(JSON.stringify(sample));snapshot.internal=[]
 const restored=parts.model({profile:sample.id,variant:sample.variant,definition:snapshot})
 assert.equal(JSON.stringify(restored.internal),JSON.stringify(sample.internal))
 snapshot.pads[0].label='changed';assert.equal(parts.model({profile:sample.id,definition:snapshot}).internal.length,0)
})
