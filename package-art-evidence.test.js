const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {packagePinCount,packageArtwork}=require('./package-art-evidence')
test('shared package art requires a vetted drawing and identical physical connector geometry',()=>{
 const hash='a'.repeat(64),asset='/assets/parts/'+hash+'.svg'
 const pads=Array.from({length:8},(_,i)=>({id:'connector'+i,label:String(i+1),x:i,y:i<4?40:4}))
 const ref={id:'ref',name:'SO08',asset,assetStatus:'source-backed-physical-artwork',profileKind:'discrete-component',pads}
 const device={...ref,id:'device',name:'Example IC',pads:pads.map(p=>({...p,label:'Function '+p.label}))}
 assert.equal(packagePinCount('SO08'),8)
 assert.equal(packagePinCount('SO08-EIAJ'),null)
 assert.equal(packageArtwork([ref,device]).size,0)
 const manifest={[hash]:'SO08'}
 assert.equal(packageArtwork([ref,device],manifest).get(device).package,'SO08')
 for(const changed of [{...device,profileKind:'complete-module'},{...device,sourceReview:'unresolved'},
  {...device,pads:device.pads.map((p,i)=>i? p:{...p,x:p.x+1})}])
  assert.equal(packageArtwork([ref,changed],manifest).has(changed),false)
})
test('production catalog marks source-shared packages without upgrading electrical evidence',()=>{
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(c)
 for(const f of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js',
  'module-electrical-evidence.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c)
 const library=c.window.CircuitMindPhysicalLibrary
 const sensor=library.search('ACS712').find(p=>p.assetStatus==='source-package-adapter')
 assert.ok(sensor)
 assert.equal(sensor.packageArtwork.package,'SO08')
 assert.equal(sensor.documentedElectricalProfile,null)
 assert.equal(sensor.pads.length,8)
 assert.ok(library.stats.sharedPackageArtworkDefinitions>0)
 const nano=library.search('Arduino Nano Rev3').filter(p=>p.assetStatus==='source-shared-module-artwork')
 assert.equal(nano.length,2)
 assert.ok(nano.every(p=>p.pads.length===36&&p.asset&&p.documentedElectricalProfile===null))
 const pro=library.search('Arduino Pro Mini').filter(p=>p.assetStatus==='source-shared-module-artwork')
 assert.equal(pro.length,2)
 assert.notEqual(pro[0].variant,pro[1].variant)
 assert.ok(library.search('Raspberry Pi Model B').some(p=>p.profileKind==='controller'))
})
