// Rebuild pinned source definitions without modifying the application library.
// Compares the published registry's pin names, coordinates and types to the
// regenerated source projection. This is a pipeline check, not hardware proof.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
const {processLibrary,sources}=require('./import-digikey-kicad.cjs')
const sparkfun=require('./import-sparkfun-kicad.cjs')
const {loadRows}=require('./import-collections.cjs')
const pinSignature=require('../pin-agreement-signature')
const [primary,partner,spark,output]=process.argv.slice(2)
if(!primary||!partner||!spark||!output)throw Error('Usage: node tools/verify-kicad-source-replay.cjs <primary.zip> <partner.zip> <sparkfun.zip> <report.json>')
const root=path.resolve(__dirname,'..'),context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
const library=context.window.CircuitMindPhysicalLibrary,byId=new Map()
for(let offset=0;offset<library.stats.allIndexedDefinitions;offset+=500)
 for(const p of library.page('',{offset,limit:500,includeTemplates:true}).items)byId.set(p.id,p)
const stored=new Map(loadRows(path.join(root,'imported-library.js')).map(r=>[r[5],r]))
const results=[],issues=[],agreements=[],agreementSources=[]
for(const [kind,file] of [['primary',primary],['partner',partner],['sparkfun',spark]]){
 const source=sources[kind]||{sha:'a6933e1f749cfaf1492a02de8def3e3426d47a2929d427035833962827d7e824'}
 const replay=kind==='sparkfun'?sparkfun.processLibrary(fs.readFileSync(file)):processLibrary(fs.readFileSync(file),source)
 let verified=0,pins=0
 for(const {row,hash} of replay.accepted){
  const actual=stored.get(row[5]),profile=byId.get('physical:'+row[0]),problems=[]
  if(!actual||JSON.stringify(actual)!==JSON.stringify(row))problems.push('stored definition differs')
  if(!profile||profile.pads.length!==row[9].length)problems.push('runtime pin count differs')
  if(profile&&profile.pads.length===row[9].length){
   for(let i=0;i<row[9].length;i++){
    const [id,label,x,y]=row[9][i],pin=profile.pads[i],type=row[16].pinFunctions[id]?.electrical||null
    const expectedX=x*profile.w/row[7],expectedY=y*profile.h/row[8]
    if(pin.id!==id||pin.label!==label||pin.electricalType!==type||Math.abs(pin.x-expectedX)>.002||Math.abs(pin.y-expectedY)>.002){
     problems.push('runtime pin differs: '+id);break
    }
   }
  }
  const asset=path.join(root,'assets','parts',hash+'.svg')
  if(!fs.existsSync(asset)||crypto.createHash('sha256').update(fs.readFileSync(asset)).digest('hex')!==hash)problems.push('artwork missing or changed')
  if(problems.length)issues.push({source:kind,identity:row[5],problems})
  else {
   verified++;pins+=row[9].length
   agreements.push({id:row[0],variant:row[5],artwork:row[6],signature:pinSignature(row[9],row[16]?.pinFunctions),source:'kicad:'+kind,scope:'kicad-symbol-footprint'})
  }
 }
 agreementSources.push({file:'kicad:'+kind,sha256:source.sha})
 results.push({source:kind,sha256:source.sha,accepted:replay.accepted.length,rejected:replay.rejected.length,verified,pins})
}
const report={scope:'Pinned source replay against stored and runtime pin mappings and artwork hashes. Does not certify manufacturer pinouts.',results,issues}
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
const append=process.argv.indexOf('--append-pin-agreement')
if(append!==-1){
 const file=process.argv[append+1]
 if(!file||issues.length)throw Error('A clean source replay and an existing agreement index are required')
 const index=JSON.parse(fs.readFileSync(file,'utf8'))
 index.scope='Pinned Fritzing drawing and KiCad symbol/footprint agreement. Physical hardware and operating limits require separate verification.'
 index.sources=[...index.sources.filter(s=>!s.file.startsWith('kicad:')),...agreementSources]
 index.records=[...index.records.filter(r=>r.scope!=='kicad-symbol-footprint'),...agreements]
 fs.writeFileSync(file+'.tmp',JSON.stringify(index)+'\n');fs.renameSync(file+'.tmp',file)
}
console.log(JSON.stringify({...report,issues:issues.length}))
if(issues.length)process.exitCode=1
