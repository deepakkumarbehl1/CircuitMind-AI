// Reconcile browser results with the production registry without treating
// footprint templates, artwork or matching names as verified hardware.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),input=path.resolve(process.argv[2]||'.review/registry-wiring')
const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
 'electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js',
 'shared-module-art-manifest.js','reference-modules.js','catalog.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
}
const lib=context.window.CircuitMindPhysicalLibrary,profiles=new Map()
for(let offset=0;;offset+=500){
 const page=lib.page('',{offset,limit:500,includeTemplates:true})
 for(const p of page.items)profiles.set(p.id,p)
 if(offset+500>=page.total)break
}
const records=fs.readFileSync(path.join(input,'records.jsonl'),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)
assert.equal(new Set(records.map(r=>r.id)).size,records.length,'Duplicate audit result IDs')
assert.equal(records.length,profiles.size,'Audit must cover the entire searchable registry')
function category(p){
 if(p.profileKind==='footprint-template')return 'Generic footprint templates'
 if(p.profileKind==='controller')return 'Controllers'
 const n=p.name+' '+(p.category||'')
 if(/matrix|display|oled|\blcd\b/i.test(n))return 'Displays and matrices'
 if(/transistor|mosfet|\b(?:npn|pnp)\b/i.test(n))return 'Transistors'
 if(/capacitor|electrolytic|\bmlcc\b|^C_/i.test(n))return 'Capacitors'
 if(/resistor|potentiometer|rheostat|^R_/i.test(n))return 'Resistors'
 if(/\bled\b|light emitting|neopixel/i.test(n))return 'LEDs'
 if(/diode|rectifier|zener|schottky/i.test(n))return 'Diodes'
 if(/sensor|ultrasonic|accelerometer|gyroscope/i.test(n))return 'Sensors'
 if(p.profileKind==='complete-module')return 'Other modules'
 if(p.profileKind==='bare-ic')return 'Other bare ICs'
 return 'Other components'
}
const groups={},variants=new Map(),identity=new Map(),kinds={},artwork={},exceptions=[]
const labelCoverage={profilesWithUnknownNames:0,profilesWithOnlyNumericNames:0,namedTerminals:0,numericTerminals:0,unknownTerminals:0,documentedElectricalProfiles:0,classifiedModuleSources:0}
const sources=new Set()
for(const p of profiles.values()){
 if(p.profileKind!=='footprint-template'){
  sources.add(p.sourceName)
  if(p.documentedElectricalProfile||p.libraryElectricalEvidence)labelCoverage.documentedElectricalProfiles++
  if(p.moduleClassificationSource)labelCoverage.classifiedModuleSources++
  const labels=p.pads.map(a=>String(a.label||'').trim())
  const unknown=labels.filter(a=>!a||['unknown','unnamed','n/a'].includes(a.toLowerCase())).length
  const numeric=labels.filter(a=>/^(?:\d+|pin\s*\d+|connector\d+)$/i.test(a)).length
  labelCoverage.unknownTerminals+=unknown;labelCoverage.numericTerminals+=numeric;labelCoverage.namedTerminals+=labels.length-unknown-numeric
  if(unknown)labelCoverage.profilesWithUnknownNames++
  if(labels.length&&numeric===labels.length)labelCoverage.profilesWithOnlyNumericNames++
 }
 const v=String(p.variant).toLowerCase(),n=String(p.name).toLowerCase()+'|'+v
 variants.set(v,(variants.get(v)||0)+1);identity.set(n,(identity.get(n)||0)+1)
}
for(const r of records){
 const p=profiles.get(r.id);assert.ok(p,'Unknown ID '+r.id)
 const group=category(p),g=groups[group]??={total:0,passed:0,failed:0,unverified:0,terminals:0,connected:0,locked:0,duplicateIdentityRecords:0}
 g.total++;g[r.status]++;g.terminals+=r.terminals||0;g.connected+=r.connected||0;g.locked+=r.locked||0
 if(identity.get(String(p.name).toLowerCase()+'|'+String(p.variant).toLowerCase())>1)g.duplicateIdentityRecords++
 kinds[p.profileKind]=(kinds[p.profileKind]||0)+1;artwork[p.assetStatus]=(artwork[p.assetStatus]||0)+1
 if(r.status!=='passed'&&p.profileKind!=='footprint-template')exceptions.push({id:r.id,name:p.name,variant:p.variant,category:group,status:r.status,reason:r.reason||'No eligible terminals'})
}
const result={scope:'Every searchable record; generic footprint templates excluded from wiring. Category classification uses registry metadata and name heuristics. Duplicate identity means equal name and variant, not shared artwork.',
 total:records.length,eligible:records.length-(groups['Generic footprint templates']?.total||0),distinctVariantKeys:variants.size,
 labelCoverage,sourceCollections:[...sources].sort(),duplicateIdentityGroups:[...identity.values()].filter(n=>n>1).length,kinds,artwork,groups,exceptions,
 limitations:['Canvas hit testing and rendered wire geometry are software checks, not manufacturer pinout certification.',
 'Image requests are disabled during the exhaustive wiring audit; actual artwork loading and real mouse interaction are covered by separate browser journeys.',
 'Coincident terminals require inspector selection. Locked pins are excluded from eligible terminal counts.',
 'Unknown electrical behavior and unsupported simulation models remain unverified.']}
fs.writeFileSync(path.join(input,'category-summary.json'),JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify({total:result.total,eligible:result.eligible,groups,exceptions:exceptions.length},null,2))
