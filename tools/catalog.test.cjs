const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('legacy source records normalize into one searchable, placeable registry', () => {
  const context = { window: { addEventListener() {} }, document: { getElementById() { return null } } }
  vm.createContext(context)
  for (const file of ['coreLibrary.js', 'adafruitLibrary.js', 'kicadPackageLibrary.js', 'imported-library.js', 'reference-modules.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context)
  vm.runInContext(fs.readFileSync('catalog.js', 'utf8'), context)
  const library = context.window.CircuitMindPhysicalLibrary
  assert.equal(library.stats.sourceDefinitions, 13048)
  assert.equal(library.stats.searchIndexedDefinitions, 6104)
  assert.equal(library.stats.placementEligibleDefinitions, 6104)
  assert.equal(library.stats.footprintTemplateDefinitions, 5552)
  assert.equal(library.stats.allIndexedDefinitions, 11656)
  assert.equal(library.stats.uniqueComponentVariants, 6104)
  assert.ok(library.stats.uniquePhysicalArtwork > 0)
  assert.equal(library.search('XL6009').length, 2)
  assert.equal(library.search('XL6009')[0].profileKind, 'complete-module')
  assert.ok(library.search('sparkfun').length > 0)
  assert.ok(library.search('', {source:'kicad', limit:10}).length > 0)
  const template=library.search('CP_Elec_10x10.5',{templatesOnly:true})[0]
  assert.equal(template.profileKind,'footprint-template')
  assert.ok(template.pads.every(p=>p.kind==='unknown'&&!p.electricalType))
  assert.ok(!library.search('CP_Elec_10x10.5').some(p=>p.profileKind==='footprint-template'))
  assert.equal(library.get(template.id).id,template.id)
  const imu=library.search('SEN0140').find(p=>p.profileKind==='module-package')
  assert.ok(library.search('Arduino_Pro_Mini').some(p=>p.profileKind==='module-package'&&p.assetStatus==='generated-package'))
  assert.ok(imu&&imu.manufacturer==='DFRobot'&&imu.assetStatus==='generated-package')
  assert.deepEqual(Array.from(imu.pads,p=>p.label).sort(),['GND','SCL','SDA','VIN'])
  assert.ok(imu.pads.every(p=>p.electricalType&&Number.isFinite(p.x)&&Number.isFinite(p.y)))
  assert.equal(library.search('', {limit:2}).length, 2)
  const part = library.search('XL6009').find(p => p.profileKind === 'bare-ic')
  assert.ok(part.asset.endsWith('.svg'))
  assert.ok(fs.existsSync('.' + part.asset), 'canvas source artwork must exist')
  assert.ok(library.search('SSD1306').some(p => p.profileKind === 'complete-module'))
  assert.ok(library.search('SSD1306').some(p => p.assetStatus === 'source-backed-illustration'))
  const cap=library.search('100uF_6.6x6.6_25V_20%').find(p=>p.assetStatus==='generated-package')
  assert.equal(cap?.profileKind,'discrete-component')
  const packagePart=library.search('0.1uF_0603_25V_20%').find(p=>p.assetStatus==='generated-package')
  assert.ok(packagePart?.footprint&&packagePart.pads.every(p=>p.number&&p.electricalType),'KiCad pin mapping must remain available')
  assert.equal(part.art, 'physical')
  assert.equal(part.assetStatus, 'source-backed-physical-artwork')
  assert.ok(part.sourceName)
  assert.ok(part.pads.every(pin => Number.isFinite(pin.x) && Number.isFinite(pin.y)))
  assert.equal(part.id.startsWith('physical:'), true)
  assert.equal(part.profileKind,'bare-ic')
  assert.equal(part.dimensionSource,'documented-mm')
  assert.ok(part.widthMM>0&&part.heightMM>0)
  assert.ok(part.pads.every(pin=>pin.x>=0&&pin.x<=part.w&&pin.y>=0&&pin.y<=part.h))
  const resistor=library.search('resistor')[0]
  assert.equal(resistor.name.toLowerCase(),'resistor','exact resistor must outrank photoresistors')
  assert.ok(library.search('capacitor')[0].asset,'search should prefer available artwork over a quarantined fallback')
  assert.equal(resistor.profileKind,'discrete-component')
  assert.ok(Math.max(resistor.w,resistor.h)>=96)
  assert.ok(resistor.displayScale>=1)
  assert.ok(resistor.pads.every(p=>p.x>=0&&p.y>=0&&p.x<=resistor.w&&p.y<=resistor.h))
  const can=library.search('SparkFun_CAN-Bus_Shield');assert.equal(can.length,2);assert.notEqual(can[0].pads.length,can[1].pads.length);assert.ok(can.every(p=>p.identityConflict))
})

test('source-identified assembled modules stay distinct from bare ICs',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const lib=context.window.CircuitMindPhysicalLibrary
 const module=lib.search('Adafruit DRV8833',{modulesOnly:true})[0]
 assert.equal(module?.profileKind,'complete-module')
 assert.match(module.moduleClassificationSource,/learn\.adafruit\.com/)
 assert.ok(lib.search('HC-SR04',{modulesOnly:true}).some(p=>p.moduleClassificationSource))
 assert.ok(lib.search('DRV8833').some(p=>p.profileKind==='bare-ic'))
})

test('shared artwork hashes are quarantined without losing physical placement', () => {
 const hash='b'.repeat(64),context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[['a','Component A','a.fzp','source','Author','a',hash,40,20,[['1','1',4,10]],[],null,null,[],null,'CC']],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[['b','Component B','b.fzp','source','Author','b',hash,40,20,[['1','1',4,10]],[],null,null,[],null,'CC']]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const profiles=context.window.CircuitMindPhysicalLibrary.search('Component')
 assert.equal(profiles.length,2);assert.equal(profiles[0].assetStatus,'ambiguous-source-artwork');assert.equal(profiles[0].asset,null)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.ambiguousArtworkDefinitions,2)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.placementEligibleDefinitions,2)
})

test('unclassified source pin names do not become GPIO capabilities',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},
  coreLibrary:[['fixture','Unknown device','fixture.fzp','source','Maker','fixture','a'.repeat(64),50,30,
   [['1','ANALOG_OUT',5,10],['2','GPIO12',15,10],['3','GND',25,10],['4','VIN',35,10]]]],
  adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const pins=context.window.CircuitMindPhysicalLibrary.search('Unknown device')[0].pads
 assert.deepEqual(Array.from(pins,p=>p.kind),['unknown','gpio','ground','power'])
 assert.ok(pins.every(p=>p.electricalType===null))
})

test('source conflicts withhold artwork and electrical claims',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},
  coreLibrary:[['fixture','Review board','fixture.fzp','source','Maker','fixture','a'.repeat(64),50,30,
   [['1','GPIO12',5,10]],[],null,null,[],null,'CC',{sourceReview:'Pin name differs'}]],
  adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const profile=context.window.CircuitMindPhysicalLibrary.search('Review board')[0]
 assert.equal(profile.asset,null)
 assert.equal(profile.assetStatus,'source-review-required')
 assert.equal(profile.sourceReview,'Pin name differs')
 assert.equal(profile.pads[0].kind,'unknown')
 assert.equal(profile.pads[0].electricalType,null)
})

test('chip identity and power boards are not inferred to be controller boards',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const lib=context.window.CircuitMindPhysicalLibrary
 assert.equal(lib.search('ATMEGA128').find(p=>p.name==='ATMEGA128').profileKind,'bare-ic')
 assert.notEqual(lib.search('Adafruit PermaProto Mint Tin Size Breadboard').find(p=>p.name==='Adafruit PermaProto Mint Tin Size Breadboard').profileKind,'controller')
 assert.notEqual(lib.search('Breadboard Power Supply Board SMD').find(p=>p.name==='Breadboard Power Supply Board SMD').profileKind,'controller')
 assert.equal(lib.search('Arduino Uno').find(p=>p.name==='Arduino Uno (Rev3)').profileKind,'controller')
})

test('truncated legacy IDs resolve to the selected variant after reload', () => {
 const hash='a'.repeat(64),context={window:{addEventListener(){}},document:{getElementById(){return null}},
  coreLibrary:[
   ['short','Board A','a','source','Maker','board-a',hash,40,20,[['1','GND',4,10]]],
   ['short','Board B','b','source','Maker','board-b',hash,40,20,[['2','VCC',36,10]]]
  ],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary,a=library.search('Board A')[0],b=library.search('Board B')[0]
 assert.notEqual(a.id,b.id)
 assert.equal(library.get(b.id).variant,'board-b')
 assert.equal(library.get('physical:short','board-b').pads[0].label,'VCC')
 assert.equal(library.get('physical:short','unknown'),null)
})

test('generated local archive definitions join the same universal registry',()=>{
 const hash='a'.repeat(64),context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[['local-key','Archive resistor','fixture.fzp','https://github.com/sparkfun/Fritzing-Library','SparkFun','Archive resistor',hash,40,20,[['1','1',4,10],['2','2',36,10]],[],null,null,['resistor'],'r1','CC BY-SA 3.0']]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 assert.equal(context.window.CircuitMindPhysicalLibrary.stats.sourceDefinitions,1)
 assert.equal(context.window.CircuitMindPhysicalLibrary.search('Archive resistor').length,1)
 assert.equal(context.window.CircuitMindPhysicalLibrary.search('sparkfun').length,1)
})

test('validated discovery profiles register once and become placeable immediately',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 const profile={id:'fixture:discovered-v1',name:'Discovered board',variant:'Discovered board v1',source:'https://fixture.invalid/discovered-board',sourceName:'Controlled fixture',license:'CC BY-SA 3.0',asset:'/assets/components/ds3231-breakout.svg',thumbnail:'/assets/components/ds3231-breakout.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 const first=library.register(profile),second=library.register(profile)
 assert.equal(first.added,true)
 assert.equal(second.added,false)
 assert.equal(library.search('Discovered board').length,1)
 assert.equal(first.profile.pads[0].label,'VCC')
 assert.equal(library.stats.placementEligibleDefinitions,1)
})

test('paginated search reports one cached result set and invalidates after registration',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 const first=library.page('fixture',{limit:1})
 assert.equal(first.total,0)
 assert.equal(first.items.length,0)
 library.register({id:'fixture:page-v1',name:'Fixture page board',variant:'Fixture page board v1',source:'https://fixture.invalid/page',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/page.svg',thumbnail:'/assets/components/page.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]})
 const second=library.page('fixture',{limit:1})
 assert.equal(second.total,1)
 assert.equal(second.items[0].variant,'Fixture page board v1')
 assert.equal(library.count('fixture'),1)
})

test('electrical evidence resolves lazily for visible records and updates verified coverage',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary,base={source:'https://fixture.invalid/profile',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/profile.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 for(const letter of ['A','B','C'])library.register({...base,id:`fixture:profile-${letter.toLowerCase()}`,name:`Fixture Profile ${letter}`,variant:`Fixture Profile ${letter} v1`})
 library.register({...base,id:'fixture:profile-d',name:'Fixture Profile D',variant:'Fixture Profile D v1',libraryElectricalEvidence:{source:'https://maker.invalid/profile-d',status:'partial'}})
 const deviceCalls=[],moduleCalls=[]
 context.window.CircuitMindDeviceEvidence={evidenceFor(profile){deviceCalls.push(profile.variant);return profile.variant.endsWith('B v1')?{source:'https://maker.invalid/profile-b',verification:{reviewed:true}}:null}}
 context.window.CircuitMindModuleEvidence={evidenceFor(profile){moduleCalls.push(profile.variant);return profile.variant.endsWith('A v1')?{source:'https://maker.invalid/profile-a',status:'partial'}:null}}
 const first=library.page('Fixture Profile',{offset:0,limit:1})
 assert.equal(first.total,4)
 assert.equal(first.items.length,1)
 assert.equal(deviceCalls.length,1,'only the visible page item is resolved')
 assert.equal(moduleCalls.length,1,'module evidence is checked only for the visible item')
 assert.equal(first.items[0].libraryElectricalEvidence.status,'partial')
 assert.equal(first.items[0].documentedElectricalProfile,undefined,'partial evidence is not promoted to verified')
 assert.equal(library.stats.electricalEvidenceCheckedDefinitions,1)
 assert.equal(library.stats.electricalEvidenceResolvedProfiles,2,'pre-attached and newly resolved source evidence both count')
 assert.equal(library.stats.sourceBackedElectricalDefinitions,2)
 assert.equal(library.stats.electricalEvidenceScanComplete,false)
 library.page('Fixture Profile',{offset:1,limit:3})
 assert.equal(library.stats.electricalEvidenceCheckedDefinitions,4)
 assert.equal(library.stats.electricalEvidenceResolvedProfiles,3)
 assert.equal(library.stats.sourceBackedElectricalDefinitions,3)
 assert.equal(library.stats.electricalEvidenceScanComplete,true)
 assert.equal(library.stats.electricallyDocumentedDefinitions,1)
 assert.equal(library.stats.distinctDocumentedElectricalProfiles,1)
})

test('exact legacy manufacturer references become partial evidence without normalized safety claims',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 context.window.CircuitMindDeviceEvidence={evidenceFor(){return null}}
 context.window.CircuitMindModuleEvidence={evidenceFor(){return null}}
 const library=context.window.CircuitMindPhysicalLibrary,profile={id:'fixture:legacy-profile',name:'Fixture motor driver',variant:'fixture-motor-driver-v1',electricalProfileKey:'fixture-motor-driver-v1',source:'https://maker.invalid/board',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/driver.svg',pads:[{id:'1',label:'VM',x:1,y:1}],documentedElectricalProfile:{variant:'Fixture motor driver v1',source:'https://maker.invalid/board',confidence:'source-backed',operatingVoltage:{value:'4.5–12 V',source:'Manufacturer board guide'},current:{value:'load dependent',source:'Manufacturer board guide'},supportingComponents:['common ground']}}
 library.register(profile)
 const resolved=library.page('Fixture motor driver',{limit:1}).items[0]
 assert.equal(resolved.libraryElectricalEvidence.status,'partial')
 assert.equal(resolved.libraryElectricalEvidence.source,'https://maker.invalid/board')
 assert.equal(resolved.libraryElectricalEvidence.fields.operatingVoltage.value,'4.5–12 V')
 assert.equal(resolved.libraryElectricalEvidence.fields.operatingVoltage.source,'https://maker.invalid/board')
 assert.equal(resolved.libraryElectricalEvidence.fields.operatingVoltage.normalized,undefined,'human-readable ranges are not promoted to numerical safety limits')
 assert.notEqual(resolved.documentedElectricalProfile.verification?.reviewed,true,'legacy evidence is not promoted to verified')
 assert.ok(resolved.libraryElectricalEvidence.unknownFields.includes('normalized operating and absolute limits'))
 assert.equal(library.stats.sourceBackedElectricalDefinitions,1)
})

test('bulk registration validates once, deduplicates variants and invalid batches atomically',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}},coreLibrary:[],adafruitLibrary:[],kicadPackageLibrary:[],importedLibrary:[]}
 vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary,base={source:'https://fixture.invalid/batch',sourceName:'Fixture',license:'CC BY-SA 3.0',asset:'/assets/components/batch.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 const result=library.registerMany([{...base,id:'fixture:batch-a',name:'Batch A',variant:'Batch A v1'},{...base,id:'fixture:batch-b',name:'Batch B',variant:'Batch B v1'},{...base,id:'fixture:batch-a-duplicate',name:'Batch A duplicate',variant:'Batch A v1'}])
 assert.equal(result[0].added,true)
 assert.equal(result[1].added,true)
 assert.equal(result[2].added,false)
 assert.equal(result[2].duplicate,true)
 assert.equal(library.search('Batch').length,2)
 const before=library.stats.searchIndexedDefinitions
 assert.throws(()=>library.registerMany([{...base,id:'fixture:batch-c',name:'Batch C',variant:'Batch C v1'},{...base,id:'bad id',name:'Broken',variant:'Broken v1'}]))
 assert.equal(library.stats.searchIndexedDefinitions,before)
 assert.equal(library.search('Batch C').length,0)
})

test('legacy KiCad drawings are identified as generated packages',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['kicadPackageLibrary.js','catalog.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 assert.equal(library.search('R_0603_1608Metric',{templatesOnly:true})[0].assetStatus,'generated-package')
 assert.equal(library.search('SOIC-8_3.9x4.9mm_P1.27mm',{templatesOnly:true})[0].assetStatus,'generated-package')
})

test('module-only search excludes bare ICs and footprint templates',()=>{
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const library=context.window.CircuitMindPhysicalLibrary
 assert.equal(library.search('XL6009',{modulesOnly:true}).length,1)
 assert.equal(library.search('XL6009',{modulesOnly:true})[0].profileKind,'complete-module')
 assert.ok(library.search('XL6009').length>1)
 assert.ok(library.search('',{modulesOnly:true,includeTemplates:true,limit:500}).every(p=>['complete-module','controller'].includes(p.profileKind)))
})
