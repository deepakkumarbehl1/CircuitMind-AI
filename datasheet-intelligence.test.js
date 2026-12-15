const test=require('node:test'),assert=require('node:assert/strict')
const {extract,fromRows}=require('./datasheet-engine')
const {PROFILE_FIELDS,createElectricalProfile}=require('./electrical-enrichment')
const {validateElectricalProfile}=require('./electrical-validation')

test('datasheet extraction preserves rating classes and explicit unknown fields',()=>{
 const profile=extract('Manufacturer: Example Devices\nRevision: B\nRecommended operating voltage: 3.0–3.6 V\nAbsolute maximum: 4.0 V\nBreakout board with I2C','example.pdf','EX-BOARD-REV-B')
 assert.equal(profile.fields.operatingVoltage.ratingType,'recommended-operating')
 assert.equal(profile.fields.absoluteMaximum.ratingType,'absolute-maximum')
 assert.equal(profile.identityRecord.componentKind,'breakout-board')
 assert.ok(profile.unknownFields.includes('physicalDimensions'))
})

test('row extraction keeps page evidence while retaining variant metadata',()=>{
 const profile=fromRows([{page:3,text:'Recommended operating voltage: 3.3 V'}, {page:7,text:'Absolute maximum: 3.6 V'}],'example.pdf','EX-IC-REV-A')
 assert.deepEqual(profile.evidence.map(row=>row.page),[3,7]);assert.equal(profile.identityRecord.variant,'EX-IC-REV-A');assert.equal(profile.fields.absoluteMaximum.ratingType,'absolute-maximum')
})

test('electrical profile schema keeps document and supporting fields source-backed or unknown',()=>{
 const profile=createElectricalProfile('EX-1',{absoluteMaximum:{value:'4 V',ratingType:'absolute-maximum'},softwareDependencies:undefined},'example.pdf',{variant:'EX-1'})
 assert.ok(PROFILE_FIELDS.includes('absoluteMaximum'));assert.equal(profile.fields.absoluteMaximum.sources[0],'example.pdf');assert.equal(profile.fields.softwareDependencies.status,'unknown')
})
test('explicit rating rows become typed fields without collapsing operating conditions',()=>{
 const profile=extract('Part number: D-1\nMaximum continuous forward current: 2 A\nMaximum DC reverse voltage: 20 V\nRecommended operating voltage: 3.0–3.6 V','diode.pdf','D-1')
 assert.equal(profile.fields.forwardCurrentMaxA.normalized.typical,2)
 assert.equal(profile.fields.reverseVoltageMax.normalized.typical,20)
 assert.equal(profile.fields.forwardCurrentMaxA.ratingType,'absolute-maximum')
 assert.equal(profile.fields.operatingVoltage.ratingType,'recommended-operating')
})
test('validation rejects impossible promoted ratings and keeps the source evidence',()=>{
 const profile=extract('Part number: R-1\nResistance tolerance: 150 %','resistor.pdf','R-1')
 const result=validateElectricalProfile(profile)
 assert.equal(result.valid,false)
 assert.equal(result.findings.some(f=>f.kind==='implausible-tolerance'),true)
 assert.equal(profile.fields.toleranceFraction.source,'resistor.pdf')
})
