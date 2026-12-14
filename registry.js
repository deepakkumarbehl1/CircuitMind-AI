// Data-driven registry. Rendering and wiring consume definitions through this API.
const { normalizeComponent: normalizeDefinition, validateComponent: validateDefinition } = typeof require === 'function' ? require('./schema') : window.CircuitMindSchema
function createRegistry(initial = []) {
  const entries = new Map()
  const add = definition => { const value = normalizeDefinition(definition); entries.set(value.identity.id, value); return value }
  const addMany = definitions => definitions.map(add)
  const get = id => entries.get(id) || null
  const search = query => { const q = String(query || '').trim().toLowerCase(); if (!q) return [...entries.values()]; return [...entries.values()].filter(c => [c.identity.id, c.identity.manufacturer, c.identity.partNumber, c.identity.family, c.identity.variant, ...c.identity.aliases].filter(Boolean).join(' ').toLowerCase().includes(q)) }
  initial.forEach(add)
  return Object.freeze({ add, addMany, get, search, all: () => [...entries.values()], validate: validateDefinition })
}
if (typeof module !== 'undefined') module.exports = { createRegistry }
if (typeof window !== 'undefined') window.createRegistry = createRegistry
