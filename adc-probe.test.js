const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const adc=require('./adc-probe'),sim=require('./simulation'),probe=require('./i2c-probe'),evidence=require('./module-electrical-evidence'),Parts=require('./components')
let profile
function board(){
 if(profile)return profile
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 profile=c.window.CircuitMindPhysicalLibrary.search('ADS1115').find(p=>p.libraryElectricalEvidence)
 assert.ok(profile);return profile
}
function fixture(){
 const p=board(),simple=(name,pads,simulation)=>({name,simulation,definition:{name,pads:pads.map(([id,kind])=>({id,label:id,kind}))}})
 const loads=[{name:p.name,definition:p},simple('Supply',[['+', 'power'],['-','ground']],{model:'voltage-source',voltageV:3.3}),
  simple('Upper',[['a','passive'],['b','passive']],{model:'resistor',resistanceOhm:1000}),
  simple('Lower',[['a','passive'],['b','passive']],{model:'resistor',resistanceOhm:1000}),
  simple('Bus host',[['SDA','gpio'],['SCL','gpio']],null)]
 const id=label=>p.pads.find(a=>a.label===label).id
 const wire=(i,a,j,b)=>[{i,pad:a},{i:j,pad:b}]
 return {loads,wires:[wire(0,id('VDD'),1,'+'),wire(0,id('GND'),1,'-'),
  wire(1,'+',2,'a'),wire(2,'b',3,'a'),wire(3,'a',0,id('AIN0')),wire(3,'b',1,'-'),
  wire(0,id('SDA'),4,'SDA'),wire(0,id('SCL'),4,'SCL')]}
}
const evaluate=(c,word=adc.config())=>adc.evaluate(c,Parts,sim,probe,evidence,{index:0,word})
test('ideal single-shot conversion decodes gain, channel, rate and clips only at full scale',()=>{
 const r=adc.convert(adc.config(3,2,4),1.024,3.3)
 assert.equal(r.channel,3);assert.equal(r.code,16384);assert.equal(r.registerHex,'0x4000');assert.equal(r.samplesPerSecond,128)
 assert.equal(adc.convert(adc.config(0,5,0),.5,3.3).code,32767)
 assert.equal(adc.convert(adc.config(0,5,0),.5,3.3).saturated,true)
 assert.equal(adc.convert(adc.config(),3.4,3.3).ok,false)
 assert.equal(adc.convert(adc.config(),-0.1,3.3).ok,false)
 assert.equal(adc.convert(adc.config(),1,1.9).ok,false)
 assert.equal(adc.convert(0,1,3.3).ok,false)
 assert.equal(adc.config(4),null)
})
test('real mapped breakout reads actual connected DC divider and responds to topology changes',()=>{
 const c=fixture(),r=evaluate(c)
 assert.equal(r.ok,true,r.error);assert.ok(Math.abs(r.inputV-1.65)<1e-9)
 assert.equal(r.address,0x48);assert.equal(r.code,26400)
 c.loads[3].simulation.resistanceOhm=3000
 const changed=evaluate(c)
 assert.equal(changed.ok,true,changed.error);assert.ok(Math.abs(changed.inputV-2.475)<1e-9)
 assert.equal(changed.saturated,true)
})
test('missing, conflicting and unsafe connections cannot produce a conversion',()=>{
 const c=fixture();c.wires.pop();assert.equal(evaluate(c).ok,false)
 const floating=fixture();floating.wires=floating.wires.filter((_,i)=>i!==4);assert.equal(evaluate(floating).ok,false)
 const unsafe=fixture();unsafe.loads[1].simulation.voltageV=6;assert.equal(evaluate(unsafe).ok,false)
 const short=fixture();short.wires.push([{i:0,pad:board().pads.find(p=>p.label==='SDA').id},{i:0,pad:board().pads.find(p=>p.label==='SCL').id}])
 assert.equal(evaluate(short).ok,false)
 const wrong=fixture();wrong.loads[0].definition={...board(),variant:'other'};assert.equal(evaluate(wrong).ok,false)
 assert.equal(evaluate(fixture(),adc.config(1)).ok,false,'Unwired channel is unknown')
})
