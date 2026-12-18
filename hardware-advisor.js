(function(){
'use strict'

/*
 * Smart Hardware Advisor
 *
 * This module is deliberately an orchestration boundary. It does not replace
 * CircuitGuard, the power-tree solver, dependency rules, registry, BOM, or
 * correction engine. Callers inject those existing functions so the advisor
 * remains usable offline and testable without changing shared application
 * files.
 */

const TABS = Object.freeze(['recommendations','architecture','compatibility','bom','troubleshooting','corrections'])

const finite = value => typeof value === 'number' && Number.isFinite(value)
const text = value => String(value ?? '').trim()
const list = value => Array.isArray(value) ? value : []
const first = (...values) => values.find(value => value !== undefined && value !== null)

function sourceRecord(value) {
  if (!value || typeof value !== 'object') return null
  const url = first(value.url, value.productUrl, value.supplierUrl, value.source?.url)
  const source = first(value.source, value.manufacturer, value.supplier, value.sourceName)
  if (!url && !source) return null
  return {source: source || null, url: url || null, partNumber: first(value.partNumber, value.mpn, value.sku) || null}
}

function margin(actual, limit, direction) {
  if (!finite(actual) || !finite(limit) || !limit) return null
  const ratio = direction === 'minimum' ? actual / limit : limit / actual
  return {actual, limit, ratio, percent: Math.round((ratio - 1) * 1000) / 10, direction,
    status: ratio >= 1 ? 'pass' : 'fail'}
}

function componentName(component, index) { return text(first(component?.name, component?.value, component?.id, `Component ${index + 1}`)) }

function compatibilityFromComponents(circuit) {
  const components = list(circuit?.loads || circuit?.components)
  const findings = []
  for (let index = 0; index < components.length; index += 1) {
    const component = components[index], name = componentName(component, index)
    const checks = [
      ['voltage', first(component.actualVoltage, component.operatingVoltage, component.voltage), first(component.minimumVoltage, component.minVoltage), 'minimum'],
      ['absolute-voltage', first(component.actualVoltage, component.operatingVoltage, component.voltage), first(component.absoluteMaximum, component.maxVoltage), 'maximum'],
      ['current', first(component.actualCurrent, component.current), first(component.maxCurrent, component.currentCapacity), 'maximum'],
      ['power', first(component.actualPower, component.power), first(component.maxPower, component.powerCapacity), 'maximum']
    ]
    for (const [kind, actual, limit, direction] of checks) {
      const result = margin(actual, limit, direction)
      if (result && result.status === 'fail') findings.push({severity:'Critical', kind, component:name,
        message:`${name} exceeds its documented ${kind} limit.`, why:'Operating outside the verified rating can cause malfunction or damage.', margin:result})
    }
    if (component.interface && component.requiresInterface && component.interface !== component.requiresInterface) {
      findings.push({severity:'Critical', kind:'interface', component:name,
        message:`${name} requires ${component.requiresInterface}, but the connected interface is ${component.interface}.`,
        why:'The signaling or electrical interface is not documented as compatible.'})
    }
  }
  return findings
}

function normalizeFinding(finding) {
  const severity = first(finding?.severity, 'Review')
  return {severity, rule:first(finding?.rule, 'CircuitGuard'), message:first(finding?.message, 'A hardware compatibility condition requires review.'),
    why: severity === 'Critical' ? 'The documented circuit evidence indicates a possible malfunction or hardware damage risk.' : 'The available evidence is incomplete or needs confirmation.',
    affected:list(finding?.affected), terminals:list(finding?.terminals), source:first(finding?.source, null),
    recommendation:first(finding?.recommendation, finding?.correction, null), calculation:first(finding?.calculation, null),
    missingComponent:first(finding?.missingComponent, null), verification:first(finding?.verification, 'deterministic')}
}

function componentRequirements(circuit, resolveDependencies, profiles, maxDepth = 4) {
  if (typeof resolveDependencies !== 'function') return []
  const components = list(circuit?.loads || circuit?.components), netlist = list(circuit?.nets || circuit?.wires)
  const findings = []
  const visited = new Set()
  const visit = (component, label, depth) => {
    if (!component || depth > maxDepth) return
    const identity = text(first(component.id, component.partNumber, component.name, label))
    if (visited.has(identity)) return
    visited.add(identity)
    const resolved = resolveDependencies(component, netlist, profiles || {}) || []
    resolved.forEach(item => {
      const normalized = {...item, component:label, missing:item.missing === true, depth}
      findings.push(normalized)
      // A dependency may itself be a recommended, source-backed component with
      // supporting requirements. Re-evaluate it without inventing a topology.
      const recommended = first(item.component, item.componentDefinition, item.recommendedComponent, item.definition)
      if (recommended && typeof recommended === 'object') visit(recommended, componentName(recommended, findings.length), depth + 1)
    })
  }
  components.forEach((component, index) => visit(component, componentName(component, index), 0))
  return findings
}

function procurementItem(item) {
  const evidence = sourceRecord(item)
  const mandatory=item.mandatory===true||item.required===true||item.missing===true
  return {kind:first(item.kind, item.category, 'supporting component'), quantity:Math.max(1, Number(item.quantity) || 1), mandatory, requirementType:mandatory?'manufacturer-required':'engineering-recommendation',
    specification:first(item.specification, item.value, 'Documented specification required'), reason:first(item.reason, 'Required by the verified circuit evidence.'),
    severity:first(item.severity, 'Review'), missing:item.missing === true, source:evidence, alternatives:[]}
}

function alternativesFor(item, registry) {
  if (!registry) return []
  const records = typeof registry.search === 'function' ? registry.search(item.kind || item.specification) : list(registry)
  return list(records).filter(candidate => candidate && candidate.id !== item.id).map(candidate => ({
    id:first(candidate.id, candidate.partNumber), name:first(candidate.name, candidate.value, candidate.id),
    compatibility:'candidate only; verify exact ratings and terminals', source:sourceRecord(candidate)
  })).filter(candidate => candidate.source || candidate.name).slice(0, 5)
}

function delegatedCalculation(request, dependencies) {
  if (typeof dependencies.calculateValue === 'function') {
    try { return {kind:first(request?.kind, 'component-value'), result:dependencies.calculateValue(request), verification:'delegated'} }
    catch { return {kind:first(request?.kind, 'component-value'), result:null, verification:'unknown'} }
  }
  if (typeof dependencies.calculateDivider === 'function' && request?.kind === 'voltage-divider') {
    const result = dependencies.calculateDivider(request.sourceVoltage, request.targetVoltage, request.loadCurrent, request.ratio)
    return result ? {kind:request.kind, result, verification:'delegated'} : {kind:request.kind, result:null, verification:'unknown'}
  }
  return {kind:first(request?.kind, 'component-value'), result:null, verification:'unsupported'}
}

function createHardwareAdvisor(dependencies = {}) {
  const inspect = dependencies.inspectElectricalSafety
  const analyzePower = dependencies.analyzePowerTree
  const resolve = dependencies.resolveDependencies
  const registry = dependencies.registry
  const correctionPlanner = dependencies.planVoltageDivider
  return Object.freeze({
    version: 1,
    tabs: TABS.slice(),
    analyze(input = {}) {
      const circuit = input.circuit || input
      const safety = typeof inspect === 'function' ? inspect(circuit) : {findings:[], coverage:{status:'unknown'}}
      const powerTree = typeof analyzePower === 'function' ? analyzePower(circuit) : safety.powerTree || {findings:[]}
      const findings = [...list(safety.findings), ...list(powerTree.findings), ...compatibilityFromComponents(circuit)].map(normalizeFinding)
      const dependenciesFound = componentRequirements(circuit, resolve, input.profiles || dependencies.profiles)
      const bom = dependenciesFound.filter(item => item.missing !== false).map(procurementItem)
      bom.forEach(item => { item.alternatives = alternativesFor(item, registry) })
      const sources = list(circuit?.loads || circuit?.components).map(sourceRecord).filter(Boolean)
      const corrections = findings.filter(item => item.recommendation && correctionPlanner).map(item => ({kind:'validated correction preview', approved:false, status:'review', recommendation:item.recommendation}))
      const calculations = list(input.valueRequests).map(request => delegatedCalculation(request, dependencies))
      return {version:1, status: findings.some(item => item.severity === 'Critical') ? 'action-required' : 'review',
        findings, compatibility:findings.filter(item => item.rule !== 'CircuitGuard'), bom, sources,
        powerTree, coverage:first(safety.coverage, powerTree.coverage, {status:'unknown'}), corrections, calculations,
        topology:{components:list(circuit?.loads || circuit?.components).length, nets:list(circuit?.nets).length, wires:list(circuit?.wires).length}}
    },
    adapter(context = {}) {
      const report = this.analyze(context)
      const by = (predicate, fallback) => { const items = report.findings.filter(predicate); return items.length ? items : fallback }
      return {get(tab) {
        if (tab === 'compatibility') return report.compatibility
        if (tab === 'bom') return report.bom
        if (tab === 'corrections') return report.corrections
        if (tab === 'troubleshooting') return by(item => item.severity === 'Critical', report.findings)
        if (tab === 'architecture') return [{message:`${report.topology.components} components · ${report.topology.wires} physical connections`, coverage:report.coverage}]
        return by(item => item.severity !== 'Critical', report.findings)
      }, report}
    }
  })
}

if (typeof module !== 'undefined') module.exports = {createHardwareAdvisor, TABS, margin, sourceRecord}
else window.CircuitMindHardwareAdvisor = {createHardwareAdvisor, TABS, margin, sourceRecord}
}())
