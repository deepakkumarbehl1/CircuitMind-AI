(function(root){
 const evidence=typeof module!=='undefined'?require('./module-electrical-evidence'):root.CircuitMindModuleEvidence
 // Resolve only documented straps on the exact reviewed variant. The caller
 // supplies physical-net equivalence; an unrecognized strap stays unknown.
 function addressFor(variant,defaultAddress,connected,same){
  const ads=variant==='adafruit_b5f9951570be0e9678775cd7193acf99_1'
  const bme=variant==='adafruit_136a07ae8aaf30250653a8807cd44496_1'
  const sht=variant==='adafruit_42d5b33c5bec07b4d095001feeca45a1_7'
  if(!connected('ADDR')&&!connected('SDO/ADR'))return defaultAddress
  if(bme)return same('SDO/ADR','GND')?0x76:null
  if(sht){
   const low=same('ADDR','GND'),high=same('ADDR','VIN')
   return low===high?null:high?0x45:0x44
  }
  if(ads){
   const choices=[['GND',0x48],['VDD',0x49],['SDA',0x4a],['SCL',0x4b]]
   const matches=choices.filter(([pin])=>same('ADDR',pin))
   return matches.length===1?matches[0][1]:null
  }
  return null
 }
 function scan(c,Parts,index,{assumeDefaults=false}={}){
  if(!Number.isInteger(index)||!c?.loads?.[index])return {ok:false,error:'Select a documented I²C device.'}
  if(!assumeDefaults)return {ok:false,error:'Confirm powered devices and default addresses for this ideal probe.'}
  function device(i){
   const p=Parts.model(c.loads[i]),e=evidence.evidenceFor(p)
   if(!e||!e.fields.interfaces.value.includes('I2C'))return null
   const pin=label=>p.pads.find(a=>String(a.label).toUpperCase()===label)?.id
   const sda=pin('SDA')||pin('SDI/SDA'),scl=pin('SCL')||pin('SCK/SCL')
   const addressPins=p.pads.filter(a=>/address selection|address select/i.test(e.fields.pinFunctions.value[a.id]||'')).map(a=>a.id)
   return sda&&scl?{i,name:p.name,sda,scl,address:e.i2cDefaultAddress??null,source:e.source,addressPins,
    chipSelect: e.fields.interfaces.value.includes('SPI')?pin('CS'):null,
    addressPin:pin('ADDR')||pin('SDO/ADR'),ground:pin('GND'),supply:pin('VDD')||pin('VIN'),
    family:p.variant.startsWith('adafruit_b5f995')?'ads1115':p.variant.startsWith('adafruit_136a07')?'bme280':p.variant==='adafruit_42d5b33c5bec07b4d095001feeca45a1_7'?'sht31':null}:null
  }
  const target=device(index)
  if(!target||!Number.isInteger(target.address))return {ok:false,error:'No documented I²C address for this device.'}
  const parent=new Map(),key=n=>n.i+':'+n.pad
  const find=k=>{if(!parent.has(k))parent.set(k,k);while(parent.get(k)!==k)k=parent.get(k);return k}
  for(const pair of Parts.electricalEdges(c)){
   if(!Array.isArray(pair)||pair.length!==2||pair.some(n=>!n||!Number.isInteger(n.i)||n.i< -1||n.i>=c.loads.length||!Parts.ref(c,n)?.pad||Parts.ref(c,n).pad.locked))
    return {ok:false,error:'Repair invalid or reserved wire terminals first.'}
   const a=find(key(pair[0])),b=find(key(pair[1]));if(a!==b)parent.set(a,b)
  }
  const endpoint=(i,pad)=>i+':'+pad
  const sda=find(endpoint(index,target.sda)),scl=find(endpoint(index,target.scl))
  const touched=new Set(Parts.electricalEdges(c).flatMap(p=>p.map(key)))
  if(target.chipSelect&&touched.has(endpoint(index,target.chipSelect)))
   return {ok:false,error:'SPI chip select is wired; I²C mode is unverified.'}
  if(sda===scl||![endpoint(index,target.sda),endpoint(index,target.scl)].every(k=>touched.has(k)))
   return {ok:false,error:'Connect separate SDA and SCL nets first.'}
  const devices=c.loads.flatMap((_,i)=>{const d=device(i);return d&&!(d.chipSelect&&touched.has(endpoint(i,d.chipSelect)))&&find(endpoint(i,d.sda))===sda&&find(endpoint(i,d.scl))===scl?[d]:[]})
  for(const d of devices){
   if(!d.family&&d.addressPins.some(pad=>touched.has(endpoint(d.i,pad)))){d.address=null;continue}
   if(!d.addressPin||!d.family)continue
   const strap=endpoint(d.i,d.addressPin)
   if(!touched.has(strap))continue
   const p=Parts.model(c.loads[d.i]),id=label=>p.pads.find(a=>String(a.label).toUpperCase()===label)?.id
   d.address=addressFor(p.variant,d.address,label=>!!id(label)&&touched.has(endpoint(d.i,id(label))),
    (a,b)=>!!id(a)&&!!id(b)&&find(endpoint(d.i,id(a)))===find(endpoint(d.i,id(b))))
   d.addressSource=d.family==='sht31'?'https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts':d.family==='ads1115'?'https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/assembly-and-wiring':'https://learn.adafruit.com/working-with-multiple-i2c-devices/two-devices-using-alternate-address'
  }
  const addresses={}
  for(const d of devices)if(Number.isInteger(d.address))(addresses[d.address]??=[]).push(d)
  return {ok:true,devices,conflicts:Object.entries(addresses).filter(([,d])=>d.length>1).map(([address,devices])=>({address:Number(address),devices})),
   limitation:'Ideal address comparison only. Open straps use documented defaults. Unknown straps require review. Verify power, pull-ups, voltage and controller configuration.'}
 }
 const api={scan,addressFor}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindI2CProbe=api
})(typeof window!=='undefined'?window:globalThis)
