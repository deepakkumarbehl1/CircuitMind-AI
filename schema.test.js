const test = require('node:test'), assert = require('node:assert/strict')
const { normalizeComponent, validateComponent } = require('./schema')
const { createRegistry } = require('./registry')
const fixture = { identity: { id: 'fixture-temp-1', manufacturer: 'Example', family: 'sensor', variant: 'v1', category: 'sensor', aliases: ['temperature sensor'] }, physical: { width: 80, height: 40 }, pins: [{ id: 'vcc', label: 'VCC', kind: 'power', x: 4, y: 10 }, { id: 'gnd', label: 'GND', kind: 'ground', x: 4, y: 30 }, { id: 'data', label: 'DATA', kind: 'gpio', x: 76, y: 20 }], electrical: { operatingVoltage: { min: 3, max: 5 }, interfaces: ['digital'] }, electricalProfile: { version: 2, identity: 'fixture-temp-1', fields: { operatingVoltage: { value: '3.0–3.6 V' } } }, evidence: { status: 'source-backed', sources: ['https://example.invalid/datasheet.pdf'] } }
test('new categories use the same schema and preserve unknown values', () => { const value = normalizeComponent(fixture); assert.equal(value.schemaVersion, 1); assert.equal(value.physical.asset, null); assert.equal(value.pins.length, 3); assert.equal(value.electricalProfile.version, 2) })
test('registry searches variants and aliases without renderer code', () => { const registry = createRegistry([fixture]); assert.equal(registry.search('temperature')[0].identity.id, fixture.identity.id); assert.equal(registry.search('unknown').length, 0) })
test('invalid definitions are rejected', () => { assert.equal(validateComponent({ identity: { id: 'bad' }, pins: [{ id: 'x', x: 1, y: 1 }, { id: 'x', x: 2, y: 2 }] }).ok, false) })

test('portable imports validate geometry and physical wire endpoints before rendering',()=>{
 const {validPortableCircuit:valid,safeWebUrl}=require('./schema')
 const part={name:'Resistor',w:100,h:40,pads:[{id:'a',label:'A',x:0,y:20},{id:'b',label:'B',x:100,y:20}]}
 const c={name:'Circuit',loads:[{definition:part}],wires:[[{i:0,pad:'a'},{i:0,pad:'b'}]]}
 assert.equal(valid(c),true)
 assert.equal(valid({...c,wires:[[{i:0,pad:'missing'},{i:0,pad:'b'}]]}),false)
 assert.equal(valid({...c,wires:[[{i:99,pad:'a'},{i:0,pad:'b'}]]}),false)
 assert.equal(valid({...c,loads:[{definition:{...part,pads:[{id:'a',label:'A',x:Infinity,y:0}]}}]}),false)
 assert.equal(valid({...c,loads:[{definition:{...part,name:null}}]}),false)
 assert.equal(safeWebUrl('javascript:alert(1)'),null)
 assert.equal(safeWebUrl('https://user:pass@example.com/'),null)
 assert.equal(safeWebUrl('https://example.com/p.pdf'),'https://example.com/p.pdf')
})
