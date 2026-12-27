// Project documented physical connections into the firmware generator's input.
// Source bindings are exact artwork and pin signatures, never family-name guesses.
(function(root){
 'use strict'
 const controllers={
  'adafruit_b2adbcfe96d0f97ca6979475a8838735_1':{
   name:'Adafruit ESP32-S3 Reverse TFT Feather',signature:'1847b4be1ee08864',
   asset:'/assets/parts/91c12b0ba7cdbe565e321a959aa1b3f7d8a221b29886a41ef32850dab509ed98.svg',
   platform:'ESP32-S3 Reverse TFT Feather',
   source:'https://learn.adafruit.com/esp32-s3-reverse-tft-feather/pinouts',
   pins:{SDA:3,SCL:4,D5:5,D6:6,D9:9,D10:10,D11:11,D12:12,D13:13},
   pinIds:{connector7:'SDA',connector51:'SDA',connector50:'SCL',connector8:'SCL',connector49:'D5',connector48:'D6',connector47:'D9',connector46:'D10',connector45:'D11',connector44:'D12',connector43:'D13'}
  }
 }
 const drivers={
  'adafruit_136a07ae8aaf30250653a8807cd44496_1':{name:'BME280',sda:'SDI/SDA',scl:'SCK/SCL',sdaId:'connector11',sclId:'connector9'},
  'adafruit_9a0c3a8a4866d90d26001e1f12590edb_1':{name:'SHT31-D',sda:'SDA',scl:'SCL',
   sdaId:'connector11',sclId:'connector12',resetId:'connector30',signature:'e0d9c51c35eff1be',
   asset:'/assets/parts/1b86c5f4f7e003aa70db3c3d49fc229c17361e71efee89b531d49cde09a57725.svg'},
  'adafruit_42d5b33c5bec07b4d095001feeca45a1_7':{name:'SHT31-D',sda:'SDA',scl:'SCL',sdaId:'connector7',sclId:'connector6',resetId:'connector9'}
 }
 function controllerFor(p){
  const record=controllers[p?.variant]
  return record&&p.name===record.name&&p.sourcePinSignature===record.signature&&p.asset===record.asset&&!p.sourceReview&&
   Object.entries(record.pinIds).every(([id,label])=>p.pads?.some(pin=>pin.id===id&&pin.label===label))?record:null
 }
 function project(c,Parts,evidence,bus){
  if(!c||!Array.isArray(c.loads)||!Parts||!evidence||!bus)return c
  // The generator also preflights its already projected, driver-only input.
  if(c.controller?.target&&c.loads.some(l=>l.controller)&&c.loads.every(l=>!l.definition&&!l.profile))return c
  if(!c.loads.some(l=>controllers[l?.definition?.variant]))return c
  const models=c.loads.map(l=>l?.definition?.pads?Parts.model(l):null),matches=models.map(controllerFor)
  if(!matches.some(Boolean))return c
  const edges=Parts.electricalEdges(c),parent=new Map(),key=n=>n.i+':'+n.pad
  let invalid=false
  function find(k){if(!parent.has(k))parent.set(k,k);while(parent.get(k)!==k)k=parent.get(k);return k}
  for(const pair of edges){if(!Array.isArray(pair)||pair.length!==2||pair.some(n=>!n||!Parts.ref(c,n)||Parts.ref(c,n).pad.locked)){invalid=true;continue}
   const a=find(key(pair[0])),b=find(key(pair[1]));if(a!==b)parent.set(a,b)
  }
  const controllerIndices=matches.flatMap((m,i)=>m?[i]:[])
  function pinFor(i,pad){
   const net=find(i+':'+pad),pins=[]
   for(const ci of controllerIndices)for(const p of models[ci].pads){
    const label=matches[ci].pinIds[p.id],gpio=label&&matches[ci].pins[label]
    if(Number.isInteger(gpio)&&find(ci+':'+p.id)===net&&!pins.some(x=>x.ci===ci&&x.gpio===gpio))pins.push({ci,gpio})
   }
   return pins.length===1?pins[0]:null
  }
  const loads=c.loads.map((l,i)=>{
   const p=models[i],controller=matches[i]
   if(controller)return {name:p.name,board:controller.platform,controller:true,componentKind:'controller',ports:[...new Set(Object.values(controller.pins))],target:'esp32:esp32:adafruit_feather_esp32s3_reversetft'}
   const driver=drivers[p?.variant],guide=evidence.evidenceFor(p)
   if(driver&&guide&&guide.i2cDefaultAddress!=null){
    const sda=pinFor(i,driver.sdaId),scl=pinFor(i,driver.sclId)
    const scan=bus.scan(c,Parts,i,{assumeDefaults:true}),device=scan.devices?.find(d=>d.i===i)
    const pinLabelsMatch=(!driver.signature||p.sourcePinSignature===driver.signature&&p.asset===driver.asset)&&p.pads.some(a=>a.id===driver.sdaId&&a.label===driver.sda)&&p.pads.some(a=>a.id===driver.sclId&&a.label===driver.scl)
    const resetWired=driver.resetId&&edges.some(pair=>pair.some(n=>n.i===i&&n.pad===driver.resetId))
    const valid=!invalid&&!resetWired&&pinLabelsMatch&&scan.ok&&device&&Number.isInteger(device.address)&&!scan.conflicts.some(x=>x.devices.some(d=>d.i===i))&&sda&&scl&&sda.ci===scl.ci&&sda.gpio!==scl.gpio
    const issue=invalid?'Repair invalid physical wire terminals.':resetWired?'SHT31-D reset is wired. Verify its state before generating firmware.':!pinLabelsMatch?'The sensor pin mapping differs from its documented variant.':!scan.ok?'Verify the sensor I²C mode and separate SDA/SCL connections.':scan.conflicts?.length?'Resolve the I²C address conflict.':!valid?'Connect SDA and SCL to distinct documented pins on the same controller.':null
    return {name:driver.name,bus:true,addr:valid?'0x'+device.address.toString(16):null,pin:valid?sda.gpio:NaN,clock:valid?scl.gpio:NaN,firmwareIssue:issue}
   }
   if(driver)return {name:driver.name,bus:true,addr:null,pin:NaN,clock:NaN}
   if(l.simulation?.model==='dc-supply')return {name:p?.name||l.name,firmwarePassive:true}
   // Unmapped hardware has no generated driver. Never guess GPIO assignments.
   return {name:p?.name||l.name,signals:[],custom:true,firmwareIssue:l.requireFirmwareDriver?'No verified firmware driver for '+(p?.name||l.name)+'.':null}
  })
  const first=matches[controllerIndices[0]]
  return {...c,board:first.platform,controller:{target:'esp32:esp32:adafruit_feather_esp32s3_reversetft'},ports:loads[controllerIndices[0]].ports,loads}
 }
 const api={controllers,drivers,controllerFor,project}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindPhysicalFirmware=api
})(globalThis)
