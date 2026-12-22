const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {manufacturerDrawingMatch}=require('./pin-agreement')
test('pinned manufacturer drawings match only the displayed exact variant and terminal geometry',()=>{
 const manifest=require('./manufacturer-drawing-evidence.json')
 assert.match(manifest.revision,/^[a-f0-9]{40}$/)
 assert.match(manifest.sha256,/^[a-f0-9]{64}$/)
 assert.equal(new Set(manifest.records.map(r=>r.variant)).size,manifest.records.length)
 for(const r of manifest.records)assert.ok(r.source.startsWith('https://github.com/adafruit/Fritzing-Library/blob/'+manifest.revision+'/parts/'))
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(context)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js','board-layouts.js','board-pullups.js','manufacturer-drawing-geometry.js','drawing-projection.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f})
 const lib=context.window.CircuitMindPhysicalLibrary,index={drawingGeometry:require('./manufacturer-drawing-geometry'),manufacturerDrawings:new Map(manifest.records.map(r=>[r.variant+'|'+r.artwork,r]))}
 let count=0
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500})
  for(const p of page.items){
   const r=manufacturerDrawingMatch(index,p,lib)
   if(!r)continue
   count++
   assert.equal(r.title,p.name)
   assert.equal(manufacturerDrawingMatch(index,{...p,variant:'wrong-variant'},lib),null)
   assert.equal(manufacturerDrawingMatch(index,{...p,name:'wrong-name'},lib),null)
   assert.equal(manufacturerDrawingMatch(index,{...p,pads:p.pads.map((pin,i)=>i?pin:{...pin,x:pin.x+1})},lib),null)
   assert.equal(manufacturerDrawingMatch(index,{...p,assetStatus:'ambiguous-source-artwork'},lib),null)
  }
  if(offset+500>=page.total)break
 }
 assert.equal(count,635)
})


test('source drawing projection preserves aspect and rejects changed terminal identities',()=>{
 const {project}=require('./drawing-projection')
 const record={aspect:2,pins:[['a','A',0,0],['b','B',1,1]]}
 const pads=[{id:'a',label:'A'},{id:'b',label:'B'}]
 assert.deepEqual(project(record,pads,100,100).map(p=>[p.x,p.y]),[[0,25],[100,75]])
 assert.equal(project(record,[pads[0],{id:'b',label:'wrong'}],100,100),null)
 assert.equal(project(record,pads,0,100),null)
})
