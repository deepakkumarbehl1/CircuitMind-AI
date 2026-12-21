const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const Parts = require('./components')

test('documented board profiles preserve physical header identity and asset metadata', () => {
  const profile = Parts.get('s3-N8@1')
  const circuit = Parts.board({ ...profile, asset: '/assets/components/esp32-s3-generated.png' })
  assert.equal(profile.pads.length, 44)
  assert.equal(profile.pads.filter(pin => pin.id.startsWith('J1.')).length, 22)
  assert.equal(profile.pads.filter(pin => pin.id.startsWith('J3.')).length, 22)
  assert.equal(circuit.asset, '/assets/components/esp32-s3-generated.png')
  assert.equal(circuit.profile, 's3-N8@1')
})

test('universal physical modules retain assets through the netlist model', () => {
  const physical = { id: 'fixture-hc', type: 'module', name: 'HC-SR04', asset: '/assets/components/hc-sr04-module.svg', w: 220, h: 100, art: 'generic', pads: [{ id: 'vcc', label: 'VCC', kind: 'power', x: 20, y: 80 }, { id: 'gnd', label: 'GND', kind: 'ground', x: 40, y: 80 }] }
  const load = Parts.peripheral(physical)
  const model = Parts.model(load)
  assert.equal(model.asset, physical.asset)
  assert.equal(model.pads[0].id, 'vcc')
})

test('stable connector IDs survive wiring and model inspection', () => {
  const board = Parts.board(Parts.get('s3-N8@1'))
  board.loads.push(Parts.peripheral(Parts.get('rtc@1')))
  Parts.connect(board, { i: -1, pad: 'J1.4' }, { i: 0, pad: 'JP1.3' })
  assert.equal(board.loads[0].clock, 4)
  assert.equal(Parts.ref(board, { i: 0, pad: 'JP1.3' }).pad.id, 'JP1.3')
})

test('repeated placements receive distinct instance identities', () => {
  const existing = [{ instanceId: 'rtc@1' }, { instanceId: 'rtc@1-1' }]
  assert.equal(Parts.componentId({ id: 'rtc@1' }, 0, existing), 'rtc@1-2')
  assert.equal(Parts.componentId({ id: 'rtc@1' }, 0, []), 'rtc@1')
})

test('explicit wire crossings remain separate until the user connects them', () => {
  const board = Parts.board(Parts.get('s3-N8@1'))
  board.loads.push(Parts.peripheral(Parts.get('rtc@1')), Parts.peripheral(Parts.get('rtc@1')))
  const first = [{ i: 0, pad: 'JP1.3' }, { i: 1, pad: 'JP1.4' }]
  const second = [{ i: 0, pad: 'JP1.4' }, { i: 1, pad: 'JP1.3' }]
  board.wires = [first, second]
  const a = Parts.edgeKey(first), b = Parts.edgeKey(second)
  assert.equal(Parts.edges(board).some(edge => edge.virtual), false)
  assert.equal(Parts.toggleCrossing(board, a, b), true)
  const connected = Parts.edges(board).filter(edge => edge.virtual)
  assert.equal(connected.length, 1)
  assert.deepEqual(connected[0].crossing, { schema: 1, a, b, connected: true })
  assert.equal(Parts.toggleCrossing(board, a, b), false)
  assert.equal(Parts.edges(board).some(edge => edge.virtual), false)
})

test('imported physical artwork is rendered without a fabricated container', () => {
  const context = {}
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('art.js', 'utf8'), context)
  const art = vm.runInContext('HardwareArt', context)
  const svg = art.art({asset:'/assets/parts/'+ 'a'.repeat(64)+'.png', w:120, h:80, pads:[], type:'module', art:'physical'})
  assert.match(svg, /<image /)
  assert.match(svg, /asset-fallback/)
  assert.match(svg, /Asset unavailable|physical component/)
})

test('asset-backed components retain a visible fallback and a generic body hit target', () => {
  const context = {}
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('art.js', 'utf8'), context)
  const art = vm.runInContext('HardwareArt', context)
  const svg = art.art({asset:'/assets/parts/'+ 'b'.repeat(64)+'.svg', name:'Resistor fixture', w:80, h:32, pads:[], type:'module', art:'physical'})
  assert.match(svg, /class="asset-fallback"/)
  assert.match(fs.readFileSync('canvas.js', 'utf8'), /class="part-hit"/)
  assert.match(fs.readFileSync('canvas.js', 'utf8'), /function physicalSlot\(index\)/)
})
