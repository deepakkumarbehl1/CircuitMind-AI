(function(){
'use strict'

/*
 * WarningCoordinator is an orchestration boundary. It consumes existing
 * CircuitGuard, power-tree and Smart Hardware Advisor reports; it does not
 * replace their electrical rules.
 */
const crypto = typeof require === 'function' ? require('node:crypto') : null
const LIFECYCLES = Object.freeze(['selection','pre-purchase','placement','wiring','value-change','power-source-change','controller-change','removal','simulation-readiness','firmware-readiness','final-review'])
const list = value => Array.isArray(value) ? value : []
const values = value => value == null ? [] : (Array.isArray(value) ? value : [value])
const text = value => String(value ?? '').trim()
const first = (...values) => values.find(value => value !== undefined && value !== null)

function normalizeReferences(value, field = 'component') {
  return values(value).map(item => {
    if (item && typeof item === 'object') {
      if (field === 'terminal') {
        const component = text(first(item.component, item.instance, item.owner))
        const pin = text(first(item.pin, item.pad, item.id, item.label))
        return component && pin ? `${component} · ${pin}` : component || pin
      }
      return text(first(item[field], item.name, item.id, item.value))
    }
    return text(item)
  }).filter(Boolean)
}

function severity(value) {
  const normalized = text(value).toLowerCase()
  if (normalized === 'critical') return 'CRITICAL'
  if (normalized === 'error' || normalized === 'fail') return 'ERROR'
  if (normalized === 'warning' || normalized === 'review') return 'WARNING'
  if (normalized === 'advisory' || normalized === 'info') return 'ADVISORY'
  return 'UNKNOWN'
}

function stableParts(item = {}) {
  const affected = item.affected && typeof item.affected === 'object' && !Array.isArray(item.affected) ? item.affected : {}
  const affectedList = Array.isArray(item.affected) ? item.affected : []
  const componentRefs = affectedList.filter(value => !value || typeof value !== 'object' || (!('pin' in value) && !('pad' in value)))
  const terminalRefs = affectedList.filter(value => value && typeof value === 'object' && ('pin' in value || 'pad' in value))
  return {
    rule: text(first(item.rule, item.kind, 'UNCLASSIFIED')),
    components: normalizeReferences(first(affected.components, item.components, item.component, componentRefs), 'component').sort(),
    terminals: normalizeReferences(first(affected.terminals, item.terminals, terminalRefs), 'terminal').sort(),
    nets: normalizeReferences(first(affected.nets, item.nets), 'net').sort(),
    powerDomains: normalizeReferences(first(affected.powerDomains, item.powerDomains), 'powerDomain').sort()
  }
}

function warningId(item) {
  const payload = JSON.stringify(stableParts(item))
  const digest = crypto ? crypto.createHash('sha256').update(payload).digest('hex').slice(0, 20) : payload.replace(/[^a-z0-9]+/gi, '-').slice(0, 80)
  return `warning:${digest}`
}

function sourceEvidence(item = {}) {
  const evidence = first(item.evidence, item.sourceEvidence, {})
  const kind = text(first(item.evidenceKind, evidence.kind, item.verification)).toLowerCase()
  const normalizedKind = kind.includes('exact') || kind.includes('source') ? 'manufacturer-backed' : kind.includes('family') ? 'generic-family' : kind.includes('calcul') ? 'calculated' : kind.includes('user') ? 'user-provided' : 'unknown'
  return {kind:normalizedKind, source:first(item.source, evidence.source, null), page:first(item.page, evidence.page, null), confidence:first(item.confidence, evidence.confidence, normalizedKind === 'unknown' ? 'unknown' : 'documented')}
}

function normalizeWarning(item = {}, lifecycle = 'final-review') {
  const parts = stableParts(item)
  const affected = item.affected && typeof item.affected === 'object' && !Array.isArray(item.affected) ? item.affected : {}
  const recommendations = list(first(item.recommendations, item.corrections)).length ? list(first(item.recommendations, item.corrections)) : (item.recommendation ? [{text:item.recommendation, mandatory:item.mandatory === true || item.required === true}] : [])
  return {
    id:warningId(item), ruleId:parts.rule, severity:severity(item.severity),
    affected:{components:parts.components, terminals:parts.terminals, nets:parts.nets, powerDomains:parts.powerDomains},
    trigger:first(item.trigger, item.calculation, item.margin, null),
    explanation:text(first(item.explanation, item.why, item.message, 'The available engineering evidence requires review.')),
    recommendations:recommendations.map(value => typeof value === 'string' ? {text:value, mandatory:false} : {text:text(first(value.text, value.recommendation, value.message)), mandatory:value.mandatory === true || value.required === true}),
    evidence:sourceEvidence(item), lifecycleSource:lifecycle, resolutionState:'active', verification:first(item.verification, 'unknown')
  }
}

function flattenReport(report = {}, lifecycle) {
  return [...list(report.findings), ...list(report.prePurchaseFindings), ...list(report.compatibility)].map(item => normalizeWarning(item, lifecycle))
}

function deduplicate(warnings) {
  const result = new Map()
  warnings.forEach(item => {
    const existing = result.get(item.id)
    if (!existing || (item.severity === 'CRITICAL' && existing.severity !== 'CRITICAL')) result.set(item.id, item)
  })
  return [...result.values()]
}

function createWarningCoordinator(options = {}) {
  const advisor = options.advisor
  const evaluateCircuit = options.evaluateCircuit || (input => advisor?.analyze(input) || {})
  const evaluatePurchase = options.evaluatePurchase || (input => advisor?.analyzePurchase(input) || {})
  const history = new Map()
  let generation = 0, timer = null, pendingResolve = null

  function evaluate(input = {}, lifecycle = 'final-review') {
    if (!LIFECYCLES.includes(lifecycle)) throw new Error(`Unsupported warning lifecycle: ${lifecycle}`)
    const report = lifecycle === 'pre-purchase' ? evaluatePurchase(input) : evaluateCircuit(input)
    const current = deduplicate(flattenReport(report, lifecycle))
    const previous = [...history.values()]
    const currentIds = new Set(current.map(item => item.id))
    const resolved = previous.filter(item => !currentIds.has(item.id)).map(item => ({...item, resolutionState:'resolved', lifecycleSource:lifecycle}))
    history.clear(); current.forEach(item => history.set(item.id, item))
    return {lifecycle, generation, warnings:current, resolved, report, counts:{active:current.length, resolved:resolved.length}, coverage:report.coverage || {status:'unknown'}}
  }

  async function evaluateAsync(input = {}, lifecycle = 'final-review') {
    const token = ++generation
    const report = await Promise.resolve().then(() => lifecycle === 'pre-purchase' ? evaluatePurchase(input) : evaluateCircuit(input))
    if (token !== generation) return {cancelled:true, generation:token, warnings:[]}
    const current = deduplicate(flattenReport(report, lifecycle)), previous = [...history.values()], currentIds = new Set(current.map(item => item.id))
    const resolved = previous.filter(item => !currentIds.has(item.id)).map(item => ({...item, resolutionState:'resolved', lifecycleSource:lifecycle}))
    history.clear(); current.forEach(item => history.set(item.id, item))
    return {cancelled:false, lifecycle, generation:token, warnings:current, resolved, report, counts:{active:current.length, resolved:resolved.length}, coverage:report.coverage || {status:'unknown'}}
  }

  return Object.freeze({
    version:1, lifecycles:LIFECYCLES.slice(), evaluate, evaluateAsync,
    cancel(){ generation += 1; return generation },
    schedule(input = {}, lifecycle = 'final-review', delay = 50){
      if (timer) { clearTimeout(timer); timer = null; if (pendingResolve) pendingResolve({cancelled:true, reason:'debounced'}); pendingResolve = null }
      return new Promise(resolve => { pendingResolve = resolve; timer = setTimeout(() => { timer = null; const finish = pendingResolve; pendingResolve = null; Promise.resolve(evaluateAsync(input, lifecycle)).then(finish) }, Math.max(0, Number(delay) || 0)) })
    },
    active(){ return [...history.values()] }
  })
}

if (typeof module !== 'undefined') module.exports = {createWarningCoordinator, normalizeWarning, warningId, severity, LIFECYCLES}
else window.CircuitMindWarningCoordinator = {createWarningCoordinator, normalizeWarning, warningId, severity, LIFECYCLES}
}())
