// Reconcile legacy served artwork with exact pinned Fritzing parts.
// Only exact identity and complete matching pin names are eligible.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const {loadRows}=require('./import-collections.cjs')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const base=process.argv[2]||'.review/physical',write=process.argv.includes('--write')
const specs=[
 {file:'core.zip',sha:'7e556f4b8efb3c2210e39c7d5061e84a39673bbb5814ddc81f812da43f9da13b',library:'coreLibrary.js',variable:'coreLibrary',core:true},
 {file:'adafruit.zip',sha:'82e9cc450944b40a0a202f44c30d6fdcaacfb48ac0c62a9049d3af19a6f6e829',library:'adafruitLibrary.js',variable:'adafruitLibrary'}
]
const repairs=[],skipped=[],done=new Set(),imported=loadRows('imported-library.js')
for(const spec of specs){
 const bytes=fs.readFileSync(path.join(base,spec.file));if(sha(bytes)!==spec.sha)throw Error('Archive hash differs: '+spec.file)
 const z=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.(fzp|fzpz|svg)$/i.test(f.name)})
 const names=Object.keys(z),root=names[0].split('/')[0]+'/',byBase=new Map()
 for(const n of names){const b=path.posix.basename(n);byBase.set(b,[...(byBase.get(b)||[]),n])}
 const sourceRows=loadRows(spec.library,spec.variable).map(r=>({r,library:spec.library}))
 for(const {r,library} of [...sourceRows,...imported.map(r=>({r,library:'imported-library.js'}))]){
  const key=r[0]+'|'+r[5]+'|'+r[6]
  if(done.has(key)||r[16]?.sourceReview||! /\.fzp(?:z)?$/i.test(r[2]))continue
  const candidates=library==='coreLibrary.js'?[root+'core/'+r[2]]:library==='adafruitLibrary.js'?[r[2]]:
   (byBase.get(path.posix.basename(r[2]))||[]).filter(n=>n===r[2]||n.endsWith('/'+r[2]))
  if(candidates.length!==1||!z[candidates[0]])continue
  try{
   const entry=candidates[0];let f,svg
   if(/\.fzpz$/i.test(entry)){
    const nested=unzipSync(z[entry],{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
    const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))
    if(!part||!art)continue
    f=strFromU8(nested[part]);svg=strFromU8(nested[art])
   }else{
    f=strFromU8(z[entry])
    const image=f.match(/<breadboardView[^>]*>[\s\S]*?image=["']([^"']+)["']/i)?.[1]
    const art=spec.core?root+'svg/core/'+image:null
    if(!image||!art||!z[art])continue
    svg=strFromU8(z[art])
   }
   const p=fritzing(f,svg)
   if(p.moduleId!==r[5]||p.name!==r[1])continue
   done.add(key)
   const map=new Map(p.pads.map(a=>[a.id,a]))
   if(map.size!==r[9].length||!r[9].every(([id,label])=>map.get(id)?.label===label)){skipped.push({id:r[0],variant:r[5],reason:'Pin names differ'});continue}
   const same=r[9].every(([id,label,x,y])=>Math.abs(map.get(id).x*r[7]/p.w-x)<=.04&&Math.abs(map.get(id).y*r[7]/p.w-y)<=.04)
   if(same&&r[6]===p.asset.hash)continue
   repairs.push({id:r[0],variant:r[5],name:r[1],previousArtwork:r[6],artwork:p.asset.hash,w:p.w,h:p.h,pads:p.pads.map(a=>[a.id,a.label,a.x,a.y]),internal:p.internal,widthMM:p.widthMM,heightMM:p.heightMM,sourceFile:entry,sourceArchive:spec.file,sourceSha256:spec.sha})
   if(write){const dest=path.join('assets','parts',p.asset.hash+'.svg');if(!fs.existsSync(dest))fs.writeFileSync(dest,p.asset.content)}
  }catch(e){skipped.push({id:r[0],variant:r[5],reason:e.message})}
 }
}
if(write){
 const body='// Derived from pinned Fritzing sources, CC BY-SA 3.0. See ASSET_CREDITS.md.\n(function(){const repairs='+JSON.stringify(repairs)+';if(typeof module!==\'undefined\')module.exports=repairs;else window.CircuitMindSourcePinRepairs=repairs})()\n'
 fs.writeFileSync('source-pin-repairs.js',body)
}
console.log(JSON.stringify({repairs:repairs.length,skipped:skipped.length,archives:specs.map(s=>s.file)}))

