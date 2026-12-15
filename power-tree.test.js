const test=require('node:test'),assert=require('node:assert/strict')
const {analyzePowerTree}=require('./power-tree')
const documented=(value,source='fixture datasheet')=>({value,source})

test('sums distinct running, startup and peak demand without inventing unknown loads',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'5V supply',domain:'5V',voltageV:documented(5),currentA:documented(2)}]},loads:[
  {name:'sensor',powerRequirements:{domain:'5V',voltageMinV:documented(4.5),voltageMaxV:documented(5.5),runningCurrentA:documented(.2),startupCurrentA:documented(.3),peakCurrentA:documented(.4)}},
  {name:'unknown motor',powerRequirements:{domain:'5V',runningCurrentA:documented(1)}}]})
 const domain=result.domains.find(d=>d.id==='5V')
 assert.equal(domain.runningCurrentA.value,1.2)
 assert.equal(domain.peakCurrentA,undefined)
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-003'&&f.severity==='Unknown'))
 assert.equal(result.coverage.bounded,true)
})

test('detects source capacity and load voltage incompatibility with actionable recommendations',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'3V3',domain:'logic',voltageV:documented(3.3),currentA:documented(.5)}]},loads:[{id:'ultrasonic',name:'5V receiver',powerRequirements:{domain:'logic',voltageMinV:documented(4.5),voltageMaxV:documented(5.5),runningCurrentA:documented(.4),startupCurrentA:documented(.8),peakCurrentA:documented(.9)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-006'&&f.severity==='Critical'))
 assert.equal(result.findings.find(f=>f.rule==='CM-POWER-TREE-006').missingComponent,'voltage-regulator')
})

test('checks regulator capacity, calculated dissipation and thermal limits',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12),currentA:documented(3)}],regulators:[{id:'buck',inputDomain:'raw',outputDomain:'logic',inputVoltageMinV:documented(9),outputVoltageV:documented(5),outputCurrentMaxA:documented(1),powerWatts:documented(2),thermalResistanceCPerW:documented(20),maxJunctionC:documented(80),ambientC:documented(30)}]},loads:[{name:'motor controller',powerRequirements:{domain:'logic',runningCurrentA:documented(.5),startupCurrentA:documented(1.5),peakCurrentA:documented(2)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-007'&&f.severity==='Critical'))
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-009'&&f.severity==='Critical'))
})

test('checks source ranges and regulator output voltage before accepting a rail',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(8),voltageMinV:documented(7),voltageMaxV:documented(9)}],regulators:[{id:'logic regulator',inputDomain:'raw',outputDomain:'logic',inputVoltageMinV:documented(9),inputVoltageMaxV:documented(12),outputVoltageV:documented(5),outputVoltageMinV:documented(4.8),outputVoltageMaxV:documented(5.2),outputCurrentMaxA:documented(1),efficiencyFraction:documented(.8)}]},loads:[{name:'3V3-only sensor',powerRequirements:{domain:'logic',voltageMinV:documented(3),voltageMaxV:documented(3.6),runningCurrentA:documented(.1),startupCurrentA:documented(.1),peakCurrentA:documented(.1)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-008'&&f.severity==='Critical'))
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-006'&&f.severity==='Critical'))
 assert.equal(result.domains.find(d=>d.id==='logic').regulators[0].inputCurrent.status,'calculated')
})

test('checks positive and negative source voltage excursions independently',()=>{
 const base={powerTree:{enabled:true,sources:[{id:'rippled rail',domain:'logic',voltageV:documented(5),voltagePeakMinV:documented(4.8),voltagePeakMaxV:documented(5.2)}]},loads:[{name:'sensitive receiver',powerRequirements:{domain:'logic',transientVoltageMinV:documented(4.5),transientVoltageMaxV:documented(5.5),runningCurrentA:documented(.1)}}]}
 const safe=analyzePowerTree(base)
 assert.equal(safe.findings.find(f=>f.rule==='CM-POWER-TREE-028'),undefined)
 base.powerTree.sources[0].voltagePeakMaxV=documented(6)
 assert.ok(analyzePowerTree(base).findings.some(f=>f.rule==='CM-POWER-TREE-028'&&f.severity==='Critical'))
 base.powerTree.sources[0].voltagePeakMaxV=documented(5.2)
 base.loads[0].powerRequirements.transientVoltageMinV=documented(5)
 base.powerTree.sources[0].voltagePeakMinV=documented(4)
 assert.ok(analyzePowerTree(base).findings.some(f=>f.rule==='CM-POWER-TREE-028'&&f.severity==='Critical'))
})

test('keeps missing source excursion evidence unknown',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'unmeasured rail',domain:'logic',voltageV:documented(5)}]},loads:[{name:'transient receiver',powerRequirements:{domain:'logic',transientVoltageMaxV:documented(5.5),runningCurrentA:documented(.1)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-028'&&f.severity==='Unknown'))
})

test('checks documented regenerative current against source absorption capacity',()=>{
 const base={powerTree:{enabled:true,sources:[{id:'battery rail',domain:'bus',voltageV:documented(12),sinkCurrentA:documented(2)}]},loads:[{name:'motor return',powerRequirements:{domain:'bus',regenerativeCurrentA:documented(1),runningCurrentA:documented(.2)}}]}
 const safe=analyzePowerTree(base)
 assert.equal(safe.domains[0].regenerativeCurrentA.value,1)
 assert.equal(safe.coverage.regenerativeDomains,1)
 assert.equal(safe.findings.find(f=>f.rule==='CM-POWER-TREE-029'),undefined)
 base.powerTree.sources[0].sinkCurrentA=documented(.5)
 assert.ok(analyzePowerTree(base).findings.some(f=>f.rule==='CM-POWER-TREE-029'&&f.severity==='Critical'))
})

test('derives a reverse-current envelope from a documented negative waveform and keeps missing sink ratings unknown',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'unrated rail',domain:'bus',voltageV:documented(12)}]},loads:[{name:'regenerative motor',powerRequirements:{domain:'bus',waveform:{minimumCurrentA:documented(-.8),maximumCurrentA:documented(1),pulseDurationS:documented(.01),repetitionHz:documented(2)},runningCurrentA:documented(.2)}}]})
 assert.equal(result.domains[0].regenerativeCurrentA.value,.8)
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-029'&&f.severity==='Unknown'))
})

test('keeps conflicting regenerative evidence unknown',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'rail',domain:'bus',voltageV:documented(12),sinkCurrentA:documented(2)}]},loads:[{name:'conflicting return',powerRequirements:{domain:'bus',regenerativeCurrentA:{value:1,status:'conflicting',source:'conflict'},runningCurrentA:documented(.2)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-029'&&f.severity==='Unknown'))
})

test('keeps common-ground uncertainty and source-ground shorts explicit',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,requireCommonGround:true,sources:[{id:'source',domain:'logic',voltageV:documented(3.3)}]},loads:[],nets:[{terminals:[{component:'source',role:'power-source'},{component:'return',role:'ground'}]}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-011'&&f.severity==='Unknown'))
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-012'&&f.severity==='Critical'))
})

test('keeps declared power-path state and detects an active backfeed loop',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,paths:[
  {id:'source-to-rail',from:'battery',to:'rail',state:'closed',direction:'forward'},
  {id:'rail-to-battery',from:'rail',to:'battery',state:'closed',direction:'forward'},
  {id:'unknown-switch',from:'rail',to:'load',state:'unknown'}
 ]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-014'&&f.severity==='Unknown'))
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-015'&&f.severity==='Critical'))
 assert.equal(result.coverage.paths,3)
})

test('resolves scenario-specific paths and flags powered-to-unpowered sequencing',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,scenario:'startup',domainStates:{driver:'powered',receiver:'unpowered'},paths:[
  {id:'signal-enable',from:'driver',to:'receiver',state:'open',states:{startup:'closed',shutdown:'open'}}
 ]},loads:[]})
 assert.equal(result.scenario,'startup')
 assert.equal(result.paths[0].resolvedState,'closed')
 assert.ok(result.findings.some(f=>f.rule==='CM-SEQUENCE-001'&&f.severity==='Critical'))
})

test('evaluates additional declared operating scenarios without changing the selected result',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,scenario:'normal',domainStates:{driver:'powered',receiver:'powered'},scenarios:[{id:'charging',domainStates:{driver:'powered',receiver:'unpowered'}}],paths:[
  {id:'charger-signal',from:'driver',to:'receiver',state:'open',states:{normal:'open',charging:'closed'}}
 ]},loads:[]})
 assert.equal(result.paths[0].resolvedState,'open')
 assert.equal(result.coverage.scenarios,2)
 assert.ok(result.scenarios.find(s=>s.id==='charging').findings.some(f=>f.rule==='CM-SEQUENCE-001'&&f.severity==='Critical'))
})

test('keeps source and regulator operating states scenario-aware',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,scenario:'startup',sources:[{id:'battery',domain:'logic',state:'on',states:{startup:'off'},voltageV:documented(5),currentA:documented(1)}]},loads:[{name:'receiver',powerRequirements:{domain:'logic',runningCurrentA:documented(.1)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-004'&&f.severity==='Unknown'))
 const unknown=analyzePowerTree({powerTree:{enabled:true,scenario:'startup',sources:[{id:'battery',domain:'logic',state:'mystery',voltageV:documented(5),currentA:documented(1)}]},loads:[{name:'receiver',powerRequirements:{domain:'logic',runningCurrentA:documented(.1)}}]})
 assert.ok(unknown.findings.some(f=>f.rule==='CM-POWER-TREE-014'&&f.severity==='Unknown'))
})

test('evaluates ordered shutdown transitions and detects a conducting path into an unpowered receiver',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,paths:[{id:'signal',from:'driver',to:'receiver',state:'closed'}],transitions:[{id:'shutdown',from:'normal',to:'shutdown',durationS:documented(.01),fromDomainStates:{driver:'powered',receiver:'powered'},toDomainStates:{driver:'powered',receiver:'unpowered'},fromPathStates:{signal:'closed'},toPathStates:{signal:'closed'}}]},loads:[]})
 assert.equal(result.coverage.transitions,1)
 assert.deepEqual(result.transitions[0].pathChanges,[{id:'signal',before:'closed',after:'closed'}])
 assert.ok(result.findings.some(f=>f.rule==='CM-SEQUENCE-001'&&f.severity==='Critical'&&f.affected.includes('shutdown')))
})

test('accepts a documented isolation transition without declaring it unsafe',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,paths:[{id:'signal',from:'driver',to:'receiver',state:'closed'}],transitions:[{id:'safe-shutdown',from:'normal',to:'shutdown',durationS:documented(.01),fromDomainStates:{driver:'powered',receiver:'powered'},toDomainStates:{driver:'powered',receiver:'unpowered'},fromPathStates:{signal:'closed'},toPathStates:{signal:'open'}}]},loads:[]})
 assert.equal(result.transitions[0].pathChanges[0].after,'open')
 assert.equal(result.findings.find(f=>f.rule==='CM-SEQUENCE-001'),undefined)
 assert.equal(result.findings.find(f=>f.rule==='CM-POWER-TREE-025'),undefined)
})

test('keeps rail state and source state conflicts explicit during charging transitions',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'charger',domain:'pack',state:'on',voltageV:documented(12)}],transitions:[{id:'charger-enable',from:'idle',to:'charging',durationS:documented(.05),toDomainStates:{pack:'powered'},toSourceStates:{charger:'off'}}]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-SEQUENCE-002'&&f.severity==='Unknown'))
 assert.equal(result.transitions[0].supplyChanges[0].after[0].state,'off')
})

test('keeps incomplete transition duration and endpoint state explicitly unknown',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,paths:[{id:'switch',from:'source',to:'rail',state:'unknown'}],transitions:[{id:'charging',from:'idle',to:'charging',fromDomainStates:{source:'powered'}}]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-025'&&f.severity==='Unknown'))
 assert.equal(result.coverage.status,'partial')
})

test('calculates bounded fault current and checks documented interrupt capacity',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,paths:[{id:'fuse-1',from:'source',to:'load',state:'closed'}],faults:[
  {id:'battery-short',voltageUpperV:documented(12),voltageLowerV:documented(10),loopResistanceMinOhms:documented(1),loopResistanceMaxOhms:documented(2),interruptCurrentMaxA:documented(8),path:'fuse-1'},
  {id:'uncertain-short',voltageUpperV:documented(12),loopResistanceMinOhms:documented(.1)}
 ]},loads:[]})
 const overload=result.findings.find(f=>f.rule==='CM-POWER-TREE-017')
 assert.equal(overload.severity,'Critical')
 assert.equal(overload.calculation.maximumCurrentA,12)
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-016'&&f.severity==='Unknown'))
 assert.equal(result.coverage.faults,2)
})

test('requires an active protection path that traces back to a documented source',()=>{
 const safe=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[{id:'fuse',from:'battery',to:'load',state:'closed'}],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),voltageLowerV:documented(12),loopResistanceMinOhms:documented(2),loopResistanceMaxOhms:documented(2),interruptCurrentMaxA:documented(10)}]},loads:[]})
 assert.deepEqual(safe.findings.filter(f=>f.rule==='CM-POWER-TREE-016'),[])
 assert.deepEqual(safe.findings.find(f=>f.rule==='CM-POWER-TREE-017'),undefined)
 const inactive=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[{id:'fuse',from:'battery',to:'load',state:'open'}],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),loopResistanceMinOhms:documented(2)}]},loads:[]})
 assert.ok(inactive.findings.some(f=>f.rule==='CM-POWER-TREE-016'&&f.severity==='Unknown'))
})

test('requires explicit parallel evidence before aggregating multiple fault sources',()=>{
 const base={powerTree:{enabled:true,sources:[
  {id:'battery-a',domain:'a',voltageV:documented(12),prospectiveFaultCurrentA:documented(5)},
  {id:'battery-b',domain:'b',voltageV:documented(12),prospectiveFaultCurrentA:documented(7)}
 ],paths:[
  {id:'a-bus',from:'battery-a',to:'bus',state:'closed'},
  {id:'b-bus',from:'battery-b',to:'bus',state:'closed'},
  {id:'fuse',from:'bus',to:'load',state:'closed'}
 ],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),loopResistanceMinOhms:documented(2),interruptCurrentMaxA:documented(10)}]},loads:[]}
 const unknown=analyzePowerTree(base)
 assert.ok(unknown.findings.some(f=>f.rule==='CM-POWER-TREE-016'&&f.severity==='Unknown'))
 base.powerTree.faults[0].sourceCombination='parallel'
 const parallel=analyzePowerTree(base)
 assert.equal(parallel.findings.find(f=>f.rule==='CM-POWER-TREE-016'),undefined)
 assert.equal(parallel.findings.find(f=>f.rule==='CM-POWER-TREE-017').severity,'Critical')
 assert.equal(parallel.findings.find(f=>f.rule==='CM-POWER-TREE-017').calculation.conservativeMaximumCurrentA,12)
})

test('checks protection clearing against downstream withstand only at a matching exact point',()=>{
 const base={powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[{id:'fuse',from:'battery',to:'load',state:'closed'}],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),loopResistanceMinOhms:documented(2),interruptCurrentMaxA:documented(20),clearingCurrentA:documented(6),clearing:{clearingTestCurrentA:documented(6),condition:'cold',downstreamCondition:'cold',clearingTimeMaxS:documented(.2),downstreamWithstandTimeS:documented(.1)}}]},loads:[]}
 const overload=analyzePowerTree(base)
 assert.ok(overload.findings.some(f=>f.rule==='CM-POWER-TREE-020'&&f.severity==='Critical'))
 base.powerTree.faults[0].clearing.downstreamWithstandTimeS=10
 const safe=analyzePowerTree(base)
 assert.equal(safe.findings.find(f=>f.rule==='CM-POWER-TREE-020'),undefined)
 base.powerTree.faults[0].clearingCurrentA=8
 const mismatch=analyzePowerTree(base)
 assert.ok(mismatch.findings.some(f=>f.rule==='CM-POWER-TREE-020'&&f.severity==='Unknown'))
})

test('detects a conductive bypass around an explicitly declared fuse path',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[
  {id:'fuse',from:'battery',to:'load',state:'closed',protectionType:'fuse'},
  {id:'wire-bypass',from:'battery',to:'load',state:'closed'}
 ],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),loopResistanceMinOhms:documented(2),interruptCurrentMaxA:documented(20)}]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-021'&&f.severity==='Critical'))
})

test('uses time-current curve brackets conservatively and never certifies interpolation as safe',()=>{
 const base={powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[{id:'fuse',from:'battery',to:'load',state:'closed',protectionType:'fuse'}],faults:[{id:'load-short',domain:'load',path:'fuse',voltageUpperV:documented(12),loopResistanceMinOhms:documented(2),interruptCurrentMaxA:documented(20),clearingCurrentA:documented(7),clearing:{condition:'cold',downstreamCondition:'cold',downstreamWithstandTimeS:documented(.15),curve:[{currentA:documented(5),clearingTimeS:documented(.2),condition:'cold'},{currentA:documented(10),clearingTimeS:documented(.1),condition:'cold'}]}}]},loads:[]}
 const unsafe=analyzePowerTree(base)
 assert.ok(unsafe.findings.some(f=>f.rule==='CM-POWER-TREE-022'&&f.severity==='Critical'))
 base.powerTree.faults[0].clearing.downstreamWithstandTimeS=1
 const uncertain=analyzePowerTree(base)
 assert.ok(uncertain.findings.some(f=>f.rule==='CM-POWER-TREE-022'&&f.severity==='Unknown'))
})

test('reports documented protection trip thresholds without mutating the declared circuit',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'battery',domain:'raw',voltageV:documented(12)}],paths:[{id:'breaker',from:'battery',to:'load',state:'closed',protectionType:'fuse',tripCurrentMaxA:documented(4),tripDelayS:documented(.01)}],faults:[{id:'load-short',domain:'load',path:'breaker',voltageUpperV:documented(12),loopResistanceMinOhms:documented(1),interruptCurrentMaxA:documented(20)}]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-023'&&f.severity==='Critical'))
 assert.equal(result.tripEvaluations[0].expectedState,'tripped')
 assert.equal(result.tripEvaluations[0].postTripState,'isolated')
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-024'&&f.severity==='Review'))
 assert.equal(result.paths[0].resolvedState,'closed')
})

test('does not calculate a fault envelope when voltage bounds are reversed',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,faults:[{id:'bad-bounds',voltageUpperV:documented(9),voltageLowerV:documented(12),loopResistanceMinOhms:documented(1),loopResistanceMaxOhms:documented(2)}]},loads:[]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-016'&&f.severity==='Unknown'))
 assert.equal(result.coverage.calculated,0)
})

test('preserves repeated pulse evidence and calculates a bounded average envelope',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true,sources:[{id:'supply',domain:'logic',voltageV:documented(5),currentA:documented(2)}]},loads:[{name:'motor pulse',powerRequirements:{domain:'logic',runningCurrentA:documented(.2),peakCurrentA:documented(2),waveform:{repeating:true,pulseDurationS:documented(.01),repetitionHz:documented(10)}}}]})
 const envelope=result.domains.find(d=>d.id==='logic').timeEnvelopes[0]
 assert.equal(envelope.dutyCycle,.1)
 assert.equal(envelope.averageCurrentA.value,.38)
 assert.equal(envelope.averageCurrentA.status,'calculated')
 assert.ok(!result.findings.some(f=>f.rule==='CM-POWER-TREE-018'))
})

test('compares repeated pulse dissipation only with an exact thermal limit',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'heated actuator',powerRequirements:{domain:'logic',runningCurrentA:documented(.2),peakCurrentA:documented(2),dissipationW:documented(10),powerWatts:documented(.5),waveform:{repeating:true,pulseDurationS:documented(.1),repetitionHz:documented(2)}}}]})
 const finding=result.findings.find(f=>f.rule==='CM-POWER-TREE-019')
 assert.equal(finding.severity,'Critical')
 assert.equal(finding.calculation.averagePowerW,2)
 const unknown=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'unrated actuator',powerRequirements:{domain:'logic',peakCurrentA:documented(2),dissipationW:documented(10),waveform:{repeating:true,pulseDurationS:documented(.1),repetitionHz:documented(2)}}}]})
 assert.ok(unknown.findings.some(f=>f.rule==='CM-POWER-TREE-019'&&f.severity==='Unknown'))
})

test('checks a source-backed switching envelope only at its documented condition',()=>{
 const base={powerTree:{enabled:true},loads:[{name:'power switch',powerRequirements:{domain:'logic',switching:{voltageV:documented(24),currentA:documented(5),durationS:documented(.001),condition:'25C'},switchingLimits:{maximumVoltageV:documented(30),maximumCurrentA:documented(6),maximumDurationS:documented(.002),condition:'25C'}}}]}
 const safe=analyzePowerTree(base)
 assert.equal(safe.domains[0].switchingEnvelopes[0].currentA,5)
 assert.equal(safe.coverage.switchingEnvelopes,1)
 assert.equal(safe.findings.find(f=>f.rule==='CM-POWER-TREE-026'),undefined)
 base.loads[0].powerRequirements.switching.currentA= documented(7)
 assert.ok(analyzePowerTree(base).findings.some(f=>f.rule==='CM-POWER-TREE-026'&&f.severity==='Critical'))
})

test('keeps switching SOA condition mismatches unknown rather than interpolating',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'unmatched switch',powerRequirements:{domain:'logic',switching:{voltageV:documented(24),currentA:documented(5),durationS:documented(.001),condition:'hot'},switchingLimits:{maximumVoltageV:documented(30),maximumCurrentA:documented(6),maximumDurationS:documented(.002),condition:'25C'}}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-026'&&f.severity==='Unknown'))
})

test('calculates cumulative thermal history over a documented cycle window',()=>{
 const base={powerTree:{enabled:true},loads:[{name:'thermal actuator',powerRequirements:{domain:'logic',thermalHistory:[{powerW:documented(4),durationS:documented(.1)},{powerW:documented(2),durationS:documented(.2)}],thermalCycleS:documented(1),powerWatts:documented(1)}}]}
 const safe=analyzePowerTree(base),envelope=safe.domains[0].thermalEnvelopes[0]
 assert.equal(envelope.energyJ,.8)
 assert.equal(envelope.averagePowerW.value,.8)
 assert.equal(safe.coverage.thermalEnvelopes,1)
 assert.equal(safe.findings.find(f=>f.rule==='CM-POWER-TREE-027'),undefined)
 base.loads[0].powerRequirements.powerWatts=documented(.5)
 assert.ok(analyzePowerTree(base).findings.some(f=>f.rule==='CM-POWER-TREE-027'&&f.severity==='Critical'))
})

test('keeps incomplete cumulative thermal evidence explicitly unknown',()=>{
 const result=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'unknown thermal history',powerRequirements:{domain:'logic',thermalHistory:[{powerW:documented(4),durationS:documented(.1)}],thermalCycleS:documented(1)}}]})
 assert.ok(result.findings.some(f=>f.rule==='CM-POWER-TREE-027'&&f.severity==='Unknown'))
})

test('keeps missing or invalid waveform evidence unknown',()=>{
 const missing=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'unknown pulse',powerRequirements:{domain:'logic',peakCurrentA:documented(2)}}]})
 assert.ok(missing.findings.some(f=>f.rule==='CM-POWER-TREE-018'&&f.severity==='Unknown'))
 const reversed=analyzePowerTree({powerTree:{enabled:true},loads:[{name:'reversed pulse',powerRequirements:{domain:'logic',runningCurrentA:documented(.1),peakCurrentA:documented(1),waveform:{repeating:true,pulseDurationS:documented(2),repetitionHz:documented(1),minimumCurrentA:documented(2),maximumCurrentA:documented(1)}}}]})
 assert.ok(reversed.findings.some(f=>f.rule==='CM-POWER-TREE-018'&&f.severity==='Unknown'))
})

test('does not claim an unrequested tree safe',()=>{
 const result=analyzePowerTree({loads:[{name:'unknown'}]})
 assert.equal(result.enabled,false)
 assert.deepEqual(result.findings,[])
})

