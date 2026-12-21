const test=require('node:test'),assert=require('node:assert/strict')
const probe=require('./i2c-probe'),Parts=require('./components')
function fixture(){
 const sensor=()=>({name:'Adafruit ADS1115 16Bit I2C ADC',variant:'adafruit_b5f9951570be0e9678775cd7193acf99_1',assetStatus:'source-backed-physical-artwork',
  asset:'/assets/parts/d796365a05f9021f031576eae39d9601805a40baa6781b46cada178ee500a604.svg',sourcePinSignature:'5a0871103fe504b2',pads:['AIN0','AIN1','AIN2','AIN3','ALERT','ADDR','SDA','SCL','GND','VDD'].map(label=>({id:label,label,x:0,y:0}))})
 const loads=[0,1].map(()=>({definition:sensor()}))
 return {loads,wires:['SDA','SCL'].map(pad=>[{i:0,pad},{i:1,pad}])}
}
test('ideal address probe reports conflicts only on a shared documented bus',()=>{
 const r=probe.scan(fixture(),Parts,0,{assumeDefaults:true})
 assert.equal(r.ok,true);assert.equal(r.devices.length,2);assert.equal(r.conflicts[0].address,0x48)
 const c=fixture();c.wires.pop()
 assert.equal(probe.scan(c,Parts,0,{assumeDefaults:true}).ok,false)
 assert.equal(probe.scan(fixture(),Parts,0).ok,false)
})
test('probe rejects dangling wires and unknown variants',()=>{
 const c=fixture();c.wires[0][1].pad='missing'
 assert.match(probe.scan(c,Parts,0,{assumeDefaults:true}).error,/invalid/)
 const d=fixture();d.loads[0].definition.variant='other'
 assert.match(probe.scan(d,Parts,0,{assumeDefaults:true}).error,/No documented/)
})
test('documented ADS1115 straps change addresses and ambiguous straps stay unknown',()=>{
 const c=fixture()
 c.wires.push([{i:1,pad:'ADDR'},{i:1,pad:'SDA'}])
 let r=probe.scan(c,Parts,0,{assumeDefaults:true})
 assert.equal(r.devices[1].address,0x4a);assert.equal(r.conflicts.length,0)
 const unknown=fixture()
 unknown.wires.push([{i:1,pad:'ADDR'},{i:1,pad:'AIN0'}])
 r=probe.scan(unknown,Parts,0,{assumeDefaults:true})
 assert.equal(r.devices[1].address,null)
})
