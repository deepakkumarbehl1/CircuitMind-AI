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

test('imported physical artwork is rendered without a fabricated container', () => {
  const context = {}
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('art.js', 'utf8'), context)
  const art = vm.runInContext('HardwareArt', context)
  const svg = art.art({asset:'/assets/parts/'+ 'a'.repeat(64)+'.png', w:120, h:80, pads:[], type:'module', art:'physical'})
  assert.match(svg, /<image /)
  assert.doesNotMatch(svg, /<rect /)
})
