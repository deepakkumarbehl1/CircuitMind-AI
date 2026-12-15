'use strict'
const test = require('node:test'), assert = require('node:assert/strict')
const {createHardwareAdvisor, margin, sourceRecord} = require('./hardware-advisor')

test('margins are calculated only from finite documented values', () => {
  assert.equal(margin(5, 3, 'maximum').status, 'fail')
  assert.equal(margin(5, 3, 'minimum').status, 'pass')
  assert.equal(margin('5', 3, 'maximum'), null)
})

test('advisor composes CircuitGuard, power tree and dependency findings', () => {
  const calls = {safety:0,power:0,dependencies:0}
  const advisor = createHardwareAdvisor({
    inspectElectricalSafety: circuit => { calls.safety++; return {findings:[{rule:'CM-VOLT-001',severity:'Critical',message:'undervoltage',affected:['U1'],verification:'deterministic'}],coverage:{status:'calculated'}} },
    analyzePowerTree: () => { calls.power++; return {findings:[{rule:'CM-POWER-TREE-001',severity:'Review',message:'power margin',recommendation:'verify supply'}],coverage:{status:'partial'}} },
    resolveDependencies: () => { calls.dependencies++; return [{kind:'decoupling',specification:'100nF',reason:'required bypass',severity:'Critical',missing:true,source:'datasheet'}] },
    registry: [{id:'C1',name:'100nF ceramic',url:'https://example.test/c1',partNumber:'C1'}]
  })
  const report = advisor.analyze({loads:[{id:'U1',actualVoltage:2.5,minimumVoltage:3.0}],wires:[['U1.1','GND']]})
  assert.equal(calls.safety,1); assert.equal(calls.power,1); assert.equal(calls.dependencies,1)
  assert.equal(report.status,'action-required'); assert.equal(report.findings.length,3); assert.equal(report.bom[0].quantity,1)
  assert.equal(report.bom[0].alternatives[0].source.url,'https://example.test/c1')
})

test('unknown and unsupported evidence is preserved without fabricated procurement data', () => {
  const advisor = createHardwareAdvisor({inspectElectricalSafety:() => ({findings:[{severity:'Unknown',message:'rating unavailable',verification:'unknown'}]}), analyzePowerTree:()=>({findings:[]})})
  const report = advisor.analyze({components:[{id:'X'}]})
  assert.equal(report.findings[0].verification,'unknown'); assert.equal(report.bom.length,0)
  assert.equal(sourceRecord({name:'unverified'}),null)
})

test('adapter exposes the stable Mentor purchasing tabs and contextual report', () => {
  const advisor = createHardwareAdvisor({inspectElectricalSafety:()=>({findings:[]}),analyzePowerTree:()=>({findings:[]})})
  const adapter = advisor.adapter({components:[],wires:[]})
  assert.deepEqual(advisor.tabs,['recommendations','architecture','compatibility','bom','troubleshooting','corrections'])
  assert.equal(typeof adapter.get,'function'); assert.equal(adapter.get('architecture')[0].message,'0 components · 0 physical connections')
})

test('recommended supporting components are evaluated recursively with a bounded visited set', () => {
  const calls = []
  const resolver = component => {
    calls.push(component.id)
    if (component.id === 'U1') return [{kind:'regulator', missing:true, componentDefinition:{id:'REG1', supportingRequirements:[{kind:'decoupling'}]}}]
    if (component.id === 'REG1') return [{kind:'decoupling', missing:true, specification:'100nF'}]
    return []
  }
  const advisor = createHardwareAdvisor({inspectElectricalSafety:()=>({findings:[]}), analyzePowerTree:()=>({findings:[]}), resolveDependencies:resolver})
  const report = advisor.analyze({components:[{id:'U1'}]})
  assert.deepEqual(calls,['U1','REG1']); assert.deepEqual(report.bom.map(item=>item.kind),['regulator','decoupling'])
})

test('value requests use delegated calculations and never invent unsupported values', () => {
  const advisor = createHardwareAdvisor({
    inspectElectricalSafety:()=>({findings:[]}), analyzePowerTree:()=>({findings:[]}),
    calculateValue: request => { if(request.kind === 'unknown') throw Error('unsupported'); return {value:request.targetVoltage / 2, unit:'V', source:'fixture'} }
  })
  const report = advisor.analyze({valueRequests:[{kind:'divider',targetVoltage:3.3},{kind:'unknown'}]})
  assert.equal(report.calculations[0].result.value,1.65)
  assert.equal(report.calculations[0].verification,'delegated')
  assert.equal(report.calculations[1].verification,'unknown')
})
