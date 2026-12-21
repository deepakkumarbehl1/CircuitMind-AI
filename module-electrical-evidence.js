// Manufacturer guide evidence for exact imported Fritzing variants.
// A matching family name alone never authorizes applying these values.
(function(){
 'use strict'
 const guides={
  'adafruit_136a07ae8aaf30250653a8807cd44496_1':{
   name:'Adafruit BME280',source:'https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts',
   pins:{VIN:'Board supply input','3.3V':'Regulated 3.3 V output',GND:'Power and logic ground','SCK/SCL':'SPI clock or I2C clock','SDO/ADR':'SPI data output or I2C address selection','SDI/SDA':'SPI data input or I2C data',CS:'SPI chip select, active low'},
   voltage:[3,5],interfaces:['I2C','SPI'],address:0x77,
   notes:['I2C address changes to 0x76 when the address select is grounded.','Use the board supply at the controller logic voltage.']
  },
  'adafruit_f744bdce577b81d3e9eea180f60030cf_7':{
   name:'Adafruit VL53L0X Time of Flight Distance Sensor',source:'https://learn.adafruit.com/adafruit-vl53l0x-micro-lidar-distance-sensor-breakout/pinouts',
   pins:{VIN:'Board supply input','2.8V':'Regulated 2.8 V output',GND:'Power and logic ground',GPIO:'Data-ready output, 2.8 V logic',XSHUT:'Shutdown input, active low',SCL:'I2C clock',SDA:'I2C data'},
   voltage:[3,5],interfaces:['I2C'],address:0x29,
   notes:['The data-ready output is not level shifted.','Multiple devices need separate shutdown control during address configuration.']
  },
  'adafruit_b5f9951570be0e9678775cd7193acf99_1':{
   name:'Adafruit ADS1115 16Bit I2C ADC',source:'https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts',
   pins:{AIN0:'Analog channel 0',AIN1:'Analog channel 1',AIN2:'Analog channel 2',AIN3:'Analog channel 3',ALERT:'Comparator or conversion-ready output',ADDR:'I2C address selection',SDA:'I2C data',SCL:'I2C clock',GND:'Power and logic ground',VDD:'Board supply input'},
   voltage:[2,5],interfaces:['I2C'],address:0x48,
   notes:['I2C pull-ups connect to the board supply.','Select the supply to match controller logic.']
  }
 }
 // Source artwork and pin signatures for the reviewed registry projections.
 // Duplicate registry rows may share artwork while differing in pin mapping.
 const bindings={
  'adafruit_136a07ae8aaf30250653a8807cd44496_1':['ba1aad378a9b1d02e50aff3cbbf8f84f92285d8f4db3919e3c829f3777420533',['55973f63897a0c21','8f9a4a7b8c990de9']],
  'adafruit_f744bdce577b81d3e9eea180f60030cf_7':['637fd60a98d158d65ae7c8cf974fbe1321771f564ac55e2d5b1386df50dbefee',['5a8d8a897eebc08d','53fa540294d5e58e']],
  'adafruit_b5f9951570be0e9678775cd7193acf99_1':['d796365a05f9021f031576eae39d9601805a40baa6781b46cada178ee500a604',['29f9526c1401a2f4','5a0871103fe504b2']]
 }
 function evidenceFor(profile){
  const guide=guides[profile?.variant]
  if(!guide||profile.name!==guide.name||profile.sourceReview||profile.assetStatus!=='source-backed-physical-artwork')return null
  const binding=bindings[profile.variant]
  if(!binding||profile.asset!=='/assets/parts/'+binding[0]+'.svg'||!binding[1].includes(profile.sourcePinSignature))return null
  const pads=profile.pads||[],labels=new Set(pads.map(p=>String(p.label).toUpperCase()))
  const aliases={'3.3V':'3.3V'}
  const expected=Object.keys(guide.pins)
  if(expected.some(label=>!labels.has(label))||[...labels].some(label=>!Object.hasOwn(guide.pins,label)&&!Object.hasOwn(aliases,label)))return null
  const source=guide.source
  const fields={
   operatingVoltage:{value:guide.voltage.join('–')+' V',source,ratingType:'recommended-operating',normalized:{minimum:guide.voltage[0],typical:null,maximum:guide.voltage[1],unit:'V'}},
   interfaces:{value:guide.interfaces,source},
   pinFunctions:{value:Object.fromEntries(pads.map(p=>[p.id,guide.pins[String(p.label).toUpperCase()]])),source}
  }
  return {identity:profile.name,variant:profile.variant,source,sources:[source],status:'partial',fields,
   conditions:guide.notes,conflicts:[],evidence:[],unknownFields:['absoluteMaximum','current','thermal limits','physical revision'],
   document:{name:'Adafruit manufacturer pinout guide',variant:profile.variant},i2cDefaultAddress:guide.address}
 }
 const api={evidenceFor}
 if(typeof module!=='undefined')module.exports=api
 else window.CircuitMindModuleEvidence=api
})()
