// Map pinned Digi-Key legacy symbols to their assigned physical footprints.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate')
const {legacySymbols}=require('./kicad-legacy-symbols.cjs')
const {footprint,mapIdentity}=require('./kicad-symbol-footprint.cjs')
const {sanitizeSvg}=require('../physical-assets')
const {loadRows}=require('./import-collections.cjs')
const {writeLibrary}=require('./import-physical-archive.cjs')
const sources={
 primary:{sha:'31b3380aa1a57d91d117fdf91db169465755bcf1679b81400a7a120c6d016c77',
  url:'https://github.com/Digi-Key/digikey-kicad-library'},
 partner:{sha:'8522df923421be3c077b42e3650c023d1ccc82bc5ce13bbf6b525554bada43d4',
  url:'https://github.com/Digi-Key/digikey-partner-kicad-library'}
}
// Label source PCB projections explicitly. This is not assembled-board artwork.
function moduleProjection(physical,name){
 const safe=String(name).replace(/[^a-zA-Z0-9 ._+/-]/g,'').slice(0,28)
 const size=Math.min(physical.w/(Math.max(safe.length,13)*.78),physical.h*.09,physical.w*.085)
 if(size<1||!safe)return {svg:physical.svg,hash:physical.hash}
 for(const fraction of [.53,.65,.40,.76,.30]){
  const x=physical.w/2,y=physical.h*fraction,half=Math.max(safe.length,13)*size*.42
  if(x-half<0||x+half>physical.w||y-size*1.5<0||y+size>physical.h)continue
  if(physical.pads.some(p=>Math.abs(p.x-x)<half+size&&Math.abs(p.y-y)<size*2.5))continue
  const label='<g fill="#486477" font-family="sans-serif" text-anchor="middle"><text x="'+x+'" y="'+(y-size*.25)+'" font-size="'+size+'" font-weight="bold">'+safe+'</text><text x="'+x+'" y="'+(y+size)+'" font-size="'+(size*.72)+'">PCB footprint</text></g>'
  const result=sanitizeSvg(physical.svg.replace('</svg>',label+'</svg>'))
  return {svg:result.content,hash:result.hash}
 }
 return {svg:physical.svg,hash:physical.hash}
}
function processLibrary(bytes,source){
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==source.sha)throw Error('Unexpected archive hash')
 const files=unzipSync(bytes,{filter:f=>f.originalSize<=4000000&&/\.(lib|kicad_mod)$/i.test(f.name)})
 const footprints=new Map(),byName=new Map(),parsed=new Map(),accepted=[],rejected=[],seen=new Set()
 for(const [name,data] of Object.entries(files)){
  const m=name.match(/\/([^/]+)\.pretty\/([^/]+)\.kicad_mod$/i)
  if(!m)continue
  const key=m[1]+':'+m[2],item={name,data}
  footprints.set(key,footprints.has(key)?null:item)
  if(!byName.has(m[2]))byName.set(m[2],[])
  byName.get(m[2]).push(item)
 }
 let symbols=0
 for(const [name,data] of Object.entries(files)){
  if(!name.endsWith('.lib'))continue
  let library
  try{library=legacySymbols(strFromU8(data))}catch(e){rejected.push({entry:name,reason:e.message});continue}
  rejected.push(...library.rejected.map(r=>({entry:name+':'+r.name,reason:r.reason})))
  for(const symbol of library.symbols){
   symbols++
   const p=symbol.properties,ref=p.F2,mpn=p.MPN||p.F5||p.F1,manufacturer=p.Manufacturer||p.F11||null
   const entry=name+':'+symbol.name
   try{
    if(!mpn||!ref||!ref.includes(':'))throw Error('Missing model or footprint reference')
    const tail=ref.split(':').at(-1),candidates=byName.get(tail)||[]
    const f=footprints.get(ref)||(ref.startsWith('digikey-footprints:')&&candidates.length===1?candidates[0]:null)
    if(!f)throw Error('No unique assigned local footprint')
    if(!parsed.has(f.name))parsed.set(f.name,footprint(strFromU8(f.data)))
    const physical=parsed.get(f.name),pads=mapIdentity(symbol,physical)
    const identity='digikey-kicad:'+String(manufacturer||'unknown')+':'+mpn+':'+ref
    if(seen.has(identity))throw Error('Duplicate device and footprint')
    seen.add(identity)
    const moduleFootprint=/module|breakout|dev.?kit|shield/i.test(ref)&&!/board.?mount/i.test(p.Description||p.F10||'')
    const projection=moduleFootprint?moduleProjection(physical,mpn):{svg:physical.svg,hash:physical.hash}
    const metadata={kind:'generated-package',profileKind:moduleFootprint?'module-package':symbol.reference==='U'?'bare-ic':'physical-component',
     manufacturer:manufacturer||null,category:p.Category||p.F6||null,footprint:ref,datasheet:/^https:\/\//i.test(p.DK_Datasheet_Link||p.F3||'')?(p.DK_Datasheet_Link||p.F3):null,
     pinFunctions:Object.fromEntries(pads.map(a=>[a.id,{number:a.number,electrical:a.electrical}]))}
    const row=[crypto.createHash('sha256').update(identity).digest('hex').slice(0,20),mpn,ref,source.url,
     manufacturer||'Digi-Key library',identity,projection.hash,physical.w,physical.h,
     pads.map(a=>[a.id,a.label,a.x,a.y]),[],physical.widthMM,physical.heightMM,
     ['KiCad physical package',p.Description||p.F10||''], 'archive-sha256:'+source.sha,'CC BY-SA 4.0 with KiCad exception',metadata]
    accepted.push({row,svg:projection.svg,hash:projection.hash})
   }catch(e){rejected.push({entry,reason:e.message})}
  }
 }
 return {accepted,rejected,symbols,footprints:footprints.size}
}
function main(){
 const file=process.argv[2],kind=process.argv[3]||'primary',source=sources[kind]
 if(!file||!source)throw Error('Usage: node tools/import-digikey-kicad.cjs <archive.zip> <primary|partner> [--apply]')
 const result=processLibrary(fs.readFileSync(file),source),existing=loadRows('imported-library.js')
 const ids=new Set(existing.map(r=>r[5])),added=result.accepted.filter(a=>!ids.has(a.row[5]))
 const report={source:source.url,sha256:source.sha,symbols:result.symbols,footprints:result.footprints,
  accepted:result.accepted.length,added:added.length,rejected:result.rejected}
 fs.mkdirSync('.review/physical/digikey-'+kind,{recursive:true})
 fs.writeFileSync('.review/physical/digikey-'+kind+'/report.json',JSON.stringify(report,null,2)+'\n')
 if(process.argv.includes('--apply')){
  for(const a of result.accepted){const dest=path.join('assets/parts',a.hash+'.svg');if(!fs.existsSync(dest))fs.writeFileSync(dest,a.svg)}
  const refreshed=new Map(result.accepted.map(a=>[a.row[5],a.row]))
  writeLibrary('imported-library.js',[...existing.map(r=>refreshed.get(r[5])||r),...added.map(a=>a.row)])
 }
 console.log(JSON.stringify({...report,rejected:result.rejected.length,applied:process.argv.includes('--apply')}))
}
if(require.main===module)try{main()}catch(e){console.error(e.message);process.exitCode=1}
module.exports={processLibrary,sources,moduleProjection}
