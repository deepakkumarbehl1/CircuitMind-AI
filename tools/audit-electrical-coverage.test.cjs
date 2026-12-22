const test=require('node:test'),assert=require('node:assert/strict')
const {summarize,requiredChecks,verificationWorkItem}=require('./audit-electrical-coverage.cjs')
test('coverage requires all reviewed checks and exact PCB terminal matches',()=>{
 const source='https://manufacturer.example/datasheet'
 const profile={id:'p',variant:'v',name:'board',pads:[{id:'a',label:'A'}],
  libraryElectricalEvidence:{identity:'board',variant:'v',status:'verified',source,fields:{},verification:{reviewed:true,source,scope:'manufacturer-board-profile',revision:'test revision',
   checks:Object.fromEntries(requiredChecks.map(k=>[k,{result:'verified',source,section:k,detail:'Reviewed test fixture'}]))}}}
 const proof={variant:'v',name:'board',source,pins:[{id:'a',label:'A',status:'board-position-matched'}]}
 assert.equal(summarize(profile,[proof]).status,'verified')
 assert.equal(summarize(profile,[proof]).completePcbPositionCoverage,true)
 assert.equal(summarize(profile,[{...proof,pins:[{...proof.pins[0],status:'port-net-matched-location-unverified'}]}]).completePcbPositionCoverage,false)
 delete profile.libraryElectricalEvidence.verification.checks.thermal
 assert.equal(summarize(profile,[proof]).status,'partial')
 profile.libraryElectricalEvidence.verification.checks.thermal={result:'not-applicable',source,section:'thermal',detail:'Passive fixture',reason:'Documented passive design'}
 assert.equal(summarize(profile,[proof]).status,'verified')
 assert.equal(summarize(profile,[{...proof,pins:[{...proof.pins[0],label:'B'}]}]).status,'partial')
 profile.libraryElectricalEvidence.conflicts=['conflicting limits']
 assert.equal(summarize(profile,[proof]).status,'partial')
})
test('verification queue distinguishes missing evidence, incomplete reviews and conflicts',()=>{
 const p={id:'physical:a',variant:'v',name:'module',pads:[{id:'p',label:'P'}],assetStatus:'ambiguous-source-artwork'}
 const missing=verificationWorkItem(p)
 assert.equal(missing.status,'unverified')
 assert.deepEqual(missing.blockers,['no-source-backed-electrical-profile','no-exact-manufacturer-physical-proof','artwork-identity-review'])
 assert.ok(verificationWorkItem({...p,profileKind:'bare-ic'}).blockers.includes('no-exact-manufacturer-package-proof'))
 assert.ok(verificationWorkItem({...p,profileKind:'footprint-template'}).blockers.includes('no-component-identity'))
 p.libraryElectricalEvidence={source:'https://example.org/board',status:'partial',conflicts:['different limits']}
 const partial=verificationWorkItem(p)
 assert.equal(partial.status,'partial');assert.ok(partial.blockers.includes('conflicting-evidence'))
 assert.ok(partial.blockers.includes('electrical-review-incomplete'))
 assert.equal(partial.source,'https://example.org/board')
})
