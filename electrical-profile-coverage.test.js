const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {run}=require('./tools/audit-electrical-coverage.cjs')

test('runtime electrical coverage has at least 500 distinct source-backed profiles with no upper cap',()=>{
 const report=run()
 assert.ok(report.sourceBackedProfiles>=500,`expected at least 500 source-backed profiles, got ${report.sourceBackedProfiles}`)
 assert.equal(report.distinctVariants,report.sourceBackedProfiles)
 assert.ok(report.fullyVerifiedProfiles>=50,`expected the existing reviewed baseline, got ${report.fullyVerifiedProfiles}`)
 assert.equal(report.verificationQueueCounts.verified,report.fullyVerifiedProfiles)
 assert.equal(report.verificationQueueCounts.partial,report.sourceBackedProfiles-report.fullyVerifiedProfiles)
})

test('source-backed partial profiles keep unsupported electrical fields unknown',()=>{
 const report=run()
 const partial=report.profiles.filter(p=>p.status==='partial')
 assert.ok(partial.length>=report.sourceBackedProfiles-report.fullyVerifiedProfiles)
 assert.ok(partial.some(p=>p.unknownFields.includes('operatingVoltage')))
 assert.ok(partial.every(p=>p.status!=='verified'))
})

test('coverage does not inflate when duplicate exact variants are present',()=>{
 const report=run()
 assert.equal(report.sourceBackedProfiles,new Set(report.profiles.map(p=>p.variant)).size)
})

test('Studio inspector distinguishes partial evidence and exposes traceability fields',()=>{
 const source=fs.readFileSync('studio.js','utf8')
 assert.match(source,/Source-backed · Partial evidence/)
 assert.match(source,/Exact variant:/)
 assert.match(source,/Revision:/)
 assert.match(source,/Checked fields:/)
 assert.doesNotMatch(source,/Partial manufacturer evidence/)
})

test('every fully verified profile has source and exact variant evidence',()=>{
 const report=run()
 assert.ok(report.verifiedProfileRecords.length>=50)
 for(const profile of report.verifiedProfileRecords){
  assert.match(profile.source,/^https:\/\//,profile.name)
  assert.ok(profile.variant&&profile.revision,profile.name)
 }
})

test('ATMEGA328P-PU exact PDIP variant is fully reviewed from Microchip evidence',()=>{
 const report=run(),profile=report.verifiedProfileRecords.find(p=>p.name==='ATMEGA328P-PU')
 assert.ok(profile)
 assert.equal(profile.variant,'digikey-kicad:Microchip Technology:ATMEGA328P-PU:digikey-footprints:DIP-28_W7.62mm')
 assert.equal(profile.scope,'manufacturer-device-profile')
})

test('ATmega328P TQFP variants use the reusable perimeter geometry review',()=>{
 const report=run(),names=['ATmega328P-AU','ATMEGA328P-AU','ATMEGA328P-AUR']
 for(const name of names){
  const profile=report.verifiedProfileRecords.find(p=>p.name===name)
  assert.ok(profile,name+' should be fully reviewed')
  assert.match(profile.variant,/TQFP-32/)
 }
})
