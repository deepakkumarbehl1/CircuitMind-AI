// Source-backed header functions. These records do not certify drawing coordinates.
(function(root){
 'use strict'
 const records={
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
  const expected=new Map(record.names.map((name,i)=>[record.header+'.'+(i+1),{name,number:i+1}]))
  let matches=0
  const pads=part.pads.map(pin=>{
   const spec=expected.get(pin.id)
   if(!spec)return {...pin,locked:true,headerDocumentation:{status:'conflict',source:record.source}}
   expected.delete(pin.id)
   const {name,number}=spec,gpio=typeof name==='number'?name:null
   const kind=gpio!==null?'gpio':name==='GND'?'ground':name.startsWith('NC')?'nc':'power'
   const match=String(pin.label)===String(name)&&pin.kind===kind&&(pin.gpio??null)===gpio&&(kind!=='nc'||pin.locked)
   if(match)matches++
   return {...pin,...(!match?{locked:true}:{}),headerDocumentation:{
    status:match?'function-matched':'conflict',source:record.source,revision:record.revision,
    pin:pin.id,documentedName:String(name),note:record.notes?.[number]||null
   }}
  })
  return {...part,pads,...(record.geometryStatus?{geometryStatus:record.geometryStatus}:{}),headerDocumentation:{
   source:record.source,revision:record.revision,matched:matches,expected:record.names.length,missing:[...expected.keys()]
  }}
 }
 const api={records,apply}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindHeaderDocumentation=api
})(typeof window!=='undefined'?window:globalThis)
