// Universal Component Schema v1. Unknown values are represented by null.
const COMPONENT_SCHEMA_VERSION = 1
// Portable projects are untrusted input, including artwork metadata and wires.
function validPortableCircuit(circuit) {
  if (!circuit || typeof circuit.name !== 'string' || !Array.isArray(circuit.loads) ||
      circuit.loads.length > 500 || (circuit.ports != null && !Array.isArray(circuit.ports))) return false
  for (const load of circuit.loads) {
    if (!load || typeof load !== 'object') return false
    const part = load.definition
    if (!part) continue
    if (typeof part.name !== 'string' || !Array.isArray(part.pads) || part.pads.length > 2048 ||
        !Number.isFinite(part.w) || !Number.isFinite(part.h) ||
        part.w <= 0 || part.h <= 0 || part.w > 100000 || part.h > 100000) return false
    const ids = new Set()
    for (const pad of part.pads) {
      if (!pad || typeof pad.id !== 'string' || !pad.id || pad.id.length > 256 || ids.has(pad.id) ||
          typeof pad.label !== 'string' || pad.label.length > 512 ||
          !Number.isFinite(pad.x) || !Number.isFinite(pad.y) ||
          pad.x < 0 || pad.y < 0 || pad.x > part.w || pad.y > part.h) return false
      ids.add(pad.id)
    }
  }
  if (circuit.wires != null) {
    if (!Array.isArray(circuit.wires) || circuit.wires.length > 4000) return false
    for (const pair of circuit.wires) {
      if (!Array.isArray(pair) || pair.length !== 2) return false
      for (const end of pair) {
        if (!end || !Number.isInteger(end.i) || end.i < -1 || end.i >= circuit.loads.length ||
            typeof end.pad !== 'string' || !end.pad || end.pad.length > 256) return false
        const pads = end.i >= 0 ? circuit.loads[end.i].definition?.pads : null
        if (pads && !pads.some(pad => pad.id === end.pad)) return false
      }
    }
  }
  return true
}
function safeWebUrl(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null
  } catch { return null }
}
const COMPONENT_CATEGORIES = Object.freeze(['board','processor','sensor','motor-driver','battery','regulator','passive','connector','display','symbol','custom'])
function normalizeComponent(input) {
  if (!input || typeof input !== 'object') throw new TypeError('Component definition must be an object.')
  const identity = input.identity || {}
  const physical = input.physical || {}
  const electrical = input.electrical || {}
  const pins = Array.isArray(input.pins) ? input.pins : []
  const ids = new Set()
  for (const pin of pins) {
    if (!pin || typeof pin.id !== 'string' || !pin.id.trim() || ids.has(pin.id)) throw new TypeError('Every component pin needs a unique id.')
    if (!Number.isFinite(pin.x) || !Number.isFinite(pin.y)) throw new TypeError('Every component pin needs finite coordinates.')
    ids.add(pin.id)
  }
  const category = COMPONENT_CATEGORIES.includes(identity.category) ? identity.category : 'custom'
  return Object.freeze({
    schemaVersion: COMPONENT_SCHEMA_VERSION,
    identity: Object.freeze({ id: String(identity.id || ''), manufacturer: identity.manufacturer ?? null, partNumber: identity.partNumber ?? null, family: identity.family ?? null, variant: identity.variant ?? null, revision: identity.revision ?? null, category, aliases: Object.freeze(Array.isArray(identity.aliases) ? identity.aliases.map(String) : []) }),
    physical: Object.freeze({ width: Number.isFinite(physical.width) ? physical.width : null, height: Number.isFinite(physical.height) ? physical.height : null, asset: physical.asset ?? null, thumbnail: physical.thumbnail ?? null }),
    pins: Object.freeze(pins.map(pin => Object.freeze({ id: pin.id, label: pin.label ?? pin.id, number: pin.number ?? null, kind: pin.kind ?? 'unknown', signal: pin.signal ?? null, x: pin.x, y: pin.y, reserved: Boolean(pin.reserved), evidence: pin.evidence ?? null }))),
    electrical: Object.freeze({ operatingVoltage: electrical.operatingVoltage ?? null, logicVoltage: electrical.logicVoltage ?? null, current: electrical.current ?? null, interfaces: Object.freeze(Array.isArray(electrical.interfaces) ? electrical.interfaces.map(String) : []) }),
    electricalProfile: input.electricalProfile && typeof input.electricalProfile === 'object' ? Object.freeze(input.electricalProfile) : null,
    evidence: Object.freeze({ status: input.evidence?.status ?? 'unknown', sources: Object.freeze(Array.isArray(input.evidence?.sources) ? input.evidence.sources.map(String) : []), license: input.evidence?.license ?? null }),
    assets: Object.freeze(input.assets || {}), firmware: Object.freeze(input.firmware || {}), simulation: Object.freeze(input.simulation || {}), dependencies: Object.freeze(Array.isArray(input.dependencies) ? input.dependencies : [])
  })
}
function validateComponent(definition) { try { return { ok: true, value: normalizeComponent(definition), errors: [] } } catch (error) { return { ok: false, value: null, errors: [error.message] } } }
if (typeof module !== 'undefined') module.exports = { COMPONENT_SCHEMA_VERSION, COMPONENT_CATEGORIES, normalizeComponent, validateComponent, validPortableCircuit, safeWebUrl }
if (typeof window !== 'undefined') window.CircuitMindSchema = { COMPONENT_SCHEMA_VERSION, COMPONENT_CATEGORIES, normalizeComponent, validateComponent, validPortableCircuit, safeWebUrl }
