const test=require('node:test'),assert=require('node:assert/strict')
const {summarize,requiredChecks}=require('./audit-electrical-coverage.cjs')
test('coverage requires all reviewed checks and exact PCB terminal matches',()=>{
 const source='https://manufacturer.example/datasheet'
 const profile={id:'p',variant:'v',name:'board',pads:[{id:'a',label:'A'}],
  libraryElectricalEvidence:{status:'verified',source,fields:{},verification:{reviewed:true,source,
   checks:Object.fromEntries(requiredChecks.map(k=>[k,{result:'verified',source}]))}}}
 const proof={variant:'v',name:'board',source,pins:[{id:'a',label:'A',status:'board-position-matched'}]}
 assert.equal(summarize(profile,[proof]).status,'verified')
 assert.equal(summarize(profile,[proof]).completePcbPositionCoverage,true)
 assert.equal(summarize(profile,[{...proof,pins:[{...proof.pins[0],status:'port-net-matched-location-unverified'}]}]).completePcbPositionCoverage,false)
 delete profile.libraryElectricalEvidence.verification.checks.thermal
 assert.equal(summarize(profile,[proof]).status,'partial')
 profile.libraryElectricalEvidence.verification.checks.thermal={result:'not-applicable',source,reason:'Documented passive design'}
 assert.equal(summarize(profile,[proof]).status,'verified')
 assert.equal(summarize(profile,[{...proof,pins:[{...proof.pins[0],label:'B'}]}]).status,'partial')
 profile.libraryElectricalEvidence.conflicts=['conflicting limits']
 assert.equal(summarize(profile,[proof]).status,'partial')
})
