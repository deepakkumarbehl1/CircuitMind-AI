const test=require('node:test'),assert=require('node:assert/strict')
const {extract,fromRows}=require('./datasheet-engine')
const {PROFILE_FIELDS,createElectricalProfile}=require('./electrical-enrichment')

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
