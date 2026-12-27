const test=require('node:test'),assert=require('node:assert/strict')
const evidence=require('./source-backed-profile-fallback')

test('fallback creates traceable partial evidence without inventing ratings',()=>{
 const profile=evidence.for({name:'Example sensor',variant:'EX-1:SOIC-8',datasheet:'https://vendor.example/ex-1.pdf',revision:'Rev B'})
 assert.equal(profile.status,'partial')
 assert.equal(profile.source,'https://vendor.example/ex-1.pdf')
 assert.equal(profile.revision,'Rev B')
 assert.equal(profile.fields.registryRevision.value,'Rev B')
 assert.equal(profile.fields.operatingVoltage,undefined)
 assert.ok(profile.unknownFields.includes('operatingVoltage'))
 assert.deepEqual(profile.sources,['https://vendor.example/ex-1.pdf'])
})

test('fallback rejects missing or non-authoritative datasheet URLs',()=>{
 assert.equal(evidence.for({name:'Unknown',variant:'X',datasheet:''}),null)
 assert.equal(evidence.for({name:'Unknown',variant:'X',datasheet:'http://vendor.example/x.pdf'}),null)
 assert.equal(evidence.for({name:'Unknown',variant:'',datasheet:'https://vendor.example/x.pdf'}),null)
})
