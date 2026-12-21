// Source-backed header functions. These records do not certify drawing coordinates.
(function(root){
 'use strict'
 const records={
  'c6@1':{
   name:'ESP32-C6-DevKitC-1 v1.2',revision:'v1.2 header guide',
   source:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html#header-block',
   headers:{J1:['3V3','RST',4,5,6,7,0,1,8,10,11,2,3,'5V','GND','NC'],
    J3:['GND',{label:'TX',gpio:16},{label:'RX',gpio:17},15,23,22,21,20,19,18,9,'GND',13,12,'GND','NC']},
   notes:{'J1.2':'Chip enable / reset','J1.3':'MTMS strapping pin','J1.4':'MTDI strapping pin',
    'J1.9':'Strapping pin and onboard RGB LED','J3.2':'U0TXD','J3.3':'U0RXD',
    'J3.4':'GPIO15 strapping pin','J3.11':'GPIO9 strapping pin','J3.13':'USB_D+','J3.14':'USB_D-'}
  },
  'c3@1':{
   name:'ESP32-C3-DevKitM-1',revision:'ESP32-C3-DevKitM-1 / N4X header guide',
   source:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html#header-block',
   headers:{J1:['GND','3V3','3V3',2,3,'GND','RST','GND',0,1,10,'GND','5V','5V','GND'],
    J3:['GND',{label:'TX',gpio:21},{label:'RX',gpio:20},'GND',9,8,'GND',7,6,5,4,'GND',18,19,'GND']},
   notes:{'J1.4':'GPIO2 is a strapping pin','J1.7':'CHIP_PU reset input',
    'J3.2':'U0TXD','J3.3':'U0RXD','J3.5':'GPIO9 is a strapping pin',
    'J3.6':'GPIO8 is a strapping pin and drives the onboard RGB LED','J3.13':'USB_D-','J3.14':'USB_D+'}
  },
  'p4@1':{
   name:'ESP32-P4-Function-EV-Board v1.5.2',revision:'v1.5.2',geometryStatus:'illustrative-unverified',
   source:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html#header-block',
   header:'J1',
   // Names in the manufacturer's J1 table, in physical pin-number order.
   names:['3V3','5V',7,'5V',8,'GND',23,37,'GND',38,21,22,20,'GND',6,5, '3V3',4,3,'GND',2,'NC(1)','NC(0)',36,'GND',32,'NC','NC',33,'GND',26,54,48,'GND',53,46,47,27,'GND','NC(45)'],
   notes:{8:'U0TXD',10:'U0RXD',22:'GPIO1 requires a board modification',23:'GPIO0 requires a board modification',40:'GPIO45 requires a board modification'}
  }
 }
 // The v1.1 guide covers these listed SKUs. Other SKU names require
 // independent evidence before receiving the same function annotation.
 for(const sku of ['N8','N8R2','N16R8']){
  records['s3-'+sku+'@1']={
   name:'ESP32-S3-DevKitC-1-'+sku+' v1.1',revision:'v1.1 / '+sku+' header guide',
   source:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#header-block',
   headers:{J1:['3V3','3V3','RST',4,5,6,7,15,16,17,18,8,3,46,9,10,11,12,13,14,'5V','GND'],
    J3:['GND',{label:'TX',gpio:43},{label:'RX',gpio:44},1,2,42,41,40,39,38,37,36,35,0,45,48,47,21,20,19,'GND','GND']},
   notes:{'J1.3':'EN reset input','J3.2':'U0TXD','J3.3':'U0RXD','J3.10':'Onboard RGB LED',
    'J3.19':'USB_D+','J3.20':'USB_D-',...(sku==='N16R8'?{
     'J3.11':'Reserved for octal memory','J3.12':'Reserved for octal memory','J3.13':'Reserved for octal memory'}:{})}
  }
 }
 // The board guides identify the 3V3 header as a supply option. The range
 // below belongs to the fitted radio module, not the 5V/USB input or regulator.
 const moduleSupplies={
  'c3@1':'https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf#page=21',
  'c6@1':'https://documentation.espressif.com/esp32-c6-wroom-1_datasheet_en.pdf#page=3',
  ...Object.fromEntries(['N8','N8R2','N16R8'].map(sku=>['s3-'+sku+'@1',
   'https://documentation.espressif.com/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf#page=2']))
 }
 function apply(part){
  const record=records[part?.id]
  if(!record||record.name!==part.name)return part
  const headers=record.headers||{[record.header]:record.names}
  const expected=new Map(Object.entries(headers).flatMap(([header,names])=>names.map((name,i)=>[header+'.'+(i+1),{name,number:i+1}])))
  const count=expected.size
  let matches=0
  const pads=part.pads.map(pin=>{
   const spec=expected.get(pin.id)
   if(!spec)return {...pin,locked:true,headerDocumentation:{status:'conflict',source:record.source}}
   expected.delete(pin.id)
   const {name,number}=spec,gpio=typeof name==='number'?name:typeof name==='object'?name.gpio:null
   const label=typeof name==='object'?name.label:String(name)
   const kind=gpio!==null?'gpio':name==='GND'?'ground':name==='RST'?'reset':name.startsWith('NC')?'nc':'power'
   const match=String(pin.label)===String(label)&&pin.kind===kind&&(pin.gpio??null)===gpio&&(kind!=='nc'||pin.locked)
   if(match)matches++
   return {...pin,...(!match?{locked:true}:{}),headerDocumentation:{
    status:match?'function-matched':'conflict',source:record.source,revision:record.revision,
    pin:pin.id,documentedName:typeof name==='number'?'GPIO'+name:label,note:record.notes?.[pin.id]||record.notes?.[number]||null
   }}
  })
  const moduleSource=moduleSupplies[part.id]
  const powerPins=pads.filter(p=>p.label==='3V3'&&p.headerDocumentation.status==='function-matched').map(p=>p.id)
  const groundPins=pads.filter(p=>p.label==='GND'&&p.headerDocumentation.status==='function-matched').map(p=>p.id)
  const boardEvidence=moduleSource&&matches===count&&!expected.size&&powerPins.length&&groundPins.length?{
   identity:part.name,variant:part.id,source:record.source,sources:[record.source,moduleSource],status:'partial',conflicts:[],
   fields:{moduleSupply:{value:'3.0–3.6 V at the 3V3 header',source:moduleSource,ratingType:'recommended-operating',
    condition:'Module supply range. Board regulator, current capacity and external loads require separate verification.'},
    boardPowerOptions:{value:'USB, 5V/GND or 3V3/GND; use one supply option at a time',source:record.source,ratingType:'board-guidance'}},
   supplyRails:[{pinIds:powerPins,groundIds:groundPins,minimum:3,maximum:3.6,source:moduleSource}],
   unknownFields:['5V input tolerance','board current capacity','thermal limits','complete electrical pin limits']
  }:null
  return {...part,pads,...(boardEvidence?{libraryElectricalEvidence:boardEvidence}:{}),...(record.geometryStatus?{geometryStatus:record.geometryStatus}:{}),headerDocumentation:{
   source:record.source,revision:record.revision,matched:matches,expected:count,missing:[...expected.keys()]
  }}
 }
 const api={records,apply}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindHeaderDocumentation=api
})(typeof window!=='undefined'?window:globalThis)
