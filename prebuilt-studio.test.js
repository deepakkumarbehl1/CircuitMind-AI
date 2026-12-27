const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const api=require('./prebuilt-studio'),articles=require('./prebuilt-articles'),parts=require('./components'),firmware=require('./firmware'),simulation=require('./simulation')
const ctx={window:{addEventListener(){}}};vm.createContext(ctx)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx)
const lib=ctx.window.CircuitMindPhysicalLibrary
test('all curated projects resolve exact source variants and valid physical terminals',()=>{
 for(const item of api.projects){
  const project=api.build(item.id,lib,parts),c=project.circuits[0]
  assert.equal(c.loads.length,item.simulation?3:item.devices.length+1)
  for(const wire of c.wires)for(const n of wire)assert.ok(parts.ref(c,n)?.pad&&!parts.ref(c,n).pad.locked,item.id+' '+JSON.stringify(n))
  const copy=api.build(item.id,lib,parts);c.loads[0].x=9999
  assert.notEqual(copy.circuits[0].loads[0].x,9999)
 }
})
test('changed source identity is rejected before any project is created',()=>{
 const fake={get(){return {...lib.get(api.profiles.bme.id,api.profiles.bme.variant),sourcePinSignature:'changed'}}}
 assert.throws(()=>api.build('climate',fake,parts),/unavailable or changed/)
})
test('supported sensor projects generate firmware from their physical wires',()=>{
 for(const id of ['climate','humidity','dual-climate']){
  const c=api.build(id,lib,parts).circuits[0],result=firmware.generateSketch(c)
  assert.ok(result.code,id+': '+result.errors.join('; '))
  assert.match(result.target,/adafruit_feather_esp32s3_reversetft/)
 }
})
test('unmapped sensor drivers are explicitly blocked',()=>{
 for(const id of ['distance','range-hub','analog-loop']){
  const result=firmware.generateSketch(api.build(id,lib,parts).circuits[0])
  assert.equal(result.code,'');assert.ok(result.errors.some(e=>e.includes('No verified firmware driver')))
 }
})
test('divider solves using the shared DC simulator',()=>{
 const c=api.build('divider',lib,parts).circuits[0],result=simulation.simulateDC(c,parts)
 assert.equal(result.ok,true,JSON.stringify(result))
 assert.ok(Object.values(result.voltages).some(v=>Math.abs(v-1.5)<1e-8))
})

test('beginner catalogue contains practical guides with sources, challenges and optional animations',()=>{
 const beginner=articles.all.filter(a=>a.level==='Beginner')
 assert.ok(beginner.length>=11)
 for(const id of ['breadboard-basics','led-resistor','push-button','capacitor-smoothing','sensor-reading','safe-low-voltage','potentiometer-input','serial-monitor']){
  const article=articles.get(id),project=api.get(id)
  assert.ok(article&&project,id)
  assert.ok(article.sources.every(url=>/^https:\/\//.test(url)),id)
  assert.ok(article.challenge,id)
  assert.ok(article.animation?.length>=3,id)
  if(article.id!=='sensor-reading'&&article.id!=='serial-monitor')assert.ok(api.build(id,null,{peripheral(){}}).circuits[0].wires.length>=2,id)
 }
})
