const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('legacy source records normalize into one searchable, placeable registry', () => {
  const context = { window: { addEventListener() {} }, document: { getElementById() { return null } } }
  vm.createContext(context)
  for (const file of ['coreLibrary.js', 'adafruitLibrary.js', 'kicadPackageLibrary.js', 'imported-library.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context)
  vm.runInContext(fs.readFileSync('catalog.js', 'utf8'), context)
  const library = context.window.CircuitMindPhysicalLibrary
  assert.equal(library.stats.sourceDefinitions, 10126)
  assert.equal(library.stats.searchIndexedDefinitions, 8733)
  assert.equal(library.stats.placementEligibleDefinitions, 8733)
  assert.equal(library.stats.uniqueComponentVariants, 8733)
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
  assert.equal(part.profileKind,'bare-ic')
  assert.equal(part.dimensionSource,'documented-mm')
  assert.ok(part.widthMM>0&&part.heightMM>0)
  assert.ok(part.pads.every(pin=>pin.x>=0&&pin.x<=part.w&&pin.y>=0&&pin.y<=part.h))
  const resistor=library.search('resistor')[0]
  assert.equal(resistor.profileKind,'discrete-component')
  const can=library.search('SparkFun_CAN-Bus_Shield');assert.equal(can.length,2);assert.notEqual(can[0].pads.length,can[1].pads.length);assert.ok(can.every(p=>p.identityConflict))
})

test('shared artwork hashes are quarantined without losing physical placement', () => {
 const hash='b'.repeat(64),context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[['a','Component A','a.fzp','source','Author','a',hash,40,20,[['1','1',4,10]],[],null,null,[],null,'CC']],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[['b','Component B','b.fzp','source','Author','b',hash,40,20,[['1','1',4,10]],[],null,null,[],null,'CC']]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const profiles=context.window.CircuitMindPhysicalLibrary.search('Component')
 assert.equal(profiles.length,2);assert.equal(profiles[0].assetStatus,'ambiguous-source-artwork');assert.equal(profiles[0].asset,null)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.ambiguousArtworkDefinitions,2)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.placementEligibleDefinitions,2)
})

test('generated local archive definitions join the same universal registry',()=>{
 const hash='a'.repeat(64),context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[['local-key','Archive resistor','fixture.fzp','https://github.com/sparkfun/Fritzing-Library','SparkFun','Archive resistor',hash,40,20,[['1','1',4,10],['2','2',36,10]],[],null,null,['resistor'],'r1','CC BY-SA 3.0']]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.sourceDefinitions,1)
 assert.equal(context.window.CircuitMindPhysicalLibrary.search('Archive resistor').length,1)
 assert.equal(context.window.CircuitMindPhysicalLibrary.search('sparkfun').length,1)
})

test('validated discovery profiles register once and become placeable immediately',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 const profile={id:'fixture:discovered-v1',name:'Discovered board',variant:'Discovered board v1',source:'https://fixture.invalid/discovered-board',sourceName:'Controlled fixture',license:'CC BY-SA 3.0',asset:'/assets/components/ds3231-breakout.svg',thumbnail:'/assets/components/ds3231-breakout.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 const first=library.register(profile),second=library.register(profile)
 assert.equal(first.added,true)
 assert.equal(second.added,false)
 assert.equal(library.search('Discovered board').length,1)
 assert.equal(first.profile.pads[0].label,'VCC')
 assert.equal(library.stats.placementEligibleDefinitions,1)
})

test('paginated search reports one cached result set and invalidates after registration',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 const first=library.page('fixture',{limit:1})
 assert.equal(first.total,0)
 assert.equal(first.items.length,0)
 library.register({id:'fixture:page-v1',name:'Fixture page board',variant:'Fixture page board v1',source:'https://fixture.invalid/page',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/page.svg',thumbnail:'/assets/components/page.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]})
 const second=library.page('fixture',{limit:1})
 assert.equal(second.total,1)
 assert.equal(second.items[0].variant,'Fixture page board v1')
 assert.equal(library.count('fixture'),1)
})

test('bulk registration validates once, deduplicates variants and invalid batches atomically',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary,base={source:'https://fixture.invalid/batch',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/batch.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 const result=library.registerMany([{...base,id:'fixture:batch-a',name:'Batch A',variant:'Batch A v1'},{...base,id:'fixture:batch-b',name:'Batch B',variant:'Batch B v1'},{...base,id:'fixture:batch-a-duplicate',name:'Batch A duplicate',variant:'Batch A v1'}])
 assert.equal(result[0].added,true)
 assert.equal(result[1].added,true)
 assert.equal(result[2].added,false)
 assert.equal(result[2].duplicate,true)
 assert.equal(library.search('Batch').length,2)
 const before=library.stats.searchIndexedDefinitions
 assert.throws(()=>library.registerMany([{...base,id:'fixture:batch-c',name:'Batch C',variant:'Batch C v1'},{...base,id:'bad id',name:'Broken',variant:'Broken v1'}]))
 assert.equal(library.stats.searchIndexedDefinitions,before)
 assert.equal(library.search('Batch C').length,0)
})
