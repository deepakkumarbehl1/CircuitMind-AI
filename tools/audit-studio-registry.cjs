// Audit the same registry and search API used by Circuit Studio.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
const {reviewDefinition}=require('./registry-quality-review.cjs')
const {exactVariantIsIndexed}=require('./search-index-audit.cjs')
const root=path.resolve(__dirname,'..'),context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
 'electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js','board-layouts.js','board-pullups.js',
 'manufacturer-drawing-geometry.js','drawing-projection.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
 'package-art-manifest.js','shared-module-art-manifest.js','source-backed-profile-fallback.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
const library=context.window.CircuitMindPhysicalLibrary,items=[]
for(let offset=0;offset<library.stats.allIndexedDefinitions;offset+=500)items.push(...library.page('',{offset,limit:500,includeTemplates:true}).items)
const issues=[],ids=new Set(),assets=new Set(),statuses={},kinds={},pinEvidence={named:0,numberOnly:0,unknownRole:0,componentNamed:0,componentNumberOnly:0,componentUnknownRole:0,coincidentPositionDefinitions:0,componentCoincidentPositionDefinitions:0},start=Date.now()
const reviewRows=[],reviewCounts={}
// The original two KiCad package drawings were named by source identity, not content.
const legacyDigests={
 d9d90e4232e4b96b67d55a5565e32b35f8347becd7af40e25354eca95d713d50:'b800763dd8df728e74f88d7e5c6fc4bc5ce2ce4c467b5f8b5e9f91d5a506717f',
 '91595df85a15d3a267bc55eaeb081abb1f7e3307350fe6cd3461a86ec2447ed1':'e968c2708970ddcf2f6784f3645ce8eea5dee5812c8448dac36a8060f4f0909c'
}
let searchVerified=0,terminalMappings=0,localArtwork=0,hashVerified=0,legacySourceAddressed=0
for(const p of items){
 const review=reviewDefinition(p)
 if(review){
  reviewRows.push(review)
  for(const flag of Object.keys(review.flags)){
   const count=reviewCounts[flag]||{all:0,components:0}
   count.all++;if(p.profileKind!=='footprint-template')count.components++
   reviewCounts[flag]=count
  }
 }
 if(ids.has(p.id))issues.push({id:p.id,reason:'duplicate searchable ID'})
 ids.add(p.id);statuses[p.assetStatus]=(statuses[p.assetStatus]||0)+1
 kinds[p.profileKind]=(kinds[p.profileKind]||0)+1
 const positions=new Set()
 for(const pin of p.pads){
  const numberOnly=/^(?:pin|connector|pad)?\s*\d+$/i.test(pin.label),unknown=pin.kind==='unknown'||!pin.electricalType
  if(numberOnly)pinEvidence.numberOnly++;else pinEvidence.named++
  if(unknown)pinEvidence.unknownRole++
  if(p.profileKind!=='footprint-template'){
   if(numberOnly)pinEvidence.componentNumberOnly++;else pinEvidence.componentNamed++
   if(unknown)pinEvidence.componentUnknownRole++
  }
  positions.add(pin.x+','+pin.y)
 }
 if(positions.size<p.pads.length){
  pinEvidence.coincidentPositionDefinitions++
  if(p.profileKind!=='footprint-template')pinEvidence.componentCoincidentPositionDefinitions++
 }
 if(p.pads.length&&p.pads.every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.y>=0&&a.x<=p.w&&a.y<=p.h))terminalMappings++
 else issues.push({id:p.id,reason:'invalid terminal geometry'})
 if(p.asset){
  const file=path.join(root,p.asset.replace(/^\//,''))
  if(!fs.existsSync(file))issues.push({id:p.id,reason:'missing artwork'})
  else{localArtwork++;assets.add(p.asset)}
 }
 // `matching()` includes a result when the normalized query occurs in this
 // exact indexed text. The variant itself is the query, so check that
 // predicate directly for every record instead of re-running a full ranked
 // scan and sort thousands of times. Real-browser tests separately verify
 // that representative identities appear as visible Studio results.
 if(exactVariantIsIndexed(p))searchVerified++
 else issues.push({id:p.id,reason:'variant not found through Studio search'})
}
for(const asset of assets){
 const match=asset.match(/\/([a-f0-9]{64})\.svg$/)
 if(!match)continue
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,asset.slice(1)))).digest('hex')
 if(hash===match[1])hashVerified++
 else if(legacyDigests[match[1]]===hash)legacySourceAddressed++
 else issues.push({asset,reason:'artwork content hash mismatch'})
}
const defaultTemplates=library.page('',{limit:500}).items.filter(p=>p.profileKind==='footprint-template').length
if(defaultTemplates||library.page('',{templatesOnly:true,limit:1}).items.some(p=>p.profileKind!=='footprint-template'))issues.push({reason:'template search separation failed'})
const componentSources={},componentKinds={};let boardEvidenceDefinitions=0,documentedElectricalDefinitions=0
for(const p of items.filter(p=>p.profileKind!=='footprint-template')){
 const source=(String(p.source||'unknown').match(/^https:\/\/github\.com\/[^/]+\/[^/]+/i)?.[0]||p.source||'unknown').toLowerCase()
 componentSources[source]=(componentSources[source]||0)+1
 componentKinds[p.profileKind]=(componentKinds[p.profileKind]||0)+1
 if(p.boardPinEvidence)boardEvidenceDefinitions++
 if(p.documentedElectricalProfile?.source)documentedElectricalDefinitions++
}
const report={scope:'Production registry and search-index inclusion predicate; geometry and file checks do not verify manufacturer pinouts.',
 searchVerification:'All exact variant strings were checked against the same normalized indexed-text fields and substring predicate used by catalog.js. Ranked result ordering and interaction are covered separately by real-browser acceptance cases.',
 componentSources,componentKinds,boardEvidenceDefinitions,documentedElectricalDefinitions,
 stats:{...library.stats},searchableItems:items.length,distinctIds:ids.size,searchVerified,terminalMappings,localArtwork,
 uniqueArtworkPaths:assets.size,hashVerified,legacySourceAddressed,statuses,kinds,pinEvidence,reviewCounts,qualityLimits:{quarantinedArtworkDefinitions:statuses['ambiguous-source-artwork']||0,manufacturerPinoutVerification:'Not established by this structural audit',coincidentPositions:'Review required; repeated physical pads can be legitimate'},elapsedMs:Date.now()-start,issues}
const output=process.argv[2]
if(output)fs.writeFileSync(path.resolve(output),JSON.stringify(report,null,2)+'\n')
if(process.argv[3])fs.writeFileSync(path.resolve(process.argv[3]),reviewRows.map(row=>JSON.stringify(row)).join('\n')+'\n')
console.log(JSON.stringify({...report,issues:issues.length},null,2))
if(issues.length)process.exitCode=1
