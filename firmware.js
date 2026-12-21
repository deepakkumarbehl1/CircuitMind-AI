const platformAdapters={
 'ESP32-S3 Reverse TFT Feather':Object.freeze({id:'adafruit-esp32s3-reversetft',target:'esp32:esp32:adafruit_feather_esp32s3_reversetft',serial:'Serial',i2c:'assignable',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>pin!==clock}),
 'Arduino Uno':Object.freeze({id:'arduino-avr',target:'arduino:avr:uno',serial:'Serial',i2c:'fixed',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>pin===18&&clock===19}),
 'ESP32-S3':Object.freeze({id:'esp32-arduino',target:'esp32:esp32:esp32s3',serial:'Serial',i2c:'assignable',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>pin!==clock}),
 'ESP32-P4':Object.freeze({id:'esp32-arduino',target:'esp32:esp32:esp32p4',serial:'Serial',i2c:'assignable',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>pin!==clock}),
 'RP2040':Object.freeze({id:'rp2040-arduino',target:'rp2040:rp2040:rpipico',serial:'Serial',i2c:'assignable',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>[0,4,8,12,16,20].includes(pin)&&clock===pin+1}),
 'RP2350':Object.freeze({id:'rp2040-arduino',target:'rp2040:rp2040:rpipico2',serial:'Serial',i2c:'assignable',libraries:Object.freeze({BME280:['Adafruit_BME280','Adafruit_BusIO','Adafruit_Unified_Sensor'],SHT31:['Adafruit_SHT31','Adafruit_BusIO']}),validatePair:(pin,clock)=>[0,4,8,12,16,20].includes(pin)&&clock===pin+1})
}
const targets=Object.freeze(Object.fromEntries(Object.entries(platformAdapters).map(([name,adapter])=>[name,adapter.target])))
const platformIdentities=Object.freeze(Object.fromEntries(Object.entries(platformAdapters).flatMap(([name,adapter])=>[
 [adapter.id,{name,id:adapter.id,target:adapter.target}],
 [adapter.target,{name,id:adapter.id,target:adapter.target}]
])))
function platformFor(board){
 const resolve=identity=>{const name=platformAdapters[identity]?identity:platformIdentities[identity]?.name;return name?{...platformAdapters[name],name}:null}
 if(typeof board==='string')return resolve(board)
 if(!board||typeof board!=='object')return null
 const placed=Array.isArray(board.loads)?board.loads.find(load=>load.controller===true||load.componentKind==='controller'):null
 const documented=placed?.definition?.target
 if(documented&&resolve(documented))return resolve(documented)
 const identity=board.platformId||board.platform||board.target||board.controllerId||board.boardId||board.board||board.id
 return resolve(identity)
}
function resolvePlatformController(controller){
 const adapter=platformFor(controller)
 if(!adapter)return {supported:false,reason:'Unsupported controller identity; select a documented board variant and target.'}
 return {supported:true,identity:{id:adapter.id,target:adapter.target,name:adapter.name},adapter}
}
function registerPlatformAdapter(name,adapter){
 if(typeof name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9 ._-]{1,60}$/.test(name)||!adapter||typeof adapter!=='object'||typeof adapter.id!=='string'||typeof adapter.target!=='string'||typeof adapter.validatePair!=='function')throw Error('Platform adapter requires a name, id, target and pin validator.')
 platformAdapters[name]=Object.freeze({...adapter,libraries:Object.freeze({...adapter.libraries})})
 return platformAdapters[name]
}
function physicalFirmwareCircuit(c){
 const bridge=typeof module!=='undefined'?require('./physical-firmware'):globalThis.CircuitMindPhysicalFirmware
 const parts=typeof module!=='undefined'?require('./components'):globalThis.CircuitMindParts
 const evidence=typeof module!=='undefined'?require('./module-electrical-evidence'):globalThis.CircuitMindModuleEvidence
 const bus=typeof module!=='undefined'?require('./i2c-probe'):globalThis.CircuitMindI2CProbe
 return bridge?.project(c,parts,evidence,bus)||c
}
function firmwarePreflight(c,links=[]){
 c=physicalFirmwareCircuit(c)
 const controller=c?.controller||c
 const adapter=platformFor(controller?.board==='ESP32-P4 Function EV v1.5.2'?{target:'esp32:esp32:esp32p4'}:controller)
 const errors=[],warnings=[],libraries=new Set(['Arduino']),headers=new Set(['Arduino']),protocols=new Set(),assignments=[]
 if(!adapter)errors.push(c?.board||controller?.target?'Unsupported controller platform: '+String(c.board||controller.target)+'.':'Select a controller to generate firmware.')
 if(c?.loads?.filter(load=>load.controller===true||load.componentKind==='controller').length>1)errors.push('Assign each controller its own circuit before generating a sketch. Pin ownership in this circuit is ambiguous.')
 const ports=Array.isArray(c?.ports)?c.ports:[]
 const validPin=n=>Number.isInteger(n)&&ports.includes(n)
 const used=new Set((Array.isArray(links)?links:[]))
 for(const [i,load] of (Array.isArray(c?.loads)?c.loads:[]).entries()){
  if(load?.controller===true||load?.componentKind==='controller'||load?.firmwarePassive===true)continue
  if(load?.firmwareIssue)errors.push(String(load.firmwareIssue))
  if(load?.requiresElectrical===true&&!load.electricalProfile)errors.push('Unresolved electrical requirements on '+String(load.name||'component')+' #'+(i+1)+'.')
  if(Array.isArray(load?.firmware?.libraries))for(const library of load.firmware.libraries){if(typeof library==='string'&&/^[A-Za-z0-9_.+ -]{1,100}$/.test(library))libraries.add(library);else errors.push('Invalid declared firmware library on '+String(load.name||'component')+'.')}
  if(Array.isArray(load?.firmware?.headers))for(const header of load.firmware.headers){if(typeof header==='string'&&/^[A-Za-z0-9_.-]{1,100}$/.test(header))headers.add(header);else errors.push('Invalid declared firmware header on '+String(load.name||'component')+'.')}
  if(typeof load?.firmware?.protocol==='string'){
   if(!/^[A-Za-z0-9_.-]{1,32}$/.test(load.firmware.protocol))errors.push('Invalid firmware protocol declaration on '+String(load.name||'component')+'.')
   else protocols.add(load.firmware.protocol)
  }
  if(load?.bus){protocols.add('I2C');const pin=load.pin,clock=load.clock
   if(!validPin(pin)||!validPin(clock)||pin===clock)errors.push('Missing distinct I2C assignment on '+String(load.name||'component')+' #'+(i+1)+'.')
   else if(!adapter?.validatePair(pin,clock))errors.push('Unsupported I2C pin pair '+pin+'/'+clock+' for '+c.board+'.')
   if(load.addr==null)errors.push('Missing I2C address on '+String(load.name||'component')+' #'+(i+1)+'.')
   const supported=adapter?.libraries?.[load.name==='SHT31-D'?'SHT31':load.name]
   if(!supported)errors.push('No verified firmware adapter for '+String(load.name||'I2C component')+'.')
   else for(const library of supported)libraries.add(library)
   if(Number.isInteger(pin))used.add(pin);if(Number.isInteger(clock))used.add(clock)
   assignments.push({component:load.name||'I2C component',protocol:'I2C',pins:{sda:pin,scl:clock},address:load.addr})
   continue
  }
  const signals=Array.isArray(load?.signals)?load.signals:[load]
  for(const signal of signals){
   if(!validPin(signal?.pin))errors.push('Missing or off-map GPIO on '+String(load?.name||'component')+'.')
   else if(used.has(signal.pin))errors.push('GPIO '+signal.pin+' is already reserved or assigned.')
   else {used.add(signal.pin);assignments.push({component:load.name||'component',protocol:'GPIO',pin:signal.pin})}
  }
  if(load?.signals||load?.custom||load?.volts===null)warnings.push(String(load?.name||'component')+' has no verified firmware driver; pins remain manual.')
 }
 for(const link of Array.isArray(c?.links)?c.links:[])if(!link?.protocol||!Number.isInteger(link.tx)||!Number.isInteger(link.rx))errors.push('Inter-controller link requires protocol, TX and RX assignments.')
 if(links.length)protocols.add('UART')
 return {adapter,errors:[...new Set(errors)],warnings:[...new Set(warnings)],libraries:[...libraries],headers:[...headers],protocols:[...protocols],assignments}
}
function generateSketch(c,links=[]){
 c=physicalFirmwareCircuit(c)
 const identity=c.controller||c,adapter=platformFor(identity),board=adapter?.name||(c.board==='ESP32-P4 Function EV v1.5.2'?'ESP32-P4':c.board||''),target=adapter?.target||''
 const preflight=firmwarePreflight({...c,board,controller:identity},links)
 const warnings=[...preflight.warnings],errors=[...preflight.errors],libs=new Set(preflight.libraries),headers=new Set(preflight.headers||['Arduino'])
 const declarations=[],setup=[],loop=[]
 const requestedInterval=c?.firmware?.loopIntervalMs??c?.loopIntervalMs??1000
 const loopInterval=Number(requestedInterval)
 if(!Number.isInteger(loopInterval)||loopInterval<10||loopInterval>3600000)warnings.push('Loop interval must be an integer from 10 to 3,600,000 ms; using 1000 ms.')
 const interval=Number.isInteger(loopInterval)&&loopInterval>=10&&loopInterval<=3600000?loopInterval:1000
 const sensors=c.loads.filter(l=>l.bus),used=new Set(links),pairs=new Set(),addresses=new Set()
 const valid=n=>Number.isInteger(n)&&n>=0&&n<=9999&&Array.isArray(c.ports)&&c.ports.includes(n)
 const label=s=>String(s).replace(/[^a-zA-Z0-9 _.+-]/g,'_').slice(0,60)
 if(!target&&c.board)warnings.push('No local board package mapping is available for this variant.')
 if(links.length)warnings.push('UART pins reserved. The inter-controller protocol is not generated.')
 if(sensors.length){
 headers.add('Wire');libs.add('Wire (board core)')
 for(const s of sensors){
 if(!valid(s.pin)||!valid(s.clock)||s.pin===s.clock)errors.push('Set distinct mapped SDA and SCL pins.')
 pairs.add(s.pin+'/'+s.clock)
 if(links.includes(s.pin)||links.includes(s.clock))errors.push('I²C overlaps a UART reservation.')
 if(addresses.has(s.addr))errors.push('Duplicate I²C address. Review CircuitGuard.')
 addresses.add(s.addr)
 if(!(s.name==='BME280'?['0x76','0x77']:s.name==='SHT31-D'?['0x44','0x45']:[]).includes(s.addr))errors.push('Unsupported I²C profile or address.')
 }
 if(pairs.size>1)errors.push('This generator supports one I²C bus per controller.')
 const {pin,clock}=sensors[0]
 used.add(pin);used.add(clock)
 if(board==='Arduino Uno'&&(pin!==18||clock!==19))errors.push('Uno requires SDA A4 (18) and SCL A5 (19). Update the port map and assignments.')
 if(board.startsWith('RP')&&(![0,4,8,12,16,20].includes(pin)||clock!==pin+1))errors.push('Choose an exposed Wire pair, for example GP4 and GP5, and verify the Pico variant.')
 if(!target)errors.push('Select a supported controller for I²C generation.')
 if(!errors.length){
 if(board.startsWith('ESP32'))setup.push('if (!Wire.begin('+pin+', '+clock+')) { Serial.println(F("Wire failed")); return; }')
 else{
 if(board.startsWith('RP'))setup.push('if (!Wire.setSDA('+pin+') || !Wire.setSCL('+clock+')) { Serial.println(F("Pin selection failed")); return; }')
 setup.push('Wire.begin();')
 }
 sensors.forEach((s,i)=>{
 const type=s.name==='BME280'?'BME280':'SHT31',id='sensor'+(i+1)
 headers.add('Adafruit_'+type);libs.add('Adafruit '+type+' Library');libs.add('Adafruit BusIO')
 if(type==='BME280')libs.add('Adafruit Unified Sensor')
 declarations.push('Adafruit_'+type+' '+id+';','bool '+id+'Ready = false;')
 setup.push(id+'Ready = '+id+'.begin('+s.addr+');','if (!'+id+'Ready) Serial.println(F("Missing '+type+' '+s.addr+'"));')
 loop.push('if ('+id+'Ready) {','  Serial.print(F("'+type+' '+s.addr+' temp_C="));','  Serial.print('+id+'.readTemperature());','  Serial.print(F(" humidity_pct="));','  Serial.print('+id+'.readHumidity());')
 if(type==='BME280')loop.push('  Serial.print(F(" pressure_Pa="));','  Serial.print('+id+'.readPressure());')
 loop.push('  Serial.println();','}')
 })
 }
 }
 c.loads.forEach((l,i)=>{
 if(l.bus||l.controller===true||l.componentKind==='controller'||l.firmwarePassive===true)return
 if(l.signals||l.custom||l.volts===null){
 warnings.push(label(l.name)+' · no driver, pins recorded only.')
 }
 const signals=l.signals||[l]
 signals.forEach((s,j)=>{
 const pin=s.pin,n='PIN_'+(i+1)+'_'+(j+1)
 if(!valid(pin)){errors.push('Missing or off-map GPIO on '+label(l.name));return}
 if(used.has(pin))errors.push('GPIO '+pin+' is already reserved or assigned.')
 if(board==='Arduino Uno'&&(pin<2||pin>19))errors.push('Uno GPIO '+pin+' is outside the supported range or reserved by Serial.')
 used.add(pin)
 declarations.push('const int '+n+' = '+pin+'; // '+label(l.name)+' '+label(l.signals?s.name:''))
 if(!l.signals&&!l.custom&&l.volts!==null){
 setup.push('pinMode('+n+', INPUT);')
 loop.push('Serial.print(F("GPIO '+pin+' raw="));','Serial.println(digitalRead('+n+'));')
 }
 })
 })
 if(!loop.length)loop.push('Serial.println(F("CircuitMind heartbeat"));')
 const lines=a=>a.map(line=>'  '+line).join('\n')
 declarations.unshift('const unsigned long CIRCUITMIND_INTERVAL_MS = '+interval+';','unsigned long circuitMindLastRun = 0;')
 const code=['// CircuitMind | '+label(board)+' | 115200 baud','// Review electrical limits and assignments before using hardware.',...[...headers].map(h=>'#include <'+h+'.h>'),'',
 ...declarations,'','void setup() {','  Serial.begin(115200);',lines(setup),'}','','void loop() {','  const unsigned long now = millis();','  if (now - circuitMindLastRun < CIRCUITMIND_INTERVAL_MS) return;','  circuitMindLastRun = now;',lines(loop),'}',''].join('\n')
 return {target,platform:adapter?.id||null,code:errors.length?'':code,errors:[...new Set(errors)],warnings:[...new Set(warnings)],libraries:[...libs],protocols:preflight.protocols,assignments:preflight.assignments}
}
function generateFirmwareProject(project){
 const circuits=Array.isArray(project?.circuits)?project.circuits:[]
 const links=Array.isArray(project?.links)?project.links:[]
 const firmware=circuits.map((c,index)=>{
  const reservations=links.flatMap(link=>link?.from===index?[link.tx]:link?.to===index?[link.rx]:[])
  return {index,name:c.name||'Controller '+(index+1),...generateSketch(c,reservations)}
 })
 const contracts=links.map((link,index)=>({id:'link-'+(index+1),from:link.from,to:link.to,protocol:link.protocol||'UART',tx:link.tx,rx:link.rx,baud:Number.isInteger(link.baud)?link.baud:115200,status:Number.isInteger(link.tx)&&Number.isInteger(link.rx)?'assigned':'unresolved'}))
 const errors=firmware.flatMap(item=>item.errors.map(error=>item.name+': '+error)).concat(contracts.filter(x=>x.status==='unresolved').map(x=>x.id+' has unresolved TX/RX assignments'))
 return {schemaVersion:1,firmware,contracts,errors:[...new Set(errors)],ready:errors.length===0}
}
if(typeof module!=='undefined')module.exports={targets,platformAdapters,platformFor,resolvePlatformController,registerPlatformAdapter,physicalFirmwareCircuit,firmwarePreflight,generateSketch,generateFirmwareProject}
if(typeof window!=='undefined')window.CircuitMindFirmware={targets,platformAdapters,platformFor,resolvePlatformController,registerPlatformAdapter,physicalFirmwareCircuit,firmwarePreflight,generateSketch,generateFirmwareProject}
