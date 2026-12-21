(function(root){
 const evidence=typeof module!=='undefined'?require('./module-electrical-evidence'):root.CircuitMindModuleEvidence
 function scan(c,Parts,index,{assumeDefaults=false}={}){
  if(!Number.isInteger(index)||!c?.loads?.[index])return {ok:false,error:'Select a documented I²C device.'}
  if(!assumeDefaults)return {ok:false,error:'Confirm powered devices and default addresses for this ideal probe.'}
  function device(i){
   const p=Parts.model(c.loads[i]),e=evidence.evidenceFor(p)
   if(!e||!e.fields.interfaces.value.includes('I2C'))return null
   const pin=label=>p.pads.find(a=>String(a.label).toUpperCase()===label)?.id
   const sda=pin('SDA')||pin('SDI/SDA'),scl=pin('SCL')||pin('SCK/SCL')
   return sda&&scl?{i,name:p.name,sda,scl,address:e.i2cDefaultAddress,source:e.source}:null
  }
  const target=device(index)
  if(!target)return {ok:false,error:'No documented I²C address for this device.'}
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
  if(sda===scl||![endpoint(index,target.sda),endpoint(index,target.scl)].every(k=>touched.has(k)))
   return {ok:false,error:'Connect separate SDA and SCL nets first.'}
  const devices=c.loads.flatMap((_,i)=>{const d=device(i);return d&&find(endpoint(i,d.sda))===sda&&find(endpoint(i,d.scl))===scl?[d]:[]})
  const addresses={}
  for(const d of devices)(addresses[d.address]??=[]).push(d)
  return {ok:true,devices,conflicts:Object.entries(addresses).filter(([,d])=>d.length>1).map(([address,devices])=>({address:Number(address),devices})),
   limitation:'Ideal default-address comparison only. Verify address straps, power, pull-ups, voltage and controller configuration.'}
 }
 const api={scan}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindI2CProbe=api
})(typeof window!=='undefined'?window:globalThis)
