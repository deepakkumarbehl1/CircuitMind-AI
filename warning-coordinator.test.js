'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {createWarningCoordinator,normalizeWarning,warningId}=require('./warning-coordinator')

test('normalizes the unified warning contract and stable IDs',()=>{
 const a=normalizeWarning({rule:'CM-VOLT-001',severity:'Critical',component:'ESP32',terminals:['GPIO17'],nets:['n1'],powerDomains:['5V'],message:'overvoltage',recommendation:'add level shifter',source:'datasheet',evidenceKind:'exact'},'wiring')
 const b=normalizeWarning({rule:'CM-VOLT-001',severity:'Critical',component:'ESP32',terminals:['GPIO17'],nets:['n1'],powerDomains:['5V'],message:'changed wording'},'final-review')
 assert.equal(a.id,b.id); assert.equal(a.severity,'CRITICAL'); assert.equal(a.lifecycleSource,'wiring'); assert.equal(a.evidence.kind,'manufacturer-backed'); assert.equal(a.recommendations[0].mandatory,false)
})

test('normalizes CircuitGuard object terminals and array affected references for the UI',()=>{
 const warning=normalizeWarning({rule:'CM-PIN-001',severity:'Critical',affected:['instance:-1',{component:'instance:-1',pin:'J1.4'}],message:'terminal limit exceeded'},'wiring')
 assert.deepEqual(warning.affected.components,['instance:-1'])
 assert.deepEqual(warning.affected.terminals,['instance:-1 · J1.4'])
 assert.equal(warning.id,warningId({rule:'CM-PIN-001',affected:['instance:-1',{component:'instance:-1',pin:'J1.4'}]}))
})

test('stable warning identities distinguish separate instances of the same model',()=>{
 const first=warningId({rule:'CM-VOLT-002',component:'DRV8833#1',terminals:['VM']})
 const second=warningId({rule:'CM-VOLT-002',component:'DRV8833#2',terminals:['VM']})
 assert.notEqual(first,second)
})

test('deduplicates CircuitGuard and Advisor copies while preserving highest severity',()=>{
 const coordinator=createWarningCoordinator({evaluateCircuit:()=>({findings:[
  {rule:'CM-LOGIC-001',severity:'Warning',component:'U1',message:'level mismatch'},
  {rule:'CM-LOGIC-001',severity:'Critical',component:'U1',message:'same condition from Advisor'}
 ]})})
 const result=coordinator.evaluate({components:[{id:'U1'}]},'wiring')
 assert.equal(result.warnings.length,1); assert.equal(result.warnings[0].severity,'CRITICAL')
})

test('reevaluation resolves warnings after a valid correction',()=>{
 let unsafe=true
 const coordinator=createWarningCoordinator({evaluateCircuit:()=>({findings:unsafe?[{rule:'CM-MOTOR-GPIO-001',severity:'Critical',component:'M1',message:'motor on GPIO'}]:[]})})
 assert.equal(coordinator.evaluate({},'placement').counts.active,1)
 unsafe=false
 const result=coordinator.evaluate({},'wiring')
 assert.equal(result.warnings.length,0); assert.equal(result.resolved.length,1); assert.equal(result.resolved[0].resolutionState,'resolved')
})

test('pre-purchase lifecycle delegates to analyzePurchase and preserves unknowns',()=>{
 const calls=[]
 const coordinator=createWarningCoordinator({evaluatePurchase:input=>{calls.push(input);return {prePurchaseFindings:[{rule:'CM-PREBUY-UNKNOWN-001',severity:'Unknown',component:'board',message:'rating unavailable'}],coverage:{status:'partial'}}}})
 const result=coordinator.evaluate({proposedComponents:[{id:'board'}]},'pre-purchase')
 assert.equal(calls.length,1); assert.equal(result.warnings[0].severity,'UNKNOWN'); assert.equal(result.coverage.status,'partial')
})

test('incomplete wiring does not become an invented unsafe warning',()=>{
 const coordinator=createWarningCoordinator({evaluateCircuit:input=>({findings:[],coverage:{status:'incomplete',reason:'wiring in progress'},topology:{components:input.components?.length||0,wires:0}})})
 const result=coordinator.evaluate({components:[{id:'U1',name:'controller'}],wires:[]},'wiring')
 assert.equal(result.warnings.length,0)
 assert.equal(result.coverage.status,'incomplete')
})

test('stale async evaluations are cancelled and newer results win',async()=>{
 let calls=0
 const coordinator=createWarningCoordinator({evaluateCircuit:()=>({findings:[{rule:`CM-ASYNC-${++calls}`,severity:'Advisory',component:'U1',message:'check'}]})})
 const first=coordinator.evaluateAsync({},'final-review'); coordinator.cancel(); const stale=await first
 assert.equal(stale.cancelled,true)
 const current=await coordinator.evaluateAsync({},'final-review'); assert.equal(current.cancelled,false); assert.match(current.warnings[0].ruleId,/CM-ASYNC/)
})

test('lifecycle rejects unknown names and does not silently evaluate',()=>{
 const coordinator=createWarningCoordinator({evaluateCircuit:()=>({})})
 assert.throws(()=>coordinator.evaluate({},'pointer-move'),/Unsupported warning lifecycle/)
 assert.equal(warningId({rule:'A',component:'X'}),warningId({rule:'A',component:'X'}))
})

test('100-component warning evaluation stays bounded and scheduled work debounces',async()=>{
 let evaluations=0
 const coordinator=createWarningCoordinator({evaluateCircuit:input=>{
  evaluations++
  return {findings:Array.from({length:100},(_,index)=>({rule:'CM-SCALE-001',severity:'Advisory',component:`U${index}`,message:'review'}))}
 }})
 const started=process.hrtime.bigint()
 const result=coordinator.evaluate({components:Array.from({length:100},(_,index)=>({id:`U${index}`}))},'final-review')
 const elapsedMs=Number(process.hrtime.bigint()-started)/1e6
 assert.equal(result.warnings.length,100)
 assert.ok(elapsedMs < 250,`100-component evaluation took ${elapsedMs.toFixed(2)}ms`)
 const a=coordinator.schedule({},'wiring',5), b=coordinator.schedule({},'wiring',5)
 const scheduled=await Promise.all([a,b]); assert.equal(scheduled[0].cancelled,true); assert.equal(scheduled[1].cancelled,false); assert.equal(evaluations,2)
})
