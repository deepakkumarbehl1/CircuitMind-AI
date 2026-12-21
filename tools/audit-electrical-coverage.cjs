// Report current runtime evidence without overwriting historical audit records.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const boardProofs=require('../board-pin-evidence')
const root=path.resolve(__dirname,'..')
function publicSource(value){
 try{return new URL(value).protocol==='https:'}catch{return false}
}
const requiredChecks=['identity','revision','artwork','pinout','operatingLimits','absoluteLimits',
 'current','thermal','interfaces','supportingCircuitry']
const mandatory=new Set(['identity','revision','artwork','pinout','operatingLimits'])
function summarize(profile,proofs=boardProofs){
 const e=profile.libraryElectricalEvidence
 if(!e)return null
 const proof=proofs.find(p=>p.variant===profile.variant&&p.name===profile.name)
 const pins=new Map((profile.pads||[]).map(p=>[p.id,p.label]))
 const matching=proof&&publicSource(proof.source)?proof.pins.filter(p=>pins.get(p.id)===p.label):[]
 const fields=Object.entries(e.fields||{}).filter(([,v])=>publicSource(v.source))
 // A partial profile, even with a PCB match, cannot certify the full device.
 const checks=e.verification?.checks||{}
 const complete=e.status==='verified'&&e.verification?.reviewed===true&&!e.conflicts?.length&&
  publicSource(e.verification.source)&&requiredChecks.every(key=>{
   const c=checks[key]
   return c&&publicSource(c.source)&&(c.result==='verified'||
    (!mandatory.has(key)&&c.result==='not-applicable'&&typeof c.reason==='string'&&c.reason.trim()))
  })&&matching.length===pins.size&&new Set(matching.map(p=>p.id)).size===pins.size&&pins.size>0&&
  matching.every(p=>p.status==='board-position-matched')
 return {id:profile.id,variant:profile.variant,name:profile.name,status:complete?'verified':'partial',
  source:e.source,fieldSources:Object.fromEntries(fields.map(([k,v])=>[k,v.source])),
  terminalCount:pins.size,pcbPositionMatches:matching.filter(p=>p.status==='board-position-matched').length,
  completePcbPositionCoverage:pins.size>0&&matching.length===pins.size&&new Set(matching.map(p=>p.id)).size===pins.size&&matching.every(p=>p.status==='board-position-matched'),
  pcbLayoutView:profile.boardLayoutEvidence?(profile.boardLayoutEvidence.partial?'partial':'complete'):null,
  documentedOnboardPullups:e.onboardPullups?.connections?.length||0,
  pcbNetOnlyMatches:matching.filter(p=>p.status==='port-net-matched-location-unverified').length,
  pcbSource:proof?.source||null,unknownFields:e.unknownFields||[],conflicts:e.conflicts||[]}
}
function run(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
  'imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','board-layouts.js','board-pullups.js',
  'source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
  'package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f})
 const lib=c.window.CircuitMindPhysicalLibrary,profiles=[];let total=0
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500});total=page.total
  for(const p of page.items){const result=summarize(p);if(result)profiles.push(result)}
  if(offset+500>=total)break
 }
 return {searchableRecords:total,sourceBackedProfiles:profiles.length,
  distinctVariants:new Set(profiles.map(p=>p.variant)).size,
  fullyVerifiedProfiles:profiles.filter(p=>p.status==='verified').length,
  profilesWithPcbPositionEvidence:profiles.filter(p=>p.pcbPositionMatches>0).length,
  profilesWithCompletePcbPositionCoverage:profiles.filter(p=>p.completePcbPositionCoverage).length,
  completePcbLayoutViews:profiles.filter(p=>p.pcbLayoutView==='complete').length,
  partialPcbLayoutViews:profiles.filter(p=>p.pcbLayoutView==='partial').length,
  profilesWithDocumentedOnboardPullups:profiles.filter(p=>p.documentedOnboardPullups>0).length,
  scope:'Runtime manufacturer-guide fields and separately matched PCB terminal evidence. Partial evidence does not certify complete electrical safety.',
  profiles}
}
if(require.main===module){
 const report=run(),out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.join(root,'.review','electrical-coverage-current')
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(report,null,2)+'\n')
 console.log(JSON.stringify({...report,profiles:undefined}))
}
module.exports={summarize,run,requiredChecks}
