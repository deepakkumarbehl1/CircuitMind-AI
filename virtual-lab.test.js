const test=require('node:test')
const assert=require('node:assert/strict')
const simulation=require('./simulation')
const pad=(id,label,kind='gpio')=>({id,label,kind})
const Parts={model:load=>load.definition,ref:(c,node)=>({pad:c.loads[node.i].definition.pads.find(p=>p.id===node.pad)}),edges:c=>c.wires}
function circuit({sourceModel='voltage-source',sourceVoltage=5,resistanceOhm=1000,currentLimitA}={}){
 const source={name:'source',simulation:{model:sourceModel,voltageV:sourceVoltage,...(currentLimitA===undefined?{}:{currentLimitA})},definition:{pads:[pad('p','OUT'),pad('n','GND','ground')]}}
 const resistor={name:'load',simulation:{model:'resistor',resistanceOhm},definition:{pads:[pad('a','A'),pad('b','GND','ground')]}}
 return {loads:[source,resistor],wires:[[{i:0,pad:'p'},{i:1,pad:'a'}],[{i:0,pad:'n'},{i:1,pad:'b'}]]}
}

test('multimeter supports polarity, range handling and unsafe configurations',()=>{
 const solved=simulation.simulateDC(circuit(),Parts),node=Object.keys(solved.voltages).find(name=>name!=='0')
 assert.deepEqual(simulation.measureMultimeter(solved,{mode:'voltage',positive:node,negative:'0'}),{ok:true,mode:'voltage',value:5,unit:'V',polarity:'+',positive:node,negative:'0'})
 assert.equal(simulation.measureMultimeter(solved,{mode:'voltage',positive:'0',negative:node}).polarity,'-')
 assert.equal(simulation.measureMultimeter(solved,{mode:'voltage',positive:node,negative:'0',range:3}).overRange,true)
 assert.match(simulation.measureMultimeter(solved,{mode:'current',branch:'E1'}).error,/series|powered/i)
 assert.equal(simulation.measureMultimeter(solved,{mode:'current',branch:'E1',series:true}).ok,true)
 assert.match(simulation.measureMultimeter(solved,{mode:'resistance',branch:'E1'}).error,/energized/i)
 const passive=simulation.simulateDC(circuit({sourceVoltage:0}),Parts)
 assert.equal(simulation.measureMultimeter(passive,{mode:'resistance',branch:'E1'}).value,1000)
 assert.equal(simulation.measureMultimeter(passive,{mode:'continuity',branch:'E1',continuityOhm:1200}).continuity,true)
})

test('frequency response uses complex impedance for an RC low-pass',()=>{
 const source={name:'source',simulation:{model:'voltage-source',voltageV:1},definition:{pads:[pad('p','OUT'),pad('n','GND','ground')]}}
 const resistor={name:'series resistor',simulation:{model:'resistor',resistanceOhm:1000},definition:{pads:[pad('a','A'),pad('b','B')]}}
 const capacitor={name:'shunt capacitor',simulation:{model:'capacitor',capacitanceF:1e-6},definition:{pads:[pad('a','A'),pad('b','GND','ground')]}}
 const rc={loads:[source,resistor,capacitor],wires:[[{i:0,pad:'p'},{i:1,pad:'a'}],[{i:1,pad:'b'},{i:2,pad:'a'}],[{i:0,pad:'n'},{i:2,pad:'b'}]]}
 const result=simulation.frequencyResponse(rc,Parts,{frequencies:[1,1000],outputNode:'N2'})
 assert.equal(result.ok,true);assert.ok(result.points[0].magnitude>.99);assert.ok(result.points[1].magnitude<.2);assert.ok(result.points[1].phaseRad<0)
})

test('oscilloscope reports waveform statistics from actual transient samples',()=>{
 const samples=Array.from({length:9},(_,i)=>({timeS:i*.25,voltages:{N1:i%4<2?2:-2}}))
 const result=simulation.measureOscilloscope({ok:true,history:samples},{channel:'N1',triggerLevel:0,triggerEdge:'rising'})
 assert.equal(result.ok,true);assert.equal(result.peakToPeak,4);assert.equal(result.rms,2);assert.equal(result.frequencyHz,1);assert.equal(result.periodS,1);assert.equal(result.dutyCycle,5/9);assert.equal(result.unit,'V')
})

test('current-limited power supply recomputes a supported linear load',()=>{
 const result=simulation.simulateDC(circuit({sourceModel:'dc-supply',resistanceOhm:100,currentLimitA:.01}),Parts)
 assert.equal(result.ok,true);assert.equal(result.powerSupplies[0].mode,'constant-current');assert.equal(result.powerSupplies[0].limited,true);assert.ok(Math.abs(result.voltages.N1-1)<1e-9);assert.equal(result.findings[0].rule,'CM-SIM-PSU-001')
})

test('generator parameter changes alter numerical transient values',()=>{
 const c=circuit({sourceModel:'function-generator',sourceVoltage:0,resistanceOhm:1000})
 c.loads[0].simulation={model:'function-generator',offsetV:1,amplitudeV:1,frequencyHz:1,waveform:'sine'}
 const slow=simulation.simulateTransient(c,Parts,{steps:5,timeStep:.25}),fast=simulation.simulateTransient(c,Parts,{steps:5,timeStep:.25,sourceOverrides:{E0:{frequencyHz:2}}})
 assert.equal(slow.ok,true);assert.equal(fast.ok,true);assert.notDeepEqual(slow.history.map(s=>s.voltages.N1),fast.history.map(s=>s.voltages.N1))
})

test('diagnostics keep unsupported measurements explicit for Mentor/CircuitGuard',()=>{
 const diagnostic=simulation.diagnoseMeasurement({ok:false,error:'Oscilloscope requires a supported transient simulation history.'},{ok:false,findings:[{rule:'CM-SIM-UNKNOWN',severity:'Unknown'}]})
 assert.equal(diagnostic.findings.length,2);assert.equal(diagnostic.findings[0].rule,'CM-LAB-001');assert.equal(diagnostic.findings[1].rule,'CM-SIM-UNKNOWN')
})
