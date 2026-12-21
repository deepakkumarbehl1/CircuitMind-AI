// Check remaining published Fritzing maps against pinned local source archives.
// Unmatched or conflicting definitions are reported rather than inferred.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const {loadRows}=require('./import-collections.cjs')
const {writeLibrary}=require('./import-physical-archive.cjs')
const [directory,output]=process.argv.slice(2)
if(!directory||!output)throw Error('Usage: node tools/verify-fritzing-collection-replay.cjs <physical-archive-directory> <report.json>')
const sources=[
 ['core.zip','7e556f4b8efb3c2210e39c7d5061e84a39673bbb5814ddc81f812da43f9da13b'],
 ['adafruit.zip','82e9cc450944b40a0a202f44c30d6fdcaacfb48ac0c62a9049d3af19a6f6e829'],
 ['Fritzing_Parts-main.zip','ada9888bb0914ac099547a36204875f0cc2ae731f12dd0cfbb4166b095690165'],
 ['Fritzing-master.zip','1ce649ca55956410f2587ea24524d528de5973c00ee748b4300488efc6391508'],
 ['fritzing-parts-main.zip','0ddb2722b946b7e591cb0594f045f80842ee3dd9d999aa1537e60741dc240544'],
 ['fritzing_parts-master.zip','28009341d78bd5f3851bb42accb265381bf77e16015a5793283c9c2050da8300'],
 ['requested-sources/GreenShoeGarage--Fritzing-Parts-Modern-Arduino-Boards-65e4695c74728fb2cd41ecfc7ce55f5aea28b849.zip','50fb714c98e5f823b37381c211ad9e48ccee5181714e20fa7a3df98dbecc489e'],
 ['requested-sources/OgreTransporter--fritzing-parts-extra-d2b6cd12f8b231a97ab975f715358e4212efd0df.zip','462f8664aca4530c86a5861c5d1953ec11231b7c7477c3c83aebd6616e1f9b7f'],
 ['requested-sources/MatsRobot--Fritzing_Part_Catalogue-9e02881669420e177a9a0958e5f01fc75f609154.zip','abbd6690c09bc5ff2d90ffeec31308f5a8586a4223f60800b70ffa173b56efa2']
]
const allRows=loadRows('imported-library.js')
const rows=allRows.filter(r=>!r[16]?.kind&&!String(r[2]).endsWith('.kicad_mod')&&/\.fzp(?:z)?$/i.test(String(r[2])))
const matched=new Set(),results=[],issues=[],repairs=[],apply=process.argv.includes('--apply')
for(const [file,sha] of sources){
 const bytes=fs.readFileSync(path.join(directory,file))
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Archive hash differs: '+file)
 const entries=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.(fzp|fzpz|svg)$/i.test(f.name)})
 const names=Object.keys(entries),byBase=new Map()
 for(const name of names){const base=path.posix.basename(name);const list=byBase.get(base)||[];list.push(name);byBase.set(base,list)}
 let checked=0,pins=0
 for(const row of rows){
  if(matched.has(row[0]+':'+row[5]))continue
  const candidates=(byBase.get(path.posix.basename(row[2]))||[]).filter(n=>n===row[2]||n.endsWith('/'+row[2]))
  if(candidates.length!==1)continue
  const entry=candidates[0],identity=row[0]+':'+row[5]
  matched.add(identity)
  try{
   let fzp,svg
   if(/\.fzpz$/i.test(entry)){
    const nested=unzipSync(entries[entry],{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
    const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))||keys.find(k=>/\.svg$/i.test(k))
    if(!part||!art)throw Error('Missing nested source')
    fzp=strFromU8(nested[part]);svg=strFromU8(nested[art])
   }else{
    fzp=strFromU8(entries[entry])
    const image=fzp.match(/<breadboardView[^>]*>[\s\S]*?image=["']([^"']+)["']/i)?.[1]
    if(!image)throw Error('Missing breadboard reference')
    const leaf=path.posix.basename(image),flat='svg.'+image.replaceAll('/','.')
    const options=[...(byBase.get(leaf)||[]),...(byBase.get(flat)||[])].filter(n=>n.endsWith('/'+image)||path.posix.basename(n)===flat)
    const parent=path.posix.dirname(entry),local=options.filter(n=>path.posix.dirname(n)===parent)
    const art=local.length===1?local[0]:options.length===1?options[0]:null
    if(!art)throw Error('Ambiguous or missing breadboard')
    svg=strFromU8(entries[art])
   }
   const parsed=fritzing(fzp,svg),byId=new Map(parsed.pads.map(p=>[p.id,p]))
   if(byId.size!==row[9].length)throw Error('Terminal count differs')
   let mismatch=null
   for(const [id,label,x,y] of row[9]){
    const pin=byId.get(id)
    if(!pin||pin.label!==label)throw Error('Pin name differs: '+id)
    if(Math.abs(pin.x*row[7]/parsed.w-x)>1.1||Math.abs(pin.y*row[7]/parsed.w-y)>1.1)mismatch=id
   }
   if(mismatch){
    // Keep all electrical pin IDs stable. Only an exact source identity with
    // the same complete set of pin names may replace the conflicting artwork.
    if(parsed.moduleId!==row[5]||parsed.name!==row[1])throw Error('Pin position differs; identity needs review: '+mismatch)
    repairs.push({id:row[0],name:row[1],source:file,previousArtwork:row[6],sourceArtwork:parsed.asset.hash})
    if(!apply)throw Error('Pin position differs: '+mismatch)
    const asset=path.join('assets','parts',parsed.asset.hash+'.svg')
    if(!fs.existsSync(asset))fs.writeFileSync(asset,parsed.asset.content)
    row[6]=parsed.asset.hash;row[7]=parsed.w;row[8]=parsed.h
    row[9]=parsed.pads.map(pin=>[pin.id,pin.label,pin.x,pin.y])
    row[10]=parsed.internal;row[11]=parsed.widthMM;row[12]=parsed.heightMM
   }
   checked++;pins+=row[9].length
  }catch(error){
   issues.push({source:file,id:row[0],name:row[1],reason:error.message})
   if(apply)row[16]={...(row[16]||{}),sourceReview:error.message}
  }
 }
 results.push({source:file,sha256:sha,checked,pins})
}
const missing=rows.filter(r=>!matched.has(r[0]+':'+r[5])).map(r=>({id:r[0],name:r[1],file:r[2]}))
if(apply)for(const row of rows)if(!matched.has(row[0]+':'+row[5]))
 row[16]={...(row[16]||{}),sourceReview:'Source file not located in the pinned archives'}
if(apply&&repairs.length)writeLibrary('imported-library.js',allRows)
const report={scope:'Legacy imported Fritzing maps compared with pinned source files. Source agreement is not manufacturer certification.',applied:apply,definitions:rows.length,results,repairs,unmatched:missing,issues}
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({definitions:rows.length,results,repairs:repairs.length,unmatched:missing.length,issues:issues.length}))
