const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const probe=require('./bme280-probe'),sim=require('./simulation'),bus=require('./i2c-probe'),evidence=require('./module-electrical-evidence'),Parts=require('./components')
let profile
function board(){
 if(profile)return profile
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(c)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 profile=c.window.CircuitMindPhysicalLibrary.search('Adafruit BME280').find(p=>evidence.evidenceFor(p))
 assert.ok(profile);return profile
}
function fixture(){
 const p=board(),id=label=>p.pads.find(a=>a.label===label).id
 const simple=(name,pads,simulation)=>({name,simulation,definition:{name,pads:pads.map(([id,kind])=>({id,label:id,kind}))}})
 const wire=(i,a,j,b)=>[{i,pad:a},{i:j,pad:b}]
 return {loads:[{name:p.name,definition:p},simple('Supply',[['+','power'],['-','ground']],{model:'voltage-source',voltageV:3.3}),
  simple('Host',[['SDA','gpio'],['SCL','gpio']],null)],
  wires:[wire(0,id('VIN'),1,'+'),wire(0,id('GND'),1,'-'),wire(0,id('SDI/SDA'),2,'SDA'),wire(0,id('SCK/SCL'),2,'SCL')]}
}
const evaluate=(c,raw)=>probe.evaluate(c,Parts,sim,bus,evidence,{index:0,raw})
test('register reads encode the documented ID, calibration and forced sample',()=>{
 const d=probe.createDevice()
 const read=(reg,n)=>{d.write([reg]);return d.read(n)}
 assert.deepEqual(read(0xd0,1),[0x60])
 assert.deepEqual(read(0x88,2),[probe.fixture.T1&255,probe.fixture.T1>>8])
 assert.deepEqual(read(0xf7,8),[0x80,0,0,0x80,0,0,0x80,0])
 d.write([0xf2,1]);d.write([0xf4,0x25])
 const b=read(0xf7,8),unpack=i=>(b[i]<<12)|(b[i+1]<<4)|(b[i+2]>>4)
 assert.equal(unpack(0),probe.sample.pressure);assert.equal(unpack(3),probe.sample.temperature)
 assert.equal((b[6]<<8)|b[7],probe.sample.humidity)
 assert.deepEqual(read(0xf4,1),[0x24],'forced mode returns to sleep')
 d.write([0xe0,0xb6]);assert.deepEqual(read(0xf7,3),[0x80,0,0])
 assert.throws(()=>d.read(257));assert.throws(()=>probe.createDevice({temperature:-1,pressure:1,humidity:1}))
})
test('compensation follows Bosch equations with explicit synthetic calibration',()=>{
 const r=probe.compensate(probe.sample,probe.fixture)
 assert.ok(Math.abs(r.temperatureC-25.08248)<.0001)
 assert.ok(Math.abs(r.pressurePa-100653.267)<.01)
 assert.ok(Math.abs(r.humidityRH-50.72678)<.0001)
 assert.equal(probe.compensate(probe.sample,{...probe.fixture,P1:0}).ok,false)
 assert.equal(probe.compensate({...probe.sample,humidity:65536},probe.fixture).ok,false)
})

test('humidity settings latch on ctrl_meas and address straps select the documented address',()=>{
 const d=probe.createDevice(probe.sample,0x76)
 const read=(reg,n)=>{d.write([reg]);return d.read(n)}
 d.write([0xf2,1])
 assert.deepEqual(read(0xfd,2),[0x80,0])
 d.write([0xf4,0x25])
 assert.deepEqual(read(0xfd,2),[probe.sample.humidity>>8,probe.sample.humidity&255])
 d.write([0xf2,0]);d.write([0xf4,0x25])
 assert.deepEqual(read(0xfd,2),[0x80,0])
 assert.equal(d.address,0x76);assert.throws(()=>probe.createDevice(probe.sample,0x75))
 const c=fixture(),g=board().pads.find(p=>p.label==='GND').id,sdo=board().pads.find(p=>p.label==='SDO/ADR')
 assert.ok(sdo);c.wires.push([{i:0,pad:sdo.id},{i:0,pad:g}])
 const r=evaluate(c);assert.equal(r.ok,true,r.error);assert.equal(r.address,0x76)
})
test('wired exact breakout responds to changes and rejects unsafe or incomplete circuits',()=>{
 const c=fixture(),r=evaluate(c)
 assert.equal(r.ok,true,r.error);assert.equal(r.address,0x77);assert.equal(r.chipId,0x60)
 assert.ok(Math.abs(r.supplyV-3.3)<1e-8)
 const changed=evaluate(c,{...probe.sample,temperature:510000})
 assert.equal(changed.ok,true,changed.error);assert.notEqual(changed.temperatureC,r.temperatureC)
 assert.equal(evaluate(c,{...probe.sample,pressure:-1}).ok,false)
 const missing=fixture();missing.wires.pop();assert.equal(evaluate(missing).ok,false)
 const over=fixture();over.loads[1].simulation.voltageV=6;assert.equal(evaluate(over).ok,false)
 const wrong=fixture();wrong.loads[0].definition={...board(),variant:'unverified'};assert.equal(evaluate(wrong).ok,false)
 const short=fixture();short.wires.push([{i:0,pad:board().pads.find(p=>p.label==='SDI/SDA').id},{i:0,pad:board().pads.find(p=>p.label==='SCK/SCL').id}])
 assert.equal(evaluate(short).ok,false)
})
