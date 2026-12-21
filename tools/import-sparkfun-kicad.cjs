// Import only symbols with an exact, locally supplied physical footprint.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate')
const {symbols,footprint,mapIdentity}=require('./kicad-symbol-footprint.cjs')
const {loadRows}=require('./import-collections.cjs'),{writeLibrary}=require('./import-physical-archive.cjs')
const revision='07c18b5615d41bbc062f542906ab9c5d959cd9ce'
const sha='a6933e1f749cfaf1492a02de8def3e3426d47a2929d427035833962827d7e824'
function processLibrary(bytes){
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Unexpected SparkFun archive hash')
 const entries=unzipSync(bytes,{filter:f=>f.originalSize<=2000000&&/\.kicad_(sym|mod)$/.test(f.name)})
 const footprints=new Map(),parsed=new Map(),accepted=[],rejected=[];let symbolCount=0
 for(const [name,data] of Object.entries(entries))if(name.endsWith('.kicad_mod')){
  const match=name.match(/\/([^/]+)\.pretty\/([^/]+)\.kicad_mod$/)
  if(!match)continue
  const key=match[1]+':'+match[2]
  footprints.set(key,footprints.has(key)?null:{name,data})
 }
 for(const [name,data] of Object.entries(entries))if(name.endsWith('.kicad_sym')){
  let library
  try{library=symbols(strFromU8(data))}catch(e){rejected.push({entry:name,reason:e.message});continue}
  rejected.push(...library.rejected.map(r=>({entry:name+':'+r.name,reason:r.reason})))
  for(const symbol of library.symbols){
   symbolCount++
   const ref=symbol.properties.Footprint,entry=name+':'+symbol.name
   try{
    if(!ref||!footprints.has(ref)||!footprints.get(ref))throw Error('No unique exact local footprint')
    const f=footprints.get(ref)
    if(!parsed.has(ref))parsed.set(ref,footprint(strFromU8(f.data)))
    const physical=parsed.get(ref),pads=mapIdentity(symbol,physical)
    const identity='sparkfun-kicad:'+symbol.name+':'+ref
    const url='https://github.com/sparkfun/SparkFun-KiCad-Libraries/blob/'+revision+'/'+name.slice(name.indexOf('/')+1)
    const metadata={kind:'generated-package',reference:symbol.properties.Reference||null,footprint:ref,datasheet:symbol.properties.Datasheet||null,
     pinFunctions:Object.fromEntries(pads.map(p=>[p.id,{number:p.number,electrical:p.electrical}]))}
    const row=[crypto.createHash('sha256').update(identity).digest('hex').slice(0,20),symbol.name,ref,url,'SparkFun',
     identity,physical.hash,physical.w,physical.h,pads.map(p=>[p.id,p.label==='~'?p.number:p.label,p.x,p.y]),
     [...new Set(pads.map(p=>p.number))].map(n=>pads.filter(p=>p.number===n).map(p=>p.id)).filter(g=>g.length>1),
     physical.widthMM,physical.heightMM,['KiCad physical package',symbol.properties.Description||''],revision,'CC BY 4.0',metadata]
    accepted.push({row,svg:physical.svg,hash:physical.hash})
   }catch(e){rejected.push({entry,reason:e.message})}
  }
 }
 return {accepted,rejected,symbolCount,footprintCount:footprints.size}
}
if(require.main===module){
 const file=process.argv.slice(2).find(a=>!a.startsWith('--'))
 if(!file)throw Error('Provide the pinned SparkFun KiCad archive.')
 const result=processLibrary(fs.readFileSync(file)),existing=loadRows('imported-library.js')
 const ids=new Set(existing.map(r=>r[5])),added=result.accepted.filter(x=>!ids.has(x.row[5]))
 fs.mkdirSync('.review/physical/sparkfun-kicad',{recursive:true})
 fs.writeFileSync('.review/physical/sparkfun-kicad/report.json',JSON.stringify({revision,sha,symbolCount:result.symbolCount,
  footprintCount:result.footprintCount,accepted:result.accepted.length,added:added.length,rejected:result.rejected},null,2))
 if(process.argv.includes('--apply')){
  fs.mkdirSync('assets/parts',{recursive:true})
  for(const a of added)fs.writeFileSync(path.join('assets/parts',a.hash+'.svg'),a.svg)
  const refreshed=new Map(result.accepted.map(a=>[a.row[5],a.row]))
  writeLibrary('imported-library.js',[...existing.map(r=>refreshed.get(r[5])||r),...added.map(a=>a.row)])
 }
 console.log(JSON.stringify({symbols:result.symbolCount,footprints:result.footprintCount,accepted:result.accepted.length,
  added:added.length,rejected:result.rejected.length,applied:process.argv.includes('--apply')}))
}
module.exports={processLibrary}
