// Manufacturer pinout and limits for exact package projections. Never infer
// device ratings from a package name or a similar symbol.
(function(root){
 const source='https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf'
 // Exact manufacturer order codes and generated package projections. These
 // bindings never authorize other manufacturers' similarly named parts.
 const otherDevices={
  'physical:1b4755cdaa52afb7e323':{name:'NE555DR',variant:'digikey-kicad:Texas Instruments:NE555DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de',signature:'c4997c9848269daa',family:'timer',package:'SOIC-8'},
  'physical:27d764b6a757a2c36ca2':{name:'NE555P',variant:'digikey-kicad:Texas Instruments:NE555P:digikey-footprints:DIP-8_W7.62mm',
   asset:'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1',signature:'5dcc7f9adf2d0aae',family:'timer',package:'PDIP-8'},
  'physical:682b9066ec68d40682ee':{name:'BSS138LT1G',variant:'digikey-kicad:ON Semiconductor:BSS138LT1G:digikey-footprints:SOT-23-3',
   asset:'a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b',signature:'ddec1e45f69c45ef',family:'mosfet',package:'SOT-23'},
  'physical:bd0aa1b8cce05bb495cc':{name:'LM358P',variant:'digikey-kicad:Texas Instruments:LM358P:digikey-footprints:DIP-8_W7.62mm',
   asset:'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1',signature:'3f9741ac8970e186',family:'opamp',package:'PDIP-8'}
 }
 function otherEvidence(p){
  const b=otherDevices[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+b.asset+'.svg'||
   !signature||signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==b.signature)return null
  const timer=b.family==='timer',opamp=b.family==='opamp'
  const names=timer?['GND','TRIG','OUT','RESET','CONT','THRES','DISCH','VCC']:
   opamp?['Pin 1','Pin 2','Pin 3','GND','Pin 5','Pin 6','Pin 7','VCC']:['G','S','D']
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]))
  if(byNumber.size!==names.length||names.some((name,i)=>byNumber.get(String(i+1))?.label!==name))return null
  const doc=timer?'https://www.ti.com/lit/ds/symlink/ne555.pdf':opamp?'https://www.ti.com/lit/ds/symlink/lm358.pdf':'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf'
  const pinSource=doc+(timer||opamp?'#page=3':'#page=6'),limits=doc+(timer?'#page=4':opamp?'#page=5':'#page=1')
  const functions=timer?['Ground','Trigger input','Timer output','Active-low reset input','Control voltage input/output',
   'Threshold input','Open-collector discharge output','Positive supply']:
   opamp?['Amplifier 1 output','Amplifier 1 inverting input','Amplifier 1 non-inverting input','Negative supply',
    'Amplifier 2 non-inverting input','Amplifier 2 inverting input','Amplifier 2 output','Positive supply']:['Gate','Source','Drain']
  const pinFunctions=Object.fromEntries(names.map((_,i)=>[byNumber.get(String(i+1)).id,functions[i]]))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const fields={packagePinout:field(names.length+' of '+names.length+' '+b.package+' pin numbers and names match the manufacturer pinout',pinSource,'manufacturer-pinout'),
   pinFunctions:field(pinFunctions,pinSource,'manufacturer-pinout')}
  const result={identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits],status:'partial',fields,conflicts:[],
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:names.length,totalPins:names.length,signature:b.signature},
   unknownFields:['land-pattern manufacturing validation','actual operating conditions','complete thermal model'],
   conditions:['Generated package projection. Verify the land pattern and circuit conditions separately.']}
  if(timer){
   fields.operatingVoltage=field('4.5–16 V',limits,'recommended-operating','NE555 supply only.',{minimum:4.5,maximum:16,unit:'V'})
   fields.supplyAbsolute=field('18 V maximum',limits,'absolute-maximum','Stress limit only.')
   fields.outputCurrent=field('±200 mA maximum',limits,'recommended-operating','Output capability depends on dissipation and output voltage.')
   fields.ambientRange=field('0–70 °C',limits,'recommended-operating')
   fields.thermalResistance=field((b.package==='SOIC-8'?125.4:98.5)+' °C/W θJA',doc+'#page=5','thermal-metric','TI test board metric; actual layout changes thermal performance.')
   result.supplyRails=[{pinIds:['8'],groundIds:['1'],minimum:4.5,maximum:16,source:limits}]
   result.requiredConnections={pinIds:['8','1'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'8',negativeId:'1',maximum:18,source:limits}]
  }else if(opamp){
   const labels=['OUT1','IN1−','IN1+','V−','IN2+','IN2−','OUT2','V+']
   result.documentedLabels=Object.fromEntries(labels.map((label,i)=>[String(i+1),label]))
   result.documentedKinds=Object.fromEntries(['output','input','input','power','input','input','output','power'].map((kind,i)=>[String(i+1),kind]))
   result.packagePinout.signature=signature(p.pads.map(q=>[q.id,result.documentedLabels[q.id],q.x,q.y]))
   fields.operatingVoltage=field('3–30 V',limits,'recommended-operating','Voltage between V+ and V− for LM358, not LM358B.',{minimum:3,maximum:30,unit:'V'})
   fields.supplyAbsolute=field('32 V maximum',doc+'#page=4','absolute-maximum','Supply difference stress limit only.')
   fields.commonMode=field('V− to V+ − 2 V',limits,'recommended-operating','Input common-mode range.')
   fields.ambientRange=field('0–70 °C',limits,'recommended-operating')
   fields.supportingCircuitry=field('0.1 µF supply bypass',doc+'#page=24','application-guidance','Place near the supply pins.')
   result.supplyRails=[{pinIds:['8'],groundIds:['4'],minimum:3,maximum:30,source:limits}]
   result.requiredConnections={pinIds:['8','4'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'8',negativeId:'4',maximum:32,source:doc+'#page=4'}]
  }else{
   const rating=(value,maximum,unit,condition)=>field(value,limits,'absolute-maximum',condition,{minimum:null,maximum,unit})
   fields.drainVoltageMax=rating('50 V',50,'V','Drain to source.')
   fields.drainCurrentMaxA=rating('0.2 A',0.2,'A','Continuous at 25 °C ambient; derate for temperature and layout.')
   fields.powerWatts=rating('0.225 W',0.225,'W','At 25 °C ambient under datasheet conditions.')
   fields.junctionMaximumC=rating('150 °C',150,'°C','Maximum junction temperature.')
   fields.thermalResistanceCPerW=field('556 °C/W',limits,'thermal-metric','Datasheet junction-to-ambient metric.',{minimum:null,maximum:556,unit:'°C/W'})
   fields.onResistanceOhms=field('3.5 Ω maximum',doc+'#page=2','maximum-characteristic','VGS=5 V, ID=200 mA, TA=25 °C.',{minimum:null,maximum:3.5,unit:'Ω'})
   result.terminalVoltageLimits=[{positiveId:'3',negativeId:'2',maximum:50,source:limits},{positiveId:'1',negativeId:'2',minimum:-20,maximum:20,source:limits}]
   fields.gateVoltage=field('±20 V',limits,'absolute-maximum','Continuous gate-to-source stress limit.')
  }
  return result
 }
 const bindings={
  'physical:8506ddf8c265148b3267':{variant:'sparkfun-kicad:ATmega328P-AU:SparkFun-Semiconductor-Standard:TQFP-32_7x7mm_P0.8mm',
   asset:'/assets/parts/a3446bff39e98d89aeddadf7cfcf1c2983d605e42a391693e2fbd9f953266934.svg',signature:'10e5ae52acd94cda'},
  'physical:00dfd09769e40a47ad8e':{variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AU:digikey-footprints:TQFP-32_7x7mm',
   asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f'},
  'physical:9f41d7fb6bcd6710b7c3':{name:'ATMEGA328P-AUR',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AUR:digikey-footprints:TQFP-32_7x7mm',
   asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f'},
  'physical:d4830455fe537033ec91':{name:'ATMEGA328P-PU',package:'DIP',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-PU:digikey-footprints:DIP-28_W7.62mm',
   asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'e65af7cc3eb41066'}
 }
 // TQFP top-view pin numbers, from Microchip DS40002061B, pinout figure.
 const tqfp=['PD3','PD4','GND','VCC','GND','VCC','PB6','PB7','PD5','PD6','PD7','PB0','PB1','PB2','PB3','PB4',
  'PB5','AVCC','ADC6','AREF','GND','ADC7','PC0','PC1','PC2','PC3','PC4','PC5','PC6','PD0','PD1','PD2']
 const dip=['PC6','PD0','PD1','PD2','PD3','PD4','VCC','GND','PB6','PB7','PD5','PD6','PD7','PB0','PB1','PB2',
  'PB3','PB4','PB5','AVCC','AREF','GND','PC0','PC1','PC2','PC3','PC4','PC5']
 const alternate={1:'INT1 / OC2B',2:'XCK / T0',7:'XTAL1 / TOSC1',8:'XTAL2 / TOSC2',9:'OC0B / T1',
  10:'OC0A / AIN0',11:'AIN1',12:'ICP1 / CLKO',13:'OC1A',14:'SS / OC1B',15:'MOSI / OC2A',16:'MISO',17:'SCK',
  23:'ADC1',24:'ADC0',25:'ADC2',26:'ADC3',27:'ADC4 / SDA',28:'ADC5 / SCL',29:'RESET',30:'RXD',31:'TXD',32:'INT0'}
 function evidenceFor(p){
  if(otherDevices[p?.id])return otherEvidence(p)
  const binding=bindings[p?.id]
  const names=binding?.package==='DIP'?dip:tqfp
  if(!binding||String(p.name).toUpperCase()!==(binding.name||'ATMEGA328P-AU')||p.variant!==binding.variant||
   p.assetStatus!=='generated-package'||p.asset!==binding.asset||p.pads?.length!==names.length)return null
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!signature||signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==binding.signature)return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]))
  if(byNumber.size!==names.length||names.some((name,i)=>!String(byNumber.get(String(i+1))?.label||'').split(/[^A-Z0-9]+/i).includes(name)))return null
  const ids=numbers=>numbers.map(n=>byNumber.get(String(n)).id)
  const pinFunctions=Object.fromEntries(names.map((name,i)=>{
   const functionName=alternate[tqfp.indexOf(name)+1]
   return [byNumber.get(String(i+1)).id,name+(functionName?' · '+functionName:'')]
  }))
  const numbers=label=>names.flatMap((name,i)=>name===label?[i+1]:[])
  const vcc=numbers('VCC'),grounds=numbers('GND'),avcc=numbers('AVCC')[0]
  const adc=names.flatMap((name,i)=>/^(PC[0-5]|ADC[67])$/.test(name)?[i+1]:[])
  const pinSource=source+'#page=12',powerSource=source+'#page=2',adcSource=source+'#page=246'
  return {identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,powerSource,source+'#page=308',adcSource],status:'partial',conflicts:[],
   fields:{packagePinout:{value:names.length+' of '+names.length+' '+(binding.package||'TQFP')+' pin numbers and names match the manufacturer pinout',source:pinSource},
    pinFunctions:{value:pinFunctions,source:pinSource},
    supplyGuidance:{value:'1.8–5.5 V, subject to clock frequency',source:powerSource,ratingType:'recommended-operating'},
    speedGrades:{value:'Up to 4 MHz at 1.8 V; 10 MHz at 2.7 V; 20 MHz at 4.5 V',source:powerSource,condition:'Each voltage is the lower bound of its speed grade.'},
    supplyAbsolute:{value:'6.0 V maximum',source:source+'#page=308',ratingType:'absolute-maximum',condition:'Stress limit only; recommended operation ends at 5.5 V.'},
    ambientRange:{value:'−40 to 85 °C',source:source+'#page=635',ratingType:'recommended-operating'},
    interfaces:{value:['USART','SPI','I²C-compatible TWI','ADC','PWM'],source:powerSource},
    supportingCircuitry:{value:'Connect AVCC to VCC through a suitable filter when using the ADC; decouple AREF when appropriate.',source:adcSource,
     condition:'External AREF voltage and internal reference selection must not be shorted together.'},
    ioCurrentAbsolute:{value:'40 mA per I/O; 200 mA at VCC/GND pins',source:source+'#page=308',ratingType:'absolute-maximum',condition:'Stress limits only. Port-group and output voltage conditions also apply.'},
    adcReference:{value:'ADC conversion range depends on the selected reference',source:adcSource}},
   supplyRails:[{pinIds:ids(vcc),groundIds:ids(grounds),minimum:1.8,maximum:5.5,source:powerSource},
    {pinIds:ids([avcc]),groundIds:ids(grounds),minimum:1.8,maximum:5.5,source:adcSource}],
   requiredConnections:{pinIds:ids([...vcc,...grounds,avcc]),source:adcSource},
   railRelations:[{leftIds:ids(vcc),rightIds:ids([avcc]),maximumDifferenceV:0.3,source:adcSource}],
   adcInputs:{pinIds:ids(adc),supplyId:ids([avcc])[0],absoluteSupplyId:ids(vcc)[0],groundId:ids(grounds)[0],
    operatingMinOffset:0,operatingMaxOffset:0,absoluteMinOffset:-0.5,absoluteMaxOffset:0.5,source:adcSource},
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:names.length,totalPins:names.length,signature:binding.signature},
   unknownFields:['land-pattern manufacturing validation','complete thermal model','actual clock configuration','total application current'],
   conditions:['Generated KiCad package projection. Verify land pattern and board wiring separately.']}
 }
 const api={evidenceFor}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindDeviceEvidence=api
})(typeof window!=='undefined'?window:globalThis)
