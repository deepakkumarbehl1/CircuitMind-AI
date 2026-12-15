const test=require('node:test'),assert=require('node:assert/strict'),{evidenceNumber,applyElectricalEvidence}=require('./electrical-bridge'),{audit}=require('./engine')
test('documented requirements stay separate from actual operating inputs',()=>{const l={ma:NaN,volts:NaN,limit:NaN,electricalEvidence:{identity:'SENSOR-1',fields:{current:{value:'30 mA'},operatingVoltage:{value:'3.3 V'},logicVoltage:{value:'3.3 V'}},status:'partial'}};applyElectricalEvidence(l);assert.equal(Number.isNaN(l.ma),true);assert.equal(Number.isNaN(l.volts),true);assert.equal(Number.isNaN(l.limit),true);assert.equal(l.electricalProfile.identity,'SENSOR-1');l.ma=99;applyElectricalEvidence(l);assert.equal(l.ma,99);assert.equal(evidenceNumber({value:'unknown'}),NaN)})
test('documented input limits can inform a safety comparison without inventing signal voltage',()=>{const l={name:'Documented receiver',pin:4,volts:5,count:1,ma:10,limit:NaN,electricalEvidence:{identity:'RX-1',fields:{inputLimits:{value:'3.3 V'}}}};applyElectricalEvidence(l);assert.equal(l.limit,3.3);const result=audit({limit:3.3,budget:100,loads:[l]});assert.equal(result.issues.some(([kind])=>kind==='Critical'),true)})
test('profile bridge preserves validation and maps only source-backed stress ratings',()=>{
 const l={name:'R-1',stressRatings:{kind:'resistor'},electricalEvidence:{identity:'R-1',status:'partial',validation:{valid:false,findings:[{kind:'conflict'}]},fields:{resistanceOhms:{value:'100 Ω',source:'datasheet',normalized:{typical:100}},tolerance:{value:'5 %',source:'datasheet',normalized:{typical:5}},powerWatts:{value:'0.25 W',source:'datasheet',normalized:{typical:.25}},current:{value:'2 A'}}}}
 applyElectricalEvidence(l)
 assert.equal(l.electricalProfile.validation.valid,false)
 assert.equal(l.stressRatings.resistanceOhms.value,100)
 assert.equal(l.stressRatings.toleranceFraction.value,.05)
 assert.equal(l.stressRatings.powerWatts.value,.25)
 assert.equal(l.stressRatings.current,undefined)
})
test('mapped datasheet ratings participate in the real CircuitGuard stress audit',()=>{
 const load={id:'instance:0',name:'R-1',stressRatings:{kind:'resistor'},stressOperating:{reference:'rail',resistorPowerCondition:'fixture',resistorRmsCurrentA:.2},electricalEvidence:{identity:'R-1',fields:{resistanceOhms:{value:'100 Ω',source:'datasheet',normalized:{typical:100}},tolerance:{value:'0 %',source:'datasheet',normalized:{typical:0}},powerWatts:{value:'0.25 W',source:'datasheet',normalized:{typical:.25}}}}}
 applyElectricalEvidence(load)
 const {inspectElectricalSafety}=require('./electrical-safety')
 const result=inspectElectricalSafety({loads:[load],nets:[{terminals:[{component:'instance:0',pin:'a'}],actualVoltage:20,reference:'rail'},{terminals:[{component:'instance:0',pin:'b'}],actualVoltage:0,reference:'rail'}]})
 assert.equal(result.findings.find(f=>f.rule==='CM-RESISTOR-001').severity,'Critical')
})
test('documented operating voltage reaches power-tree bounds without overwriting measured inputs',()=>{
 const load={name:'REG-1',volts:5,powerRequirements:{},electricalEvidence:{identity:'REG-1',fields:{operatingVoltage:{value:'3.0–3.6 V',source:'datasheet',normalized:{minimum:3,typical:null,maximum:3.6,unit:'V'}},absoluteMaximum:{value:'4 V',source:'datasheet',normalized:{typical:4,unit:'V'}}}}}
 applyElectricalEvidence(load)
 assert.equal(load.volts,5)
 assert.equal(load.minimumVoltage,3)
 assert.equal(load.maximumVoltage,3.6)
 assert.deepEqual(load.powerRequirements.voltageMinV,{value:3,status:'source-backed',source:'datasheet'})
 assert.equal(load.absoluteMaximum,4)
})
