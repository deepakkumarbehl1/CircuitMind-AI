// Compare legacy published terminal maps with the pinned Fritzing source files.
// Source agreement does not certify the physical hardware or electrical ratings.
const fs=require('node:fs'),crypto=require('node:crypto'),{unzipSync,strFromU8}=require('fflate')
const {fritzing}=require('../physical-assets'),{loadRows}=require('./import-collections.cjs')
const [coreFile,adaFile,output]=process.argv.slice(2)
if(!coreFile||!adaFile||!output)throw Error('Usage: node tools/verify-fritzing-source-replay.cjs <core.zip> <adafruit.zip> <report.json>')
const sources=[
 {kind:'core',file:coreFile,sha:'7e556f4b8efb3c2210e39c7d5061e84a39673bbb5814ddc81f812da43f9da13b',library:'coreLibrary.js',variable:'coreLibrary'},
 {kind:'adafruit',file:adaFile,sha:'82e9cc450944b40a0a202f44c30d6fdcaacfb48ac0c62a9049d3af19a6f6e829',library:'adafruitLibrary.js',variable:'adafruitLibrary'}
]
const results=[],issues=[]
for(const source of sources){
 const bytes=fs.readFileSync(source.file)
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==source.sha)throw Error('Unpinned '+source.kind+' archive')
 const entries=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.(fzp|fzpz|svg)$/i.test(f.name)})
 const names=Object.keys(entries),root=names[0].split('/')[0]+'/'
 let verified=0,pins=0
 for(const row of loadRows(source.library,source.variable)){
  try{
   let fzp,svg
   if(source.kind==='core'){
    const entry=entries[root+'core/'+row[2]]
    if(!entry)throw Error('Missing source FZP')
    fzp=strFromU8(entry)
    const image=fzp.match(/<breadboardView[^>]*>[\s\S]*?image=["']([^"']+)["']/)?.[1]
    const art=entries[root+'svg/core/'+image]
    if(!art)throw Error('Missing source breadboard')
    svg=strFromU8(art)
   }else{
    const entry=entries[row[2]]
    if(!entry)throw Error('Missing source FZPZ')
    const nested=unzipSync(entry,{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
    const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))||keys.find(k=>/\.svg$/i.test(k))
    if(!part||!art)throw Error('Missing nested source')
    fzp=strFromU8(nested[part]);svg=strFromU8(nested[art])
   }
   const parsed=fritzing(fzp,svg),byId=new Map(parsed.pads.map(p=>[p.id,p]))
   if(byId.size!==row[9].length)throw Error('Terminal count differs')
   const tolerance=source.kind==='core'?.04:1.1
   for(const [id,label,x,y] of row[9]){
    const pin=byId.get(id)
    if(!pin||pin.label!==label)throw Error('Pin name differs: '+id)
    if(Math.abs(pin.x*row[7]/parsed.w-x)>tolerance||Math.abs(pin.y*row[7]/parsed.w-y)>tolerance)throw Error('Pin position differs: '+id)
   }
   verified++;pins+=row[9].length
  }catch(e){issues.push({source:source.kind,id:row[0],name:row[1],reason:e.message})}
 }
 results.push({source:source.kind,sha256:source.sha,verified,pins})
}
const report={scope:'Pinned source replay of legacy terminal names and positions, within source display rounding. Hardware verification remains separate.',results,issues}
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({...report,issues:issues.length}))
