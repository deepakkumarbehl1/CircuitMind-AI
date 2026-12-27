// Curated physical projects. Exact source identities and pin signatures are
// checked before building; unknown or changed variants fail closed.
(function(root,factory){
 const api=factory()
 if(typeof module!=='undefined'&&module.exports)module.exports=api
 else root.CircuitMindPrebuilt=api
})(globalThis,()=>{
 const profiles={
  feather:{id:'physical:adafruit_b2adbcfe96d',variant:'adafruit_b2adbcfe96d0f97ca6979475a8838735_1',signature:'1847b4be1ee08864',art:'91c12b0ba7cdbe565e321a959aa1b3f7d8a221b29886a41ef32850dab509ed98',pins:{v:['connector37','3.3V'],g:['connector5','GND'],sda:['connector7','SDA'],scl:['connector8','SCL']}},
  bme:{id:'physical:adafruit_136a07ae8aa',variant:'adafruit_136a07ae8aaf30250653a8807cd44496_1',signature:'8f9a4a7b8c990de9',art:'ba1aad378a9b1d02e50aff3cbbf8f84f92285d8f4db3919e3c829f3777420533',pins:{v:['connector6','VIN'],g:['connector8','GND'],sda:['connector11','SDI/SDA'],scl:['connector9','SCK/SCL']},source:'https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts',address:'0x77'},
  sht:{id:'physical:adafruit_42d5b33c5be',variant:'adafruit_42d5b33c5bec07b4d095001feeca45a1_7',signature:'fc5ae7481c6df8d6',art:'a5302c2e69d3dd7d2260eb52f4d3c5768cb27820b337ac37bb8ee620b0286d11',pins:{v:['connector4','VIN'],g:['connector5','GND'],sda:['connector7','SDA'],scl:['connector6','SCL']},source:'https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts',address:'0x44'},
  vl:{id:'physical:adafruit_f744bdce577',variant:'adafruit_f744bdce577b81d3e9eea180f60030cf_7',signature:'53fa540294d5e58e',art:'637fd60a98d158d65ae7c8cf974fbe1321771f564ac55e2d5b1386df50dbefee',pins:{v:['connector10','VIN'],g:['connector12','GND'],sda:['connector16','SDA'],scl:['connector15','SCL']},source:'https://learn.adafruit.com/adafruit-vl53l0x-micro-lidar-distance-sensor-breakout/pinouts',address:'0x29'},
  ads:{id:'physical:adafruit_b5f9951570b',variant:'adafruit_b5f9951570be0e9678775cd7193acf99_1',signature:'5a0871103fe504b2',art:'d796365a05f9021f031576eae39d9601805a40baa6781b46cada178ee500a604',pins:{v:['connector19','VDD'],g:['connector18','GND'],sda:['connector16','SDA'],scl:['connector17','SCL'],in:['connector13','AIN0']},source:'https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/assembly-and-wiring',address:'0x48'},
  dac:{id:'physical:adafruit_e6170f79b53',variant:'adafruit_e6170f79b5327d9a7ed4b993bd01d983_1',signature:'147e6c679418bf45',art:'1fd6fe5ad02c1ead18170963f52ed24f47af876b135701930f27ea02ec559ac0',pins:{v:['connector9','VDD'],g:['connector10','GND'],sda:['connector12','SDA'],scl:['connector11','SCL'],out:['connector14','VOUT']},source:'https://learn.adafruit.com/mcp4725-12-bit-dac-tutorial/overview',address:'0x62'},
  resistor:{id:'physical:5BandResistorModuleI',variant:'5BandResistorModuleID',signature:'0bdba731afbd9007',art:'c0de22a796e311a3e793f736f0ab6b259332fb1c97b992238533f261c764bcc5',pins:{a:['connector0','Pin 0'],b:['connector1','Pin 1']}}
 }
 const teaching=(name,type,pads)=>({name,type,art:'teaching',asset:'/assets/components/teaching-'+type+'.svg',assetStatus:'teaching-model',w:150,h:90,pads})
 const projects=[
  {id:'climate',title:'Climate logger',level:'Beginner',category:'Environmental sensing',description:'Read temperature, humidity and pressure over I²C.',devices:['bme'],goals:['Identify power, ground, SDA and SCL','Read environmental measurements over I²C'],firmware:true},
  {id:'humidity',title:'Humidity monitor',level:'Beginner',category:'Environmental sensing',description:'Connect a humidity sensor and inspect its readings.',devices:['sht'],goals:['Connect one I²C sensor','Check its default address'],firmware:true},
  {id:'divider',title:'DC voltage divider',level:'Beginner',category:'Analog fundamentals',description:'Explore a two-resistor divider with an ideal virtual supply.',devices:['resistor','resistor'],goals:['Measure the midpoint voltage','Compare the result with the divider equation'],simulation:true},
  {id:'dual-climate',title:'Dual climate station',level:'Intermediate',category:'Shared I²C bus',description:'Combine pressure and humidity measurements on one bus.',devices:['bme','sht'],goals:['Share SDA and SCL safely','Check that device addresses differ'],firmware:true},
  {id:'distance',title:'Distance monitor',level:'Intermediate',category:'Shared I²C bus',description:'Connect a time-of-flight sensor and inspect its power and bus nets.',devices:['vl'],goals:['Trace the sensor supply and bus','Review the sensor address and interface'],firmware:false},
  {id:'range-hub',title:'Environmental ranging hub',level:'Advanced',category:'Multi-sensor architecture',description:'Combine climate and distance sensing on a shared bus.',devices:['bme','sht','vl'],goals:['Review multiple I²C addresses','Trace shared power and signal nets'],firmware:false},
  {id:'analog-loop',title:'Analog loopback bench',level:'Advanced',category:'Mixed-signal design',description:'Route a DAC output into an ADC input for a loopback experiment.',devices:['dac','ads'],goals:['Trace analog output to analog input','Check input range and reference voltage'],firmware:false},
  {id:'breadboard-basics',title:'Breadboard basics',level:'Beginner',category:'First circuit',description:'Learn how rows, rails and jumpers make a solderless circuit.',devices:['teachingBreadboard','teachingLed','resistor'],artKeys:['teachingBreadboard','teachingLed','resistor'],goals:['Recognise connected rows and power rails','Build one complete return path'],firmware:false,teaching:true},
  {id:'led-resistor',title:'Light an LED safely',level:'Beginner',category:'First output',description:'Drive one LED through a current-limiting resistor and see why the resistor matters.',devices:['teachingLed','resistor'],artKeys:['teachingLed','resistor'],goals:['Identify LED anode and cathode','Keep LED current limited'],firmware:false,teaching:true},
  {id:'push-button',title:'Read a push button',level:'Beginner',category:'Digital input',description:'Use a button with an internal pull-up and observe the pressed/open states.',devices:['teachingButton','teachingLed','resistor'],artKeys:['teachingButton','teachingLed','resistor'],goals:['Wire a button to ground','Understand why pressed reads LOW'],firmware:true,teaching:true},
  {id:'capacitor-smoothing',title:'See what a capacitor does',level:'Beginner',category:'Power basics',description:'Place a capacitor across a low-voltage rail and learn what decoupling can and cannot do.',devices:['teachingCapacitor','resistor'],artKeys:['teachingCapacitor','resistor'],goals:['Place a capacitor across power and ground','Keep voltage rating above the rail'],firmware:false,teaching:true},
  {id:'sensor-reading',title:'Read your first sensor',level:'Beginner',category:'Input basics',description:'Connect one documented I²C sensor and print a changing measurement.',devices:['sht'],goals:['Identify power, ground and bus pins','Check the documented I²C address'],firmware:true},
  {id:'safe-low-voltage',title:'Power a circuit safely',level:'Beginner',category:'Power basics',description:'Start with a current-limited low-voltage source, common ground and a protective capacitor.',devices:['teachingCapacitor','resistor'],artKeys:['teachingSupply','teachingCapacitor','resistor'],goals:['Choose a known low-voltage source','Add a return path and decoupling'],firmware:false,teaching:true},
  {id:'potentiometer-input',title:'Turn a knob into a reading',level:'Beginner',category:'Analog input',description:'Wire a potentiometer as a voltage divider and read its wiper with an ADC input.',devices:['teachingPotentiometer'],artKeys:['teachingPotentiometer'],goals:['Identify the wiper and the two outer terminals','Keep the ADC input inside the board rail'],firmware:true,teaching:true},
  {id:'serial-monitor',title:'Print your first serial message',level:'Beginner',category:'Debugging basics',description:'Send a predictable message to Serial Monitor and learn why the baud rate must match.',devices:[],artKeys:['teachingSupply'],goals:['Start serial communication','Match the monitor baud rate'],firmware:true,teaching:true}
 ]
 const copy=x=>JSON.parse(JSON.stringify(x))
 const get=id=>projects.find(p=>p.id===id)||null
 const art=key=>'/assets/parts/'+profiles[key].art+'.svg'
 function resolve(key,library){
  const spec=profiles[key],p=library?.get(spec.id,spec.variant)
  if(!p||p.variant!==spec.variant||p.sourcePinSignature!==spec.signature||p.asset!==art(key)||p.sourceReview||p.assetStatus!=='source-backed-physical-artwork')throw Error('The documented '+key+' variant is unavailable or changed.')
  for(const [id,label] of Object.values(spec.pins))if(!p.pads.some(a=>a.id===id&&a.label===label&&!a.locked))throw Error('The documented '+key+' terminal changed.')
  return p
 }
 function buildTeaching(item,parts){
  const loads=[],wires=[]
  const add=(component,x,y)=>{loads.push({...component,definition:component,x,y,angle:0,instanceId:'prebuilt-'+loads.length});return loads.length-1}
  const wire=(a,b)=>wires.push([{i:a[0],pad:a[1]},{i:b[0],pad:b[1]}])
  const supply=teaching('Low-voltage teaching supply','supply',[{id:'positive',label:'+',kind:'power',x:20,y:45},{id:'negative',label:'GND',kind:'ground',x:130,y:45}])
  const breadboard=teaching('Solderless breadboard','breadboard',[{id:'rail+',label:'+',kind:'power',x:20,y:15},{id:'rail-',label:'−',kind:'ground',x:130,y:75},{id:'rowA',label:'row A',x:40,y:45},{id:'rowB',label:'row B',x:110,y:45}])
  const led=teaching('LED (teaching model)','led',[{id:'A',label:'Anode',kind:'input',x:20,y:45},{id:'K',label:'Cathode',kind:'output',x:130,y:45}])
  const resistor=teaching('Current-limiting resistor','resistor',[{id:'a',label:'R in',x:20,y:45},{id:'b',label:'R out',x:130,y:45}])
  resistor.value='330 Ω';resistor.resistanceOhm=330
  const button=teaching('Momentary push button','button',[{id:'one',label:'button 1',x:20,y:45},{id:'two',label:'button 2',x:130,y:45}])
  const capacitor=teaching('Decoupling capacitor','capacitor',[{id:'positive',label:'+',kind:'power',x:20,y:45},{id:'negative',label:'−',kind:'ground',x:130,y:45}]);capacitor.value='10 µF';capacitor.capacitanceF=10e-6;capacitor.voltageRatingV=16
  const potentiometer=teaching('10 kΩ potentiometer','potentiometer',[{id:'low',label:'GND',kind:'ground',x:20,y:65},{id:'wiper',label:'WIPER / ADC',kind:'gpio',x:75,y:20},{id:'high',label:'3V3',kind:'power',x:130,y:65}])
  const iSupply=add(supply,35,80)
  if(item.id==='breadboard-basics'){
   const b=add(breadboard,240,60),r=add(resistor,430,30),l=add(led,620,30);wire([iSupply,'positive'],[b,'rail+']);wire([b,'rowA'],[r,'a']);wire([r,'b'],[l,'A']);wire([l,'K'],[b,'rowB']);wire([b,'rail-'],[iSupply,'negative'])
  }else if(item.id==='led-resistor'){
   const r=add(resistor,250,45),l=add(led,470,45);wire([iSupply,'positive'],[r,'a']);wire([r,'b'],[l,'A']);wire([l,'K'],[iSupply,'negative'])
  }else if(item.id==='push-button'){
   const b=add(button,250,40),r=add(resistor,450,40),l=add(led,650,40);wire([iSupply,'positive'],[r,'a']);wire([r,'b'],[l,'A']);wire([l,'K'],[b,'one']);wire([b,'two'],[iSupply,'negative'])
  }else if(item.id==='capacitor-smoothing'){
   const c=add(capacitor,250,40),r=add(resistor,470,40);wire([iSupply,'positive'],[c,'positive']);wire([c,'negative'],[iSupply,'negative']);wire([iSupply,'positive'],[r,'a']);wire([r,'b'],[iSupply,'negative'])
  }else if(item.id==='safe-low-voltage'){
   const c=add(capacitor,250,40),r=add(resistor,470,40);wire([iSupply,'positive'],[c,'positive']);wire([c,'negative'],[iSupply,'negative']);wire([iSupply,'positive'],[r,'a']);wire([r,'b'],[iSupply,'negative'])
  }else if(item.id==='potentiometer-input'){
   const p=add(potentiometer,300,40);wire([iSupply,'positive'],[p,'high']);wire([p,'low'],[iSupply,'negative']);
  }
  return {name:item.title,current:0,circuits:[{name:item.title,board:'Teaching model',ports:[],limit:3.3,budget:null,loads,wires,prebuilt:{id:item.id,revision:1,notes:['Teaching model: verify exact hardware ratings before building a physical circuit.']}}],links:[]}
 }
 function build(id,library,parts){
  const item=get(id);if(!item)throw Error('Unknown project.')
  if(!parts?.peripheral)throw Error('Circuit Studio is unavailable.')
  if(item.teaching)return buildTeaching(item,parts)
  const loads=[],wires=[],notes=[]
  const add=(p,x,y)=>{const l={...parts.peripheral(copy(p)),x,y,angle:0,instanceId:'prebuilt-'+loads.length};loads.push(l);return loads.length-1}
  const wire=(a,b)=>wires.push([{i:a[0],pad:a[1]},{i:b[0],pad:b[1]}])
  const pin=(key,role)=>profiles[key].pins[role][0]
  if(item.simulation){
   const supply={name:'Virtual DC supply',type:'module',art:'physical',asset:'/assets/components/virtual-dc-supply.svg',w:160,h:100,assetStatus:'virtual-instrument',pads:[{id:'positive',label:'+',kind:'power',x:20,y:76},{id:'negative',label:'GND',kind:'ground',x:140,y:76}]}
   add(supply,35,80);loads[0].simulation={model:'dc-supply',voltageV:3,currentLimitA:.02,terminals:['positive','negative'],provenance:'Pre-built ideal teaching supply'}
   const resistor=resolve('resistor',library)
   for(const [x,y] of [[265,45],[265,150]]){
    const i=add(resistor,x,y);loads[i].value='1 kΩ';loads[i].simulation={model:'resistor',resistanceOhm:1000,terminals:['connector0','connector1'],provenance:'Pre-built ideal 1 kΩ teaching model'}
   }
   wire([0,'positive'],[1,pin('resistor','a')]);wire([1,pin('resistor','b')],[2,pin('resistor','a')]);wire([2,pin('resistor','b')],[0,'negative'])
   notes.push('The supply and resistors are ideal simulation models. Measure across the lower resistor; the nominal midpoint is 1.5 V.')
  }else{
   const board={...resolve('feather',library),type:'board'}
   add(board,30,35);Object.assign(loads[0],{controller:true,componentKind:'controller',board:'ESP32-S3 Reverse TFT Feather',ports:[3,4,5,6,9,10,11,12,13],limit:3.3,outputHigh:3.3})
   for(const [n,key] of item.devices.entries()){
    const p=resolve(key,library),i=add(p,490+(n%2)*180,35+Math.floor(n/2)*160)
    for(const role of ['v','g','sda','scl'])wire([0,pin('feather',role)],[i,pin(key,role)])
    loads[i].requireFirmwareDriver=true
    notes.push(p.name+' · '+profiles[key].address+' (default address; verify configuration).')
   }
   if(id==='analog-loop')wire([1,pin('dac','out')],[2,pin('ads','in')])
   notes.push('Use the documented 3.3 V rail and common ground. Check pull-ups and board revisions before powering physical hardware.')
  }
  const circuit={name:item.title,board:item.simulation?'Virtual circuit':'ESP32-S3 Reverse TFT Feather',ports:item.simulation?[]:[3,4,5,6,9,10,11,12,13],limit:item.simulation?null:3.3,budget:null,loads,wires,prebuilt:{id:item.id,revision:1,notes}}
  return {name:item.title,current:0,circuits:[circuit],links:[]}
 }
 return {projects,profiles,get,art,resolve,build}
})
