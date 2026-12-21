const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=path.resolve(__dirname,'..'),c={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(c)
for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f})
const lib=c.window.CircuitMindPhysicalLibrary,profiles=[];let total=0
for(let offset=0;;offset+=500){
 const page=lib.page('',{offset,limit:500});total=page.total
 for(const p of page.items)if(p.libraryElectricalEvidence){
  const e=p.libraryElectricalEvidence
  profiles.push({id:p.id,variant:p.variant,name:p.name,status:e.status,source:e.source,
   voltage:e.fields.operatingVoltage?.normalized??null,supplyRails:e.supplyRails||[],interfaces:e.fields.interfaces.value,pinCount:p.pads.length})
 }
 if(offset+500>=total)break
}
const out=process.env.CIRCUITMIND_EVIDENCE_DIR?path.resolve(process.env.CIRCUITMIND_EVIDENCE_DIR):
 path.join(root,'competition/verification/visual-usability/production-followup/electrical-expansion')
fs.mkdirSync(out,{recursive:true})
const report={searchableRecords:total,sourceBackedPartialProfiles:profiles.length,distinctVariants:new Set(profiles.map(p=>p.variant)).size,
 fullyVerifiedProfiles:0,scope:'Manufacturer guide evidence for supply ranges, interfaces and mapped pin functions. Full electrical safety, revision, current and thermal verification remain incomplete.',profiles}
fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({...report,profiles:undefined}))
