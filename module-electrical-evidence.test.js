const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {evidenceFor}=require('./module-electrical-evidence')
const {applyElectricalEvidence}=require('./electrical-bridge')
const {inspectElectricalSafety,studioSafetyTopology}=require('./electrical-safety')
function registry(){
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','reference-modules.js','catalog.js','components.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context)
 return context.window
}
test('manufacturer evidence binds only exact source variants and survives placement',()=>{
 const w=registry(),library=w.CircuitMindPhysicalLibrary
 for(const [query,min,max] of [['BME280',3,5],['VL53L0X',3,5],['ADS1115',2,5]]){
  const matches=library.search(query).filter(p=>p.libraryElectricalEvidence)
  assert.equal(matches.length,1)
  const p=matches[0],e=p.libraryElectricalEvidence
  assert.equal(e.fields.operatingVoltage.normalized.minimum,min)
  assert.equal(e.fields.operatingVoltage.normalized.maximum,max)
  assert.equal(e.fields.pinFunctions.value&&Object.keys(e.fields.pinFunctions.value).length,p.pads.length)
  assert.equal(evidenceFor({...p,variant:p.variant+'-other'}),null)
  assert.equal(evidenceFor({...p,sourceReview:'unresolved'}),null)
  assert.equal(evidenceFor({...p,asset:'/assets/parts/other.svg'}),null)
  assert.equal(evidenceFor({...p,sourcePinSignature:'changed'}),null)
  assert.equal(evidenceFor({...p,pads:p.pads.slice(1)}),null)
  const load=w.CircuitMindParts.peripheral(p)
  assert.notEqual(load.electricalEvidence,e)
  applyElectricalEvidence(load)
  assert.equal(load.minimumVoltage,min);assert.equal(load.maximumVoltage,max)
  assert.equal(load.absoluteMaximum,undefined)
  load.actualVoltage=max+1
  assert.ok(inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
  load.actualVoltage=max
  assert.ok(!inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
 }
})
test('missing or conflicting operating evidence does not assert an overvoltage',()=>{
 const load={name:'unknown',actualVoltage:9,electricalEvidence:{fields:{operatingVoltage:{source:'guide',confidence:'conflicting',normalized:{maximum:5,unit:'V'}}}}}
 assert.ok(!inspectElectricalSafety({loads:[load]}).findings.some(f=>f.rule==='CM-VOLT-003'))
})
test('default address warnings require shared physical I2C nets and unstrapped addresses',()=>{
 const w=registry(),profile=w.CircuitMindPhysicalLibrary.search('ADS1115').find(p=>p.libraryElectricalEvidence)
 const loads=[w.CircuitMindParts.peripheral(profile),w.CircuitMindParts.peripheral(profile)]
 const pin=label=>profile.pads.find(p=>p.label===label).id
 const wire=label=>[{i:0,pad:pin(label)},{i:1,pad:pin(label)}]
 const resolve=e=>loads[e.i]?.definition.pads.find(p=>p.id===e.pad)?{pad:loads[e.i].definition.pads.find(p=>p.id===e.pad)}:null
 const findings=wires=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 assert.ok(!findings([wire('SDA')]).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(findings([wire('SDA'),wire('SCL')]).some(f=>f.rule==='CM-I2C-002'&&f.severity==='Review'))
 assert.ok(!findings([wire('SDA'),wire('SCL'),wire('ADDR')]).some(f=>f.rule==='CM-I2C-002'))
 const strap=(i)=>[{i,pad:pin('ADDR')},{i,pad:pin('SDA')}]
 assert.ok(findings([wire('SDA'),wire('SCL'),strap(0),strap(1)]).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(!findings([wire('SDA'),wire('SCL'),strap(1)]).some(f=>f.rule==='CM-I2C-002'))
})

test('dual-interface BME280 boards participate only when SPI selection is unwired',()=>{
 const w=registry(),p=w.CircuitMindPhysicalLibrary.search('BME280').find(p=>p.libraryElectricalEvidence)
 const loads=[w.CircuitMindParts.peripheral(p),w.CircuitMindParts.peripheral(p)]
 const pin=label=>p.pads.find(a=>a.label===label).id
 const wire=label=>[{i:0,pad:pin(label)},{i:1,pad:pin(label)}]
 const resolve=e=>{const pad=loads[e.i]?.definition.pads.find(p=>p.id===e.pad);return pad?{pad}:null}
 const findings=wires=>inspectElectricalSafety(studioSafetyTopology({loads},wires,resolve)).findings
 const bus=[wire('SDI/SDA'),wire('SCK/SCL')]
 assert.ok(findings(bus).some(f=>f.rule==='CM-I2C-002'))
 assert.ok(!findings([...bus,wire('CS')]).some(f=>f.rule==='CM-I2C-002'))
})
