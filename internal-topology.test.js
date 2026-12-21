const test=require('node:test'),assert=require('node:assert/strict')
const Parts=require('./components'),{buildNetlist,simulateDC}=require('./simulation')
const {studioSafetyTopology}=require('./electrical-safety')
const pad=(id,kind='passive')=>({id,label:id,kind,x:0,y:0})
function fixture(){
 const loads=[
  {name:'Supply',definition:{pads:[pad('p'),pad('g','ground')]},simulation:{model:'voltage-source',voltageV:5}},
  {name:'Resistor',definition:{pads:[pad('a'),pad('b')]},simulation:{model:'resistor',resistanceOhm:1000}},
  {name:'Source-declared terminal strip',definition:{pads:['a','b','c','d','e','f'].map(id=>pad(id)),internal:[['b','c'],['a','b'],['d','e'],['f','missing'],['a','a']]}}
 ]
 const wires=[[{i:0,pad:'p'},{i:2,pad:'a'}],[{i:2,pad:'c'},{i:1,pad:'a'}],[{i:1,pad:'b'},{i:0,pad:'g'}]]
 return {loads,wires}
}
test('documented internal buses join transitive nets without modifying drawn wires or adding floating groups',()=>{
 const c=fixture(),original=JSON.stringify(c),edges=Parts.electricalEdges(c)
 assert.equal(Parts.edges(c).length,3)
 assert.ok(edges.length>3)
 const net=buildNetlist(c,Parts)
 assert.equal(net.endpointNets['0:p'],net.endpointNets['1:a'])
 assert.equal(net.endpointNets['2:b'],net.endpointNets['2:c'])
 assert.equal(net.endpointNets['2:d'],undefined)
 assert.equal(net.endpointNets['2:missing'],undefined)
 assert.equal(JSON.stringify(c),original)
 const result=simulateDC(c,Parts)
 assert.equal(result.ok,true)
 assert.equal(Math.abs(result.branches.E1.currentA),0.005)
 assert.equal(buildNetlist(JSON.parse(original),Parts).endpointNets['1:a'],net.endpointNets['1:a'])
})
test('safety topology shares internal buses and preserves independent nets',()=>{
 const c=fixture(),resolve=n=>Parts.ref(c,n)?.pad
 const topology=studioSafetyTopology(c,Parts.electricalEdges(c),resolve)
 assert.ok(topology.nets.some(n=>n.terminals.some(t=>t.component==='instance:0'&&t.pin==='p')&&n.terminals.some(t=>t.component==='instance:1'&&t.pin==='a')))
 assert.ok(topology.nets.some(n=>n.terminals.some(t=>t.component==='instance:0'&&t.pin==='g')&&!n.terminals.some(t=>t.component==='instance:0'&&t.pin==='p')))
})
test('no source bus is inferred from matching labels or unused terminals',()=>{
 const c=fixture();delete c.loads[2].definition.internal
 const net=buildNetlist(c,Parts)
 assert.notEqual(net.endpointNets['0:p'],net.endpointNets['1:a'])
 assert.equal(net.endpointNets['2:b'],undefined)
})
