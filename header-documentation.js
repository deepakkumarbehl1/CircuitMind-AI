// Source-backed header functions. These records do not certify drawing coordinates.
(function(root){
 'use strict'
 const records={
  'c3@1':{
   name:'ESP32-C3-DevKitM-1',revision:'ESP32-C3-DevKitM-1 / N4X header guide',geometryStatus:'illustrative-unverified',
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
  return {...part,pads,...(record.geometryStatus?{geometryStatus:record.geometryStatus}:{}),headerDocumentation:{
   source:record.source,revision:record.revision,matched:matches,expected:count,missing:[...expected.keys()]
  }}
 }
 const api={records,apply}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindHeaderDocumentation=api
})(typeof window!=='undefined'?window:globalThis)
