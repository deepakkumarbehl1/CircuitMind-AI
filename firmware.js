const targets=Object.freeze({'Arduino Uno':'arduino:avr:uno','ESP32-S3':'esp32:esp32:esp32s3','ESP32-P4':'esp32:esp32:esp32p4','RP2040':'rp2040:rp2040:rpipico','RP2350':'rp2040:rp2040:rpipico2'})
function generateSketch(c,links=[]){
 const board=c.board==='ESP32-P4 Function EV v1.5.2'?'ESP32-P4':c.board
 const target=Object.hasOwn(targets,board)?targets[board]:''
 const warnings=[],errors=[],libs=new Set(),headers=new Set(['Arduino'])
 const declarations=[],setup=[],loop=[]
 const sensors=c.loads.filter(l=>l.bus),used=new Set(links),pairs=new Set(),addresses=new Set()
 const valid=n=>Number.isInteger(n)&&n>=0&&n<=9999&&c.ports.includes(n)
 const label=s=>String(s).replace(/[^a-zA-Z0-9 _.+-]/g,'_').slice(0,60)
 if(!target)warnings.push('No board package mapping. Review the portable sketch in your IDE.')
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
 if(l.bus)return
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
 const code=['// CircuitMind | '+label(board)+' | 115200 baud','// Review electrical limits and assignments before using hardware.',...[...headers].map(h=>'#include <'+h+'.h>'),'',
 ...declarations,'','void setup() {','  Serial.begin(115200);',lines(setup),'}','','void loop() {',lines(loop),'  delay(1000);','}',''].join('\n')
 return {target,code:errors.length?'':code,errors:[...new Set(errors)],warnings,libraries:[...libs]}
}
if(typeof module!=='undefined')module.exports={targets,generateSketch}
