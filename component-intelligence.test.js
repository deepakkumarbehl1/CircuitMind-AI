const test=require('node:test'),assert=require('node:assert/strict')
const intelligence=require('./component-intelligence')

test('exact variant matching rejects similarly named hardware',()=>{
 const selected={manufacturer:'Example',partNumber:'ABC123',variant:'ABC123 breakout',revision:'B'}
 assert.equal(intelligence.compareIdentity(selected,{manufacturer:'Example',partNumber:'ABC123',variant:'ABC123 bare IC',revision:'B'}).status,'mismatch')
 assert.equal(intelligence.compareIdentity(selected,{manufacturer:'Example',partNumber:'ABC123',variant:'ABC123 breakout',revision:'B'}).status,'exact')
 assert.equal(intelligence.compareIdentity({...selected,componentKind:'breakout-board'},{...selected,componentKind:'bare-ic'}).status,'mismatch')
})

test('unknown component registration remains unverified and non-placeable',()=>{
 const unknown=intelligence.createUnknownComponent({manufacturer:'Unknown',variant:'MYSTERY-1',componentKind:'module'})
 assert.equal(unknown.status,'unverified');assert.equal(unknown.placementEligible,false);assert.equal(unknown.physical.asset,null);assert.ok(unknown.unresolved.includes('documented terminals'))
})

test('profile attachment preserves identity and rejects the wrong selected instance',()=>{
 const component={name:'ABC123 breakout',manufacturer:'Example',partNumber:'ABC123',variant:'ABC123 breakout'}
 const profile={identity:'ABC123 breakout',manufacturer:'Example',partNumber:'ABC123',fields:{operatingVoltage:{value:'3.3 V'}},status:'partial'}
 intelligence.attachElectricalProfile(component,{...profile,registryProfile:{version:2,identity:'ABC123 breakout'}});assert.equal(component.electricalProfile.identity,'ABC123 breakout');assert.equal(component.registryElectricalProfile.version,2)
 assert.throws(()=>intelligence.attachElectricalProfile({name:'ABC123 bare IC',variant:'ABC123 bare IC'},profile),/does not match/)
})

test('reassessment explains resolved and introduced findings',()=>{
 const before={issues:[['Critical','Echo is overvoltage'],['Review','Common ground unknown']]},after={issues:[['Review','Common ground unknown']]}
 const result=intelligence.reassessment(before,after);assert.equal(result.beforeCount,2);assert.equal(result.afterCount,1);assert.equal(result.resolved.length,1);assert.equal(result.introduced.length,0);assert.equal(result.changed,true);assert.match(result.summary,/resolved/)
})

test('attached profiles preserve validation, evidence and registry provenance',()=>{
 const component={name:'SENSOR-REV-A',variant:'SENSOR-REV-A'}
 intelligence.attachElectricalProfile(component,{identity:'SENSOR-REV-A',fields:{},validation:{valid:false,findings:[{kind:'conflict'}]},evidence:[{page:4,text:'Operating voltage: 3.3 V'}],unknownFields:['pinFunctions'],document:{revision:'B'},registryProfile:{version:2}})
 assert.equal(component.electricalProfile.validation.valid,false)
 assert.equal(component.electricalProfile.evidence[0].page,4)
 assert.deepEqual(component.electricalProfile.unknownFields,['pinFunctions'])
 assert.equal(component.electricalProfile.registryProfile.version,2)
})
