// Replay the pinned Adafruit library. A manufacturer drawing match establishes
// source agreement, not PCB measurements or electrical ratings.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{DOMParser}=require('@xmldom/xmldom')
const {fritzing}=require('../physical-assets'),{loadRows}=require('./import-collections.cjs')
const signature=require('../pin-agreement-signature')
const revision='177b43989c4e827ac2f1cb4581ed4ea3efc07ac6'
const sha256='82e9cc450944b40a0a202f44c30d6fdcaacfb48ac0c62a9049d3af19a6f6e829'
const root=path.resolve(__dirname,'..')
const vm=require('node:vm'),repairContext={window:{}}
vm.runInNewContext(fs.readFileSync(path.join(root,'source-pin-repairs.js'),'utf8'),repairContext)
const repairs=new Map((repairContext.window.CircuitMindSourcePinRepairs||[]).map(r=>[r.id+'|'+r.variant+'|'+r.previousArtwork,r]))
function build(bytes,rows){
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha256)throw Error('Unpinned Adafruit archive')
 const entries=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.fzpz$/i.test(f.name)})
 const records=[],rejected={}
 const reject=reason=>{rejected[reason]=(rejected[reason]||0)+1}
 for(const original of rows){
  let row=original
  const repair=repairs.get(row[0]+'|'+row[5]+'|'+row[6])
  if(repair){row=row.slice();row[6]=repair.artwork;row[7]=repair.w;row[8]=repair.h;row[9]=repair.pads}
  if(!/^Adafruit\s/i.test(row[1])||!/^\w+-Library-[a-f0-9]+\/parts\/[^/]+\.fzpz$/i.test(row[2])){reject('outside-current-branded-parts');continue}
  try{
   const nested=unzipSync(entries[row[2]],{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
   const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))
   if(!part||!art)throw Error('missing-source')
   const fzp=strFromU8(nested[part]),svg=strFromU8(nested[art])
   const doc=new DOMParser().parseFromString(fzp,'text/xml'),module=doc.documentElement
   const title=doc.getElementsByTagName('title')[0]?.textContent?.trim()
   if(module.getAttribute('moduleId')!==row[5]||title!==row[1])throw Error('identity-mismatch')
   const parsed=fritzing(fzp,svg)
   if(parsed.asset.hash!==row[6]||parsed.pads.length!==row[9].length)throw Error('artwork-or-pin-mismatch')
   const pins=new Map(parsed.pads.map(p=>[p.id,p]))
   if(row[9].some(([id,label,x,y])=>{const p=pins.get(id);return !p||p.label!==label||
    Math.abs(p.x*row[7]/parsed.w-x)>1.1||Math.abs(p.y*row[7]/parsed.w-y)>1.1}))throw Error('pin-position-mismatch')
   const file=row[2].slice(row[2].indexOf('/')+1).split('/').map(encodeURIComponent).join('/')
   records.push({id:row[0],variant:row[5],artwork:row[6],signature:signature(row[9]),
    title,terminalCount:row[9].length,pins:row[9].map(([id,label,x,y])=>[id,label,+(x/row[7]).toFixed(8),+(y/row[8]).toFixed(8)]),source:'https://github.com/adafruit/Fritzing-Library/blob/'+revision+'/'+file})
  }catch(e){reject(['missing-source','identity-mismatch','artwork-or-pin-mismatch','pin-position-mismatch'].includes(e.message)?e.message:'invalid-source')}
 }
 records.sort((a,b)=>a.id.localeCompare(b.id))
 return {scope:'Pinned Adafruit-branded Fritzing drawing agreement. Does not establish PCB measurements or electrical ratings.',
  revision,sha256,license:'CC BY-SA 3.0',records,rejected}
}
if(require.main===module){
 const archive=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(root,'.review/physical/adafruit.zip')
 const result=build(fs.readFileSync(archive),loadRows(path.join(root,'adafruitLibrary.js'),'adafruitLibrary'))
 const output=JSON.stringify(result)+'\n',target=path.join(root,'manufacturer-drawing-evidence.json')
 if(process.argv.includes('--write'))fs.writeFileSync(target,output)
 else if(fs.readFileSync(target,'utf8')!==output)throw Error('Manufacturer drawing evidence is stale')
 console.log(JSON.stringify({matched:result.records.length,rejected:result.rejected,revision}))
}
module.exports={build,revision,sha256}
