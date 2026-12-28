// Report current runtime evidence without overwriting historical audit records.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const boardProofs=require('../board-pin-evidence')
const pinSignature=require('../pin-agreement-signature')
const {evidenceFor,manufacturerReviews,reviewGeometry,reviewLandOverlap,applyManufacturerReview}=require('../device-electrical-evidence')
const root=path.resolve(__dirname,'..')
function publicSource(value){
 try{return new URL(value).protocol==='https:'}catch{return false}
}
function sourceEquivalent(a,b){
 try{return new URL(a).origin+new URL(a).pathname===new URL(b).origin+new URL(b).pathname}catch{return a===b}
}
const requiredChecks=['identity','revision','artwork','pinout','operatingLimits','absoluteLimits',
 'current','thermal','interfaces','supportingCircuitry']
const mandatory=new Set(['identity','revision','artwork','pinout','operatingLimits'])
function runtimeEvidence(profile){
 // Test and correction callers may intentionally pass a modified evidence
 // object (for example a conflict or missing lead overlap). Preserve those
 // explicit negative states instead of rebuilding the pristine runtime review.
 const supplied=profile?.libraryElectricalEvidence
 if(supplied?.conflicts?.length||supplied?.verification?.leadOverlap===null||
    supplied?.verification?.source&&supplied.verification.source!==evidenceFor(profile)?.verification?.source)
  return supplied
 try{return evidenceFor(profile)||supplied||null}catch{return supplied||null}
}
function summarize(profile,proofs=boardProofs){
 const baseEvidence=runtimeEvidence(profile)
 const e=baseEvidence&&baseEvidence.status!=='verified'&&manufacturerReviews[profile.id]
  ?applyManufacturerReview(profile,baseEvidence,manufacturerReviews[profile.id],pinSignature)
  :baseEvidence
 if(!e)return null
 const proof=proofs.find(p=>p.variant===profile.variant&&p.name===profile.name)
 const pins=new Map((profile.pads||[]).map(p=>[p.id,p.label]))
 const matching=proof&&publicSource(proof.source)?proof.pins.filter(p=>pins.get(p.id)===p.label):[]
 const packageProof=e.packagePinout
 const packageMatched=['bare-ic','discrete-component'].includes(profile.profileKind)&&packageProof?.scope==='manufacturer-package-pinout'&&
  publicSource(packageProof.source)&&packageProof.matchedPins===pins.size&&packageProof.totalPins===pins.size&&pins.size>0&&
  pinSignature((profile.pads||[]).map(p=>[p.id,p.label,p.x,p.y]))===packageProof.signature
 const pcbMatched=matching.length===pins.size&&new Set(matching.map(p=>p.id)).size===pins.size&&pins.size>0&&
  matching.every(p=>p.status==='board-position-matched')
 const fields=Object.entries(e.fields||{}).filter(([,v])=>publicSource(v.source))
 // A partial profile, even with a PCB match, cannot certify the full device.
 const checks=e.verification?.checks||{}
 const review=manufacturerReviews[profile.id]
 const deviceReview=e.verification?.scope==='manufacturer-device-profile'&&review&&
  review.name===profile.name&&review.variant===profile.variant&&review.asset===profile.asset&&
  sourceEquivalent(review.source,e.verification.source)&&
  pinSignature((profile.pads||[]).map(p=>[p.id,p.label,p.x,p.y]))===(review.runtimeSignature||review.signature)&&!!reviewGeometry(profile,review.geometry)&&
  (!review.geometry.leadEnvelope||JSON.stringify(reviewLandOverlap(profile,review.geometry))===JSON.stringify(e.verification.leadOverlap)&&!!e.verification.leadOverlap)
 const boardReview=e.verification?.scope==='manufacturer-board-profile'&&!!pcbMatched
 const complete=e.status==='verified'&&e.verification?.reviewed===true&&!!e.verification.revision&&
  e.identity===profile.name&&e.variant===profile.variant&&(deviceReview||boardReview)&&!e.conflicts?.length&&
  publicSource(e.verification.source)&&requiredChecks.every(key=>{
   const c=checks[key]
   return c&&publicSource(c.source)&&typeof c.section==='string'&&c.section.trim()&&typeof c.detail==='string'&&c.detail.trim()&&(c.result==='verified'||
    (!mandatory.has(key)&&c.result==='not-applicable'&&typeof c.reason==='string'&&c.reason.trim()))
  })&&(pcbMatched||packageMatched)
 return {id:profile.id,variant:profile.variant,name:profile.name,profileKind:profile.profileKind||'unknown',status:complete?'verified':'partial',
  verification:complete?{scope:e.verification.scope,revision:e.verification.revision,source:e.verification.source}:null,
  source:e.source,fieldSources:Object.fromEntries(fields.map(([k,v])=>[k,v.source])),
  documentedBoardPowerPath:!!e.boardPowerPath,
  manufacturerLandPatternComparison:e.landPatternComparison||null,
  terminalCount:pins.size,packagePinoutMatches:packageMatched?pins.size:0,pcbPositionMatches:matching.filter(p=>p.status==='board-position-matched').length,
  completePcbPositionCoverage:pins.size>0&&matching.length===pins.size&&new Set(matching.map(p=>p.id)).size===pins.size&&matching.every(p=>p.status==='board-position-matched'),
  pcbLayoutView:profile.boardLayoutEvidence?(profile.boardLayoutEvidence.partial?'partial':'complete'):null,
  assembledUnverifiedPcbPositions:profile.boardLayoutEvidence?.assembledUnverifiedPinIds?.length||0,
  documentedOnboardPullups:e.onboardPullups?.connections?.length||0,
  pcbNetOnlyMatches:matching.filter(p=>p.status==='port-net-matched-location-unverified').length,
  pcbSource:proof?.source||null,unknownFields:e.unknownFields||[],conflicts:e.conflicts||[]}
}
// A source-backed field or a matching drawing alone cannot certify hardware.
// Keep the missing evidence attached to each exact searchable record.
function verificationWorkItem(profile,summary=summarize(profile)){
 const e=runtimeEvidence(profile),proof=boardProofs.find(p=>p.variant===profile.variant&&p.name===profile.name)
 const blockers=[]
 if(!e)blockers.push('no-source-backed-electrical-profile')
 else if(summary?.status!=='verified')blockers.push('electrical-review-incomplete')
 if(e?.conflicts?.length)blockers.push('conflicting-evidence')
 if(!proof&&summary?.packagePinoutMatches>0&&summary.status!=='verified')blockers.push('package-land-pattern-review')
 else if(!proof&&!summary?.packagePinoutMatches)blockers.push(profile.profileKind==='footprint-template'?'no-component-identity':
  ['bare-ic','discrete-component'].includes(profile.profileKind)?'no-exact-manufacturer-package-proof':
  ['complete-module','controller'].includes(profile.profileKind)?'no-exact-manufacturer-pcb-proof':'no-exact-manufacturer-physical-proof')
 else if(proof&&!summary?.completePcbPositionCoverage)blockers.push('pcb-terminal-coverage-incomplete')
 if(profile.sourceReview||profile.assetStatus==='ambiguous-source-artwork')blockers.push('artwork-identity-review')
 return {id:profile.id,variant:profile.variant,name:profile.name,
  status:summary?.status==='verified'?'verified':e?'partial':'unverified',
  category:profile.category||profile.type||'unknown',kind:profile.profileKind||'unclassified',artwork:profile.assetStatus||'unknown',
  source:e?.source||null,blockers}
}
function loadRegistry(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
  'imported-library.js','electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js','board-layouts.js','board-pullups.js',
  'manufacturer-drawing-geometry.js','drawing-projection.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','source-backed-profile-fallback.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary
}
function run(){
 const lib=loadRegistry(),profiles=[],verificationQueue=[];let total=0
 const drawingRecords=require('../manufacturer-drawing-evidence.json').records
 const drawingIndex={drawingGeometry:require('../manufacturer-drawing-geometry'),manufacturerDrawings:new Map(drawingRecords.map(r=>[r.variant+'|'+r.artwork,r]))}
 const drawingMatch=require('../pin-agreement').manufacturerDrawingMatch,drawingMatches=[],drawingCandidates=new Map()
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500});total=page.total
  for(const p of page.items){const drawing=drawingMatch(drawingIndex,p,lib);drawingCandidates.set(p.variant,p);if(drawing)drawingMatches.push({id:p.id,variant:p.variant,source:drawing.source});const result=summarize(p);if(result)profiles.push(result)
   verificationQueue.push(verificationWorkItem(p,result))}
  if(offset+500>=total)break
 }
 const matchedVariants=new Set(drawingMatches.map(r=>r.variant))
 const drawingExclusionRecords=[]
 const drawingExclusions=drawingRecords.filter(r=>!matchedVariants.has(r.variant)).reduce((counts,r)=>{
  const p=drawingCandidates.get(r.variant),reason=!p?'not-searchable':p.assetStatus!=='source-backed-physical-artwork'?p.assetStatus:'identity-or-geometry-mismatch'
  counts[reason]=(counts[reason]||0)+1;drawingExclusionRecords.push({variant:r.variant,title:r.title,reason,source:r.source});return counts
 },{})
 const referenceControllers=require('../components').definitions.filter(p=>p.type==='board'&&p.libraryElectricalEvidence).map(p=>({
  id:p.id,name:p.name,status:p.libraryElectricalEvidence.status,source:p.libraryElectricalEvidence.source,
  railSources:p.libraryElectricalEvidence.supplyRails.map(r=>r.source),
  matchedHeaderFunctions:p.headerDocumentation?.matched||0,geometryStatus:p.geometryStatus||null
 }))
 return {searchableRecords:total,sourceBackedProfiles:profiles.length,
  distinctVariants:new Set(profiles.map(p=>p.variant)).size,
  pinnedManufacturerDrawingRecords:drawingRecords.length,usableManufacturerDrawingMatches:drawingMatches.length,manufacturerDrawingExclusions:drawingExclusions,manufacturerDrawingExclusionRecords:drawingExclusionRecords,
  manufacturerDrawingScope:'Adafruit source drawing agreement only; not physical PCB or electrical verification.',
  fullyVerifiedProfiles:profiles.filter(p=>p.status==='verified').length,
  fullyVerifiedDeviceProfiles:profiles.filter(p=>p.status==='verified'&&p.verification?.scope==='manufacturer-device-profile').length,
  fullyVerifiedBoardProfiles:profiles.filter(p=>p.status==='verified'&&p.verification?.scope==='manufacturer-board-profile').length,
  verifiedProfileRecords:profiles.filter(p=>p.status==='verified').map(({id,name,variant,profileKind,verification})=>({id,name,variant,profileKind,...verification})),
  profilesWithPcbPositionEvidence:profiles.filter(p=>p.pcbPositionMatches>0).length,
  profilesWithCompletePcbPositionCoverage:profiles.filter(p=>p.completePcbPositionCoverage).length,
  profilesWithManufacturerPackagePinout:profiles.filter(p=>p.packagePinoutMatches===p.terminalCount&&p.terminalCount>0).length,
  profilesWithManufacturerLandPatternComparison:profiles.filter(p=>p.manufacturerLandPatternComparison).length,
  profilesMatchingManufacturerExampleLandPattern:profiles.filter(p=>p.manufacturerLandPatternComparison?.matchesExample).length,
  profilesWithDocumentedBoardPowerPaths:profiles.filter(p=>p.documentedBoardPowerPath).length,
  completePcbLayoutViews:profiles.filter(p=>p.pcbLayoutView==='complete').length,
  partialPcbLayoutViews:profiles.filter(p=>p.pcbLayoutView==='partial').length,
  pcbViewsWithUnverifiedAssembledPositions:profiles.filter(p=>p.assembledUnverifiedPcbPositions>0).length,
  profilesWithDocumentedOnboardPullups:profiles.filter(p=>p.documentedOnboardPullups>0).length,
  scope:'Runtime manufacturer-guide fields and separately matched PCB terminal evidence. Partial evidence does not certify complete electrical safety.',
  verificationQueueCounts:verificationQueue.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),{}),
  verificationQueueKinds:verificationQueue.reduce((a,r)=>(a[r.kind]=(a[r.kind]||0)+1,a),{}),
  referenceControllerProfiles:referenceControllers.length,referenceControllers,profiles,verificationQueue}
}
if(require.main===module){
 const report=run(),out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.join(root,'.review','electrical-coverage-current')
 fs.mkdirSync(out,{recursive:true})
 const {verificationQueue,...coverage}=report
 fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(coverage,null,2)+'\n')
 fs.writeFileSync(path.join(out,'verification-queue.jsonl'),verificationQueue.map(r=>JSON.stringify(r)).join('\n')+'\n')
 console.log(JSON.stringify({...coverage,profiles:undefined,referenceControllers:undefined}))
}
module.exports={summarize,run,requiredChecks,verificationWorkItem,loadRegistry}
