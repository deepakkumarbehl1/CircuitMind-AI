const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function setup() {
  class Element {
    constructor() { this.children = []; this.value = ''; this.disabled = false }
    append(...nodes) { this.children.push(...nodes) }
    prepend(...nodes) { this.children.unshift(...nodes) }
    replaceChildren(...nodes) { this.children = nodes }
    addEventListener(type, fn) { this[type] = fn }
    querySelector(selector) { return panelElements[selector] }
    remove() {}
  }
  const panelElements = Object.fromEntries(['#placeUniversal', '#universalPins', '#universalSelection', '.universal-reference-body'].map(key => [key, new Element()]))
  const library = new Element(), filter = new Element()
  const definitions = ['Alpha', 'Beta'].map(name => ({
    identity: { id: name, variant: name, category: 'board' },
    pins: [{ id: 'p1', label: 'GPIO0', x: 1, y: 2 }],
    physical: {}, evidence: { sources: [] }
  }))
  let placed
  const window = {
    CircuitMindRegistry: { search: q => definitions.filter(d => d.identity.variant.toLowerCase().includes(q.toLowerCase())) },
    CircuitMindParts: { definitions: [{ id: 'wrong', name: 'Beta extended' }] },
    chooseHardware: value => { placed = value }
  }
  const document = { readyState: 'complete', createElement: () => new Element(), getElementById: id => ({ library, filter })[id] }
  vm.runInNewContext(fs.readFileSync('universal-canvas.js', 'utf8'), { window, document })
  return { filter, panelElements, getPlaced: () => placed }
}

test('reference selection follows search and clears when no variant matches', () => {
  const { filter, panelElements } = setup()
  filter.value = 'Beta'; filter.input()
  assert.match(panelElements['#universalSelection'].textContent, /^Beta/)
  filter.value = 'missing'; filter.input()
  assert.equal(panelElements['#placeUniversal'].disabled, true)
  assert.equal(panelElements['#universalPins'].children.length, 0)
})

test('unverified reference placement cannot substitute a similarly named board', () => {
  const { filter, panelElements, getPlaced } = setup()
  filter.value = 'Beta'; filter.input()
  assert.equal(panelElements['#placeUniversal'].disabled, true)
  panelElements['#placeUniversal'].onclick()
  assert.equal(getPlaced(), undefined)
})
