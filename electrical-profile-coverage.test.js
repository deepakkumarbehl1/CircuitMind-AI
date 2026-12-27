const test=require('node:test')
const assert=require('node:assert/strict')
const {run}=require('./tools/audit-electrical-coverage.cjs')

test('runtime electrical coverage has 100-200 distinct source-backed profiles',()=>{
 const report=run()
 assert.ok(report.sourceBackedProfiles>=100,`expected at least 100 source-backed profiles, got ${report.sourceBackedProfiles}`)
 assert.ok(report.sourceBackedProfiles<=200,`profile expansion exceeded the 200-profile audit target: ${report.sourceBackedProfiles}`)
 assert.equal(report.distinctVariants,report.sourceBackedProfiles)
 assert.ok(report.fullyVerifiedProfiles>=50,`expected the existing reviewed baseline, got ${report.fullyVerifiedProfiles}`)
 assert.equal(report.verificationQueueCounts.verified,report.fullyVerifiedProfiles)
 assert.equal(report.verificationQueueCounts.partial,report.sourceBackedProfiles-report.fullyVerifiedProfiles)
})

test('every fully verified profile has source and exact variant evidence',()=>{
 const report=run()
 assert.ok(report.verifiedProfileRecords.length>=50)
 for(const profile of report.verifiedProfileRecords){
  assert.match(profile.source,/^https:\/\//,profile.name)
  assert.ok(profile.variant&&profile.revision,profile.name)
 }
})
