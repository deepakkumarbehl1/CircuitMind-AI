const test=require('node:test'),assert=require('node:assert/strict')
const docs=require('./header-documentation'),parts=require('./components')
const board=parts.definitions.find(p=>p.id==='p4@1')
const c3=parts.definitions.find(p=>p.id==='c3@1')
test('C3 dual headers match manufacturer functions without certifying positions',()=>{
 assert.equal(c3.headerDocumentation.matched,30)
 assert.deepEqual(c3.headerDocumentation.missing,[])
 assert.equal(c3.geometryStatus,'manufacturer-illustration')
 assert.deepEqual(c3.pads.filter(p=>p.label==='GND').map(p=>p.id),['J1.1','J1.6','J1.8','J1.12','J1.15','J3.1','J3.4','J3.7','J3.12','J3.15'])
 assert.equal(c3.pads.find(p=>p.id==='J3.2').headerDocumentation.note,'U0TXD')
 assert.match(c3.pads.find(p=>p.id==='J3.6').headerDocumentation.note,/strapping/)
 const changed={...c3,pads:c3.pads.map(p=>p.id==='J3.2'?{...p,gpio:20}:p)}
 const result=docs.apply(changed)
 assert.equal(result.headerDocumentation.matched,29)
 assert.equal(result.pads.find(p=>p.id==='J3.2').locked,true)
})
test('C6 v1.2 dual headers match the guide and no-connect pads stay locked',()=>{
 const c6=parts.get('c6@1')
 assert.equal(c6.headerDocumentation.matched,32)
 assert.deepEqual(c6.headerDocumentation.missing,[])
 assert.equal(c6.geometryStatus,'manufacturer-illustration')
 assert.deepEqual(c6.pads.filter(p=>p.locked).map(p=>p.id),['J1.16','J3.16'])
 assert.deepEqual(c6.pads.filter(p=>p.label==='GND').map(p=>p.id),['J1.15','J3.1','J3.12','J3.15'])
 assert.equal(c6.pads.find(p=>p.id==='J3.13').headerDocumentation.note,'USB_D+')
})
test('S3 v1.1 documented SKUs match both headers and reserve octal memory pins',()=>{
 for(const sku of ['N8','N8R2','N16R8']){
  const part=parts.get('s3-'+sku+'@1')
  assert.equal(part.headerDocumentation.matched,44,sku)
  assert.deepEqual(part.headerDocumentation.missing,[])
  assert.equal(part.pads.find(p=>p.id==='J3.2').headerDocumentation.note,'U0TXD')
  assert.equal(part.pads.filter(p=>p.label==='GND').length,4)
  if(sku==='N16R8')assert.deepEqual(part.pads.filter(p=>p.locked).map(p=>p.gpio),[37,36,35])
 }
 assert.equal(parts.get('s3-N8R8@1').headerDocumentation,undefined)
})
test('documented header functions match the exact board without certifying geometry',()=>{
 assert.equal(board.headerDocumentation.matched,40)
 assert.deepEqual(board.headerDocumentation.missing,[])
 assert.equal(board.geometryStatus,'illustrative-unverified')
 assert.deepEqual(board.pads.filter(p=>p.label==='GND').map(p=>p.id),['J1.6','J1.9','J1.14','J1.20','J1.25','J1.30','J1.34','J1.39'])
 assert.deepEqual(board.pads.filter(p=>p.locked).map(p=>p.id),['J1.22','J1.23','J1.27','J1.28','J1.40'])
 assert.equal(board.pads.find(p=>p.id==='J1.8').headerDocumentation.note,'U0TXD')
 assert.ok(board.pads.every(p=>p.headerDocumentation.status==='function-matched'))
})
test('conflicting functions are locked and a different variant is not certified',()=>{
 const changed={...board,pads:board.pads.map(p=>p.id==='J1.6'?{...p,label:'5V'}:{...p})}
 const checked=docs.apply(changed),pin=checked.pads.find(p=>p.id==='J1.6')
 assert.equal(checked.headerDocumentation.matched,39)
 assert.equal(pin.headerDocumentation.status,'conflict');assert.equal(pin.locked,true)
 const other={...board,name:'Different revision'}
 assert.equal(docs.apply(other),other)
})
test('documented controller module rails drive physical CircuitGuard checks without certifying USB or other variants',()=>{
 const {studioSafetyTopology,inspectElectricalSafety}=require('./electrical-safety')
 for(const id of ['c3@1','c6@1','s3-N8@1','s3-N8R2@1','s3-N16R8@1']){
  const part=parts.get(id),load=parts.peripheral(part),e=load.electricalEvidence
  assert.equal(e.status,'partial');assert.equal(e.supplyRails.length,1)
  const rail=e.supplyRails[0],pin=rail.pinIds[0],ground=rail.groundIds[0]
  assert.ok(rail.source.startsWith('https://documentation.espressif.com/'))
  assert.ok(rail.pinIds.every(p=>part.pads.find(x=>x.id===p).label==='3V3'))
  load.stressOperating={terminalVoltages:{[pin]:{volts:3.7,reference:'bench'},[ground]:{volts:0,reference:'bench'}}}
  const other={definition:{pads:[{id:'p',label:'P'},{id:'n',label:'N'}]}}
  const wires=[[{i:0,pad:pin},{i:1,pad:'p'}],[{i:0,pad:ground},{i:1,pad:'n'}]]
  const resolve=n=>[load,other][n.i].definition.pads.find(p=>p.id===n.pad)
  const findings=()=>inspectElectricalSafety(studioSafetyTopology({loads:[load,other]},wires,resolve)).findings.filter(f=>f.rule==='CM-RAIL-001')
  assert.equal(findings()[0].severity,'Review',id)
  load.stressOperating.terminalVoltages[pin].volts=3.3
  assert.equal(findings().length,0,id)
  delete load.stressOperating.terminalVoltages[ground]
  assert.equal(findings()[0].severity,'Unknown',id)
 }
 assert.equal(parts.get('s3-N8R8@1').libraryElectricalEvidence,undefined)
 assert.equal(parts.get('p4@1').libraryElectricalEvidence,undefined)
})
test('older exact controller snapshots gain rail guidance without replacing custom evidence',()=>{
 const part=parts.get('s3-N8@1'),snapshot=()=>JSON.parse(JSON.stringify(part))
 const old={profile:part.id,definition:snapshot()},changed={profile:part.id,definition:snapshot()}
 changed.definition.pads[0].x+=1
 const custom={profile:part.id,definition:snapshot(),electricalEvidence:{source:'user evidence'}}
 parts.migrateCircuit({loads:[old,changed,custom]})
 assert.equal(old.electricalEvidence.status,'partial')
 assert.equal(changed.electricalEvidence,undefined)
 assert.deepEqual(custom.electricalEvidence,{source:'user evidence'})
})
