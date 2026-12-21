const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const signature=require('./pin-agreement-signature'),{match}=require('./pin-agreement')
test('annotated illustration evidence is bound to its drawing and all displayed pins',()=>{
 const crypto=require('node:crypto'),{illustrationMatch}=require('./pin-agreement')
 const context={window:{}}
 vm.runInNewContext(fs.readFileSync('reference-modules.js','utf8'),context)
 const part=context.window.CircuitMindReferenceModules[0],registry={get:(id,variant)=>id===part.id&&variant===part.variant?part:null}
 const evidence=illustrationMatch(part,registry)
 assert.ok(evidence)
 const svg=fs.readFileSync('.'+evidence.asset)
 assert.equal(crypto.createHash('sha256').update(svg).digest('hex'),evidence.assetSha256)
 assert.match(evidence.sourceSha256,/^[a-f0-9]{64}$/)
 assert.ok(evidence.source.startsWith('https://'))
 for(const [id,label,x,y] of evidence.pins){
  assert.ok(part.pads.some(p=>p.id===id&&p.label===label&&p.x===x&&p.y===y))
  assert.ok(svg.toString().includes('<use href="#pad" x="'+x+'" y="'+y+'"/>'))
 }
 assert.equal(illustrationMatch({...part,pads:part.pads.map((p,i)=>i?p:{...p,x:p.x+1})},registry),null)
 assert.equal(illustrationMatch({...part,asset:'/other.svg'},registry),null)
 assert.equal(illustrationMatch({...part,id:'unknown'},registry),null)
})
test('source pin signatures are stable and detect changed labels or positions',()=>{
 const pins=[['b','GND',2,3],['a','D11',1,4]]
 assert.equal(signature(pins),signature([...pins].reverse()))
 assert.notEqual(signature(pins),signature([['b','GND',2,3],['a','D12',1,4]]))
 assert.notEqual(signature(pins),signature([['b','GND',2,3],['a','D11',1,5]]))
 assert.equal(signature(null),null)
})
test('disambiguated display variants match only their original source identity and pins',()=>{
 const art='a'.repeat(64),part={id:'physical:board:v123',legacyId:'physical:board',
  variant:'Board · 4 terminals',identityConflict:'conflicting terminal counts',aliases:['Board'],
  asset:'/assets/parts/'+art+'.svg',assetStatus:'source-backed-physical-artwork',
  sourcePinSignature:'pins',pads:[],w:10,h:10}
 const record={id:'board',variant:'Board',artwork:art,signature:'pins',source:'source'}
 const index={sources:new Map([['source','sha']]),records:new Map([['board|Board|'+art,record]])}
 const registry={get:()=>part}
 assert.equal(match(index,part,registry).source,'source')
 assert.equal(match(index,{...part,sourcePinSignature:'changed'},registry),null)
 assert.equal(match(index,{...part,identityConflict:null},registry),null)
})
test('source agreement is bound to the actual registry identity, artwork and pins',()=>{
 const evidence=JSON.parse(fs.readFileSync('source-pin-agreement.json','utf8'))
 const index={sources:new Map(evidence.sources.map(s=>[s.file,s.sha256])),
  records:new Map(evidence.records.map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))}
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
 const registry=context.window.CircuitMindPhysicalLibrary,profiles=registry.profiles
 const matched=profiles.filter(p=>match(index,p,registry))
 assert.equal(evidence.records.filter(r=>r.scope==='kicad-symbol-footprint').length,2840)
 assert.ok(evidence.records.filter(r=>!r.scope).length>=4512)
 assert.ok(matched.length>2500,'Only non-quarantined source artwork may be displayed as matched')
 for(const part of matched){
  const result=match(index,part,registry)
  assert.match(result.sha256,/^[a-f0-9]{64}$/)
  assert.equal(match(index,{...part,sourcePinSignature:'changed'},registry),null)
  assert.equal(match(index,{...part,asset:'/assets/parts/'+'0'.repeat(64)+'.svg'},registry),null)
  assert.equal(match(index,{...part,pads:part.pads.map((p,i)=>i? p:{...p,x:p.x+1})},registry),null)
 }
 assert.equal(match(index,{assetStatus:'ambiguous-source-artwork'}),null)
})
