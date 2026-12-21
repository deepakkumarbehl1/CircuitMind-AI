// Compare the exact served artwork and physical terminals with pinned Fritzing
// source archives. A matching drawing is source agreement, not hardware proof.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const {loadRows}=require('./import-collections.cjs')
const {breadboardSource}=require('./fritzing-source-path.cjs')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const base=path.resolve(process.argv[2]||'.review/physical')
const output=path.resolve(process.argv[3]||'.review/source-artwork-audit.json')
const sources=[
 {file:'core.zip',sha:'7e556f4b8efb3c2210e39c7d5061e84a39673bbb5814ddc81f812da43f9da13b',library:'coreLibrary.js',variable:'coreLibrary',kind:'core'},
 {file:'adafruit.zip',sha:'82e9cc450944b40a0a202f44c30d6fdcaacfb48ac0c62a9049d3af19a6f6e829',library:'adafruitLibrary.js',variable:'adafruitLibrary',kind:'adafruit'},
 ...[
  ['Fritzing_Parts-main.zip','ada9888bb0914ac099547a36204875f0cc2ae731f12dd0cfbb4166b095690165'],
  ['Fritzing-master.zip','1ce649ca55956410f2587ea24524d528de5973c00ee748b4300488efc6391508'],
  ['fritzing-parts-main.zip','0ddb2722b946b7e591cb0594f045f80842ee3dd9d999aa1537e60741dc240544'],
  ['fritzing_parts-master.zip','28009341d78bd5f3851bb42accb265381bf77e16015a5793283c9c2050da8300'],
  ['requested-sources/GreenShoeGarage--Fritzing-Parts-Modern-Arduino-Boards-65e4695c74728fb2cd41ecfc7ce55f5aea28b849.zip','50fb714c98e5f823b37381c211ad9e48ccee5181714e20fa7a3df98dbecc489e'],
  ['requested-sources/OgreTransporter--fritzing-parts-extra-d2b6cd12f8b231a97ab975f715358e4212efd0df.zip','462f8664aca4530c86a5861c5d1953ec11231b7c7477c3c83aebd6616e1f9b7f'],
  ['requested-sources/MatsRobot--Fritzing_Part_Catalogue-9e02881669420e177a9a0958e5f01fc75f609154.zip','abbd6690c09bc5ff2d90ffeec31308f5a8586a4223f60800b70ffa173b56efa2']
 ].map(([file,sha])=>({file,sha,kind:'imported',library:'imported-library.js'}))
]
const imported=loadRows('imported-library.js').filter(r=>(!r[16]?.kind||r[16].kind==='illustrative-visual')&&/\.fzp(?:z)?$/i.test(String(r[2])))
const repairs=new Map(require('../source-pin-repairs.js').map(r=>[r.id+'|'+r.variant+'|'+r.previousArtwork,r]))
const busOverlay=new Map(require('../source-internal-buses.js').map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))
const labelReviews=require('../source-label-repairs.js'),verifiedLabelReviews=[]
const labelOverlay=new Map(labelReviews.map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))
function effective(row){const r=repairs.get(row[0]+'|'+row[5]+'|'+row[6]);if(!r)return row;const copy=row.slice();copy[6]=r.artwork;copy[7]=r.w;copy[8]=r.h;copy[9]=r.pads;copy[10]=r.internal;return copy}
const seen=new Set(),results=[],exceptions=[],busRepairs=[],busConflicts=[]
const pinAgreement=[],pinSignature=require('../pin-agreement-signature.js')
const canonicalBuses=groups=>JSON.stringify((Array.isArray(groups)?groups:[]).filter(Array.isArray).map(g=>[...new Set(g)].sort()).filter(g=>g.length>1).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))))
function parseSource(entry,entries,kind,root){
 if(kind==='core'&&!/\.fzpz$/i.test(entry)){
  const fzp=strFromU8(entries[entry]),image=fzp.match(/<breadboardView[^>]*>[\s\S]*?image=["']([^"']+)["']/i)?.[1]
  // The core archive also includes contrib parts whose artwork lives under
  // svg/contrib. Resolve against the part's own folder before parsing.
  const svg=breadboardSource(entries,root,entry,image)
  if(!image||!svg)throw Error('Missing breadboard source')
  return fritzing(fzp,strFromU8(svg))
 }
 if(/\.fzpz$/i.test(entry)){
  const nested=unzipSync(entries[entry],{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
  const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))
  if(!part||!art)throw Error('Missing nested breadboard')
  return fritzing(strFromU8(nested[part]),strFromU8(nested[art]))
 }
 const fzp=strFromU8(entries[entry]),image=fzp.match(/<breadboardView[^>]*>[\s\S]*?image=["']([^"']+)["']/i)?.[1]
 const flat='svg.'+String(image).replaceAll('/','.')
 const candidates=Object.keys(entries).filter(n=>n.endsWith('/'+image)||path.posix.basename(n)===flat)
 const local=candidates.filter(n=>path.posix.dirname(n)===path.posix.dirname(entry))
 const art=local.length===1?local[0]:candidates.length===1?candidates[0]:null
 if(!image||!art)throw Error('Ambiguous or missing breadboard source')
 return fritzing(fzp,strFromU8(entries[art]))
}
for(const source of sources){
 const file=path.join(base,source.file)
 if(!fs.existsSync(file)){results.push({source:source.file,available:false});continue}
 const bytes=fs.readFileSync(file)
 if(hash(bytes)!==source.sha)throw Error('Archive hash mismatch: '+source.file)
 const entries=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.(fzp|fzpz|svg)$/i.test(f.name)})
 const names=Object.keys(entries),root=names[0]?.split('/')[0]+'/'
 const rows=source.kind==='imported'?imported.map(row=>({row,library:'imported-library.js'})):
  [...loadRows(source.library,source.variable).map(row=>({row,library:source.library})),
   ...imported.map(row=>({row,library:'imported-library.js'}))]
 const byBase=new Map()
 for(const n of names){const b=path.posix.basename(n);if(!byBase.has(b))byBase.set(b,[]);byBase.get(b).push(n)}
 const count={source:source.file,available:true,sha256:source.sha,matched:0,exactArtwork:0,matchingPins:0,servedHashValid:0,review:0}
 for(const {row:original,library} of rows){
  const row=effective(original)
  const key=library+':'+row[0]+':'+row[5]
  if(seen.has(key))continue
  const candidates=library==='coreLibrary.js'?[root+'core/'+row[2]]:library==='adafruitLibrary.js'?[row[2]]:(byBase.get(path.posix.basename(row[2]))||[]).filter(n=>n===row[2]||n.endsWith('/'+row[2]))
  if(candidates.length!==1||!entries[candidates[0]])continue
  try{
   const parsed=parseSource(candidates[0],entries,source.kind,root)
   if(parsed.moduleId!==row[5])continue
   seen.add(key);count.matched++
   const asset=path.join('assets','parts',String(row[6])+'.svg')
   const served=fs.existsSync(asset)&&hash(fs.readFileSync(asset))===row[6]
   if(served)count.servedHashValid++
   const sameArt=served&&parsed.asset.hash===row[6]
   if(sameArt)count.exactArtwork++
   const pins=new Map(parsed.pads.map(p=>[p.id,p]))
   const pinDifferences=[];let normalizedLabels=0
   const pinMatches=row[9].map(([id,label,x,y])=>{
    const p=pins.get(id),tolerance=source.kind==='core'?.04:1.1
    const sameLabel=p&&String(p.label).trim()===String(label).trim()
    if(sameLabel&&p.label!==label)normalizedLabels++
    const matches=sameLabel&&Math.abs(p.x*row[7]/parsed.w-x)<=tolerance&&Math.abs(p.y*row[7]/parsed.w-y)<=tolerance
    if(!matches)pinDifferences.push({id,label,position:[x,y],sourceLabel:p?.label??null,sourcePosition:p?[p.x*row[7]/parsed.w,p.y*row[7]/parsed.w]:null})
    return matches
   })
   const samePins=pins.size===row[9].length&&pinMatches.every(Boolean)
   count.normalizedLabels=(count.normalizedLabels||0)+normalizedLabels
   const labelReview=labelOverlay.get(row[0]+'|'+row[5]+'|'+row[6])
   if(labelReview){
    if(!sameArt||!samePins||!normalizedLabels||labelReview.sha256!==source.sha||labelReview.source!==source.file||original[16]?.sourceReview!==labelReview.review)throw Error('Pinned label review no longer matches source')
    verifiedLabelReviews.push(labelReview.id)
   }
   if(samePins)count.matchingPins++
   if(sameArt&&samePins&&!original[16]?.sourceReview){
    pinAgreement.push({id:row[0],variant:row[5],artwork:row[6],signature:pinSignature(row[9]),source:source.file})
   }
   if(sameArt&&samePins&&canonicalBuses(parsed.internal)!==canonicalBuses(row[10])){
    const evidence={id:row[0],variant:row[5],artwork:row[6],buses:parsed.internal,source:source.file,sourceSha256:source.sha}
    const overlay=busOverlay.get(row[0]+'|'+row[5]+'|'+row[6])
    if(overlay&&canonicalBuses(overlay.buses)===canonicalBuses(parsed.internal)){busRepairs.push({...evidence,alreadyApplied:true});}
    else
    if(canonicalBuses(row[10])==='[]'&&canonicalBuses(parsed.internal)!=='[]')busRepairs.push(evidence)
    else busConflicts.push(evidence)
   }
   if(!sameArt||!samePins){count.review++;exceptions.push({id:row[0],variant:row[5],library,name:row[1],source:source.file,servedHashValid:served,exactArtwork:sameArt,matchingPins:samePins,sourcePinCount:pins.size,recordPinCount:row[9].length,pinDifferences,sourceArtwork:parsed.asset.hash,servedArtwork:row[6]})}
  }catch(error){exceptions.push({id:row[0],name:row[1],source:source.file,error:error.message,stage:'candidate-source-parse'})}
 }
 results.push(count)
}
const unmatched=imported.filter(r=>!seen.has('imported-library.js:'+r[0]+':'+r[5])).map(r=>({id:r[0],name:r[1],file:r[2]}))
const applied=busRepairs.filter(r=>r.alreadyApplied).length
if(verifiedLabelReviews.length!==labelReviews.length)throw Error('Not all pinned label reviews were verified')
const report={scope:'Pinned Fritzing source SVG sanitization hash and terminal ID/name/coordinate agreement. Whitespace is trimmed for label comparison. Shared or generated artwork and hardware electrical certification require separate review.',results,unmatched,exceptions,verifiedLabelReviews,internalBuses:{sourceDeclarations:busRepairs.length,applied,missing:busRepairs.length-applied,conflicting:busConflicts.length}}
if(process.argv.includes('--write-pin-agreement')){
 if(results.some(r=>!r.available))throw Error('Cannot publish pin agreement with missing source archives')
 const evidence={scope:'Pinned Fritzing drawing agreement only; physical hardware and electrical ratings require separate verification.',sources:results.map(r=>({file:r.source,sha256:r.sha256})),records:pinAgreement}
 fs.writeFileSync('source-pin-agreement.json.tmp',JSON.stringify(evidence)+'\n')
 fs.renameSync('source-pin-agreement.json.tmp','source-pin-agreement.json')
}
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({results,unmatched:unmatched.length,exceptions:exceptions.length}))
if(process.argv[4]&&!process.argv[4].startsWith('--'))fs.writeFileSync(path.resolve(process.argv[4]),JSON.stringify({busRepairs,busConflicts},null,2)+'\n')
if(process.argv.includes('--write-buses')){
 if(results.some(r=>!r.available)||busConflicts.length)throw Error('Cannot replace bus evidence with incomplete or conflicting sources.')
 const lines=busRepairs.map(({alreadyApplied,...r})=>JSON.stringify(r))
 const body='// Source-declared Fritzing buses. Generated by tools/audit-source-artwork.cjs.\n'+
  '(function(){const buses=[\n'+lines.join(',\n')+'\n];if(typeof module!=="undefined")module.exports=buses;else window.CircuitMindSourceInternalBuses=buses})()\n'
 fs.writeFileSync('source-internal-buses.js.tmp',body);fs.renameSync('source-internal-buses.js.tmp','source-internal-buses.js')
}
