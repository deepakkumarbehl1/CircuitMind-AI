// Ideal register-level BME280 probe. Calibration is an explicit synthetic
// teaching fixture, never a claim about the physical sensor's factory trim.
(function(root){
 'use strict'
 const source='https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf'
 const boardSource='https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts'
 const fixture=Object.freeze({T1:27504,T2:26435,T3:-1000,P1:36477,P2:-10685,P3:3024,P4:2855,P5:140,P6:-7,P7:15500,P8:-14600,P9:6000,H1:75,H2:362,H3:0,H4:325,H5:50,H6:30})
 const sample=Object.freeze({temperature:519888,pressure:415148,humidity:30000})
 const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
 function compensate(raw,c){
  if(!raw||!integer(raw.temperature,0,1048575)||!integer(raw.pressure,0,1048575)||!integer(raw.humidity,0,65535)||!c||!Object.keys(fixture).every(k=>Number.isFinite(c[k]))||c.P1<=0)
   return {ok:false,error:'Valid raw readings and calibration coefficients are required.'}
  // Bosch datasheet section 8, double-precision compensation.
  const t1=(raw.temperature/16384-c.T1/1024)*c.T2
  const t2=(raw.temperature/131072-c.T1/8192)**2*c.T3
  const fine=t1+t2,temperatureC=fine/5120
  let a=fine/2-64000,b=a*a*c.P6/32768+a*c.P5*2
  b=b/4+c.P4*65536
  a=(c.P3*a*a/524288+c.P2*a)/524288
  a=(1+a/32768)*c.P1
  if(!a)return {ok:false,error:'Pressure calibration divisor is zero.'}
  let pressurePa=(1048576-raw.pressure-b/4096)*6250/a
  a=c.P9*pressurePa*pressurePa/2147483648
  b=pressurePa*c.P8/32768
  pressurePa+=(a+b+c.P7)/16
  let humidity=(fine-76800)
  humidity=(raw.humidity-(c.H4*64+c.H5/16384*humidity))*
   (c.H2/65536*(1+c.H6/67108864*humidity*(1+c.H3/67108864*humidity)))
  humidity*=1-c.H1*humidity/524288
  const humidityRH=Math.max(0,Math.min(100,humidity))
  return [temperatureC,pressurePa,humidityRH].every(Number.isFinite)?
   {ok:true,temperatureC,pressurePa,humidityRH}:{ok:false,error:'Invalid compensated result.'}
 }
 function createDevice(raw=sample,address=0x77){
  if(!raw||!integer(raw.temperature,0,1048575)||!integer(raw.pressure,0,1048575)||!integer(raw.humidity,0,65535)||![0x76,0x77].includes(address))throw Error('Invalid BME280 sample or address.')
  const registers=new Uint8Array(256)
  const put16=(reg,n)=>{registers[reg]=n&255;registers[reg+1]=(n>>8)&255}
  put16(0x88,fixture.T1);put16(0x8a,fixture.T2);put16(0x8c,fixture.T3)
  for(let i=1;i<=9;i++)put16(0x8e+(i-1)*2,fixture['P'+i])
  registers[0xa1]=fixture.H1;put16(0xe1,fixture.H2);registers[0xe3]=fixture.H3
  registers[0xe4]=(fixture.H4>>4)&255;registers[0xe5]=(fixture.H4&15)|((fixture.H5&15)<<4)
  registers[0xe6]=(fixture.H5>>4)&255;registers[0xe7]=fixture.H6&255;registers[0xd0]=0x60
  let pointer=0,latchedHumidity=0
  const put20=(reg,n)=>{registers[reg]=(n>>12)&255;registers[reg+1]=(n>>4)&255;registers[reg+2]=(n&15)<<4}
  function reset(){
   registers.fill(0,0xf2);registers[0xf7]=0x80;registers[0xfa]=0x80;registers[0xfd]=0x80
   latchedHumidity=0;pointer=0
  }
  function measure(){
   put20(0xf7,(registers[0xf4]&0x1c)?raw.pressure:0x80000)
   put20(0xfa,(registers[0xf4]&0xe0)?raw.temperature:0x80000)
   const h=latchedHumidity?raw.humidity:0x8000
   registers[0xfd]=h>>8;registers[0xfe]=h&255
  }
  reset()
  return {address,write(bytes){
   if(!Array.isArray(bytes)||!bytes.length||!bytes.every(n=>integer(n,0,255)))throw Error('Invalid I²C write.')
   pointer=bytes[0]
   for(const value of bytes.slice(1)){
    const reg=pointer
    if(reg===0xe0&&value===0xb6)reset()
    else if(reg===0xf2)registers[reg]=value&7
    else if(reg===0xf4){
     registers[reg]=value;latchedHumidity=registers[0xf2]&7
     const mode=value&3
     if(mode){measure();if(mode!==3)registers[reg]&=0xfc}
    }else if(reg===0xf5&&!(registers[0xf4]&3))registers[reg]=value&0xfd
    pointer=(reg+1)&255
   }
  },read(count){
   if(!integer(count,1,256))throw Error('Invalid I²C read length.')
   return Array.from({length:count},()=>{const v=registers[pointer];pointer=(pointer+1)&255;return v})
  }}
 }
 function evaluate(c,Parts,simulation,bus,evidence,{index,raw=sample}={}){
  const fail=error=>({ok:false,error})
  const part=Number.isInteger(index)&&c?.loads?.[index]?Parts.model(c.loads[index]):null
  const guide=part&&evidence.evidenceFor(part)
  if(!guide||part.name!=='Adafruit BME280')return fail('Select the documented Adafruit BME280 breakout.')
  const scan=bus.scan(c,Parts,index,{assumeDefaults:true}),device=scan.devices?.find(d=>d.i===index)
  if(!scan.ok||!device||!Number.isInteger(device.address)||scan.conflicts.some(x=>x.devices.some(d=>d.i===index)))
   return fail('Connect a separate I²C bus with a known, unique address and leave CS disconnected.')
  const id=label=>part.pads.find(p=>String(p.label).toUpperCase()===label)?.id
  const labels=['VIN','GND','SDI/SDA','SCK/SCL'],edges=Parts.electricalEdges(c)
  const external=pad=>edges.some(pair=>pair.some(n=>n.i===index&&n.pad===pad)&&pair.some(n=>n.i!==index))
  if(labels.some(l=>!id(l)||!external(id(l))))return fail('Wire VIN, GND, SDA and SCL before reading the sensor.')
  const net=simulation.buildNetlist(c,Parts)
  if(net.issues.length)return fail(net.issues.join(' '))
  const byLabel=l=>net.endpointNets[index+':'+id(l)]
  const supply=byLabel('VIN'),ground=byLabel('GND'),sda=byLabel('SDI/SDA'),scl=byLabel('SCK/SCL')
  if(ground!=='0'||new Set([supply,ground,sda,scl]).size!==4||[supply,sda,scl].some(n=>!n))
   return fail('Use a common ground and distinct supply, SDA and SCL nets.')
  const linear=net.elements.filter(x=>['resistor','voltage-source','dc-supply','current-source'].includes(x.model))
  const reached=new Set([net.reference]);let changed=true
  while(changed){changed=false;for(const x of linear)if(x.terminals.some(n=>reached.has(n)))for(const n of x.terminals)if(!reached.has(n)){reached.add(n);changed=true}}
  const number=name=>net.nets.find(n=>n.name===name)?.id
  if(!reached.has(number(supply)))return fail('Connect VIN and GND to a supported DC supply.')
  const solved=simulation.solveDC({...net,nets:net.nets.filter(n=>reached.has(n.id)),elements:linear.filter(x=>x.terminals.every(n=>reached.has(n)))})
  if(!solved.ok)return fail(solved.error||'The supply network could not be solved.')
  if(linear.some(x=>x.model==='dc-supply'&&Number.isFinite(x.params.currentLimitA)&&Math.abs(solved.branches[x.id]?.currentA||0)>x.params.currentLimitA))
   return fail('A virtual supply exceeds its current limit.')
  const voltage=solved.voltages[supply]-solved.voltages[ground]
  if(!Number.isFinite(voltage)||voltage<guide.fields.operatingVoltage.normalized.minimum||voltage>guide.fields.operatingVoltage.normalized.maximum)
   return fail('The connected breakout supply must be within its documented 3–5 V range.')
  try{
   const chip=createDevice(raw,device.address)
   chip.write([0xd0]);const chipId=chip.read(1)[0]
   chip.write([0xf2,1]);chip.write([0xf4,0x25]) // x1 temperature, pressure, forced
   chip.write([0xf7]);const bytes=chip.read(8)
   const unpack=i=>(bytes[i]<<12)|(bytes[i+1]<<4)|(bytes[i+2]>>4)
   const decoded={pressure:unpack(0),temperature:unpack(3),humidity:(bytes[6]<<8)|bytes[7]}
   const values=compensate(decoded,fixture)
   return values.ok?{ok:true,...values,chipId,address:device.address,supplyV:voltage,raw:decoded,bytes,source,boardSource,
    limitation:'Ideal I²C register transaction with synthetic calibration and user-supplied raw counts. Timing, noise, current, pull-ups and firmware execution are not simulated.'}:values
  }catch(error){return fail(error.message)}
 }
 const api={source,boardSource,fixture,sample,compensate,createDevice,evaluate}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindBMEProbe=api
})(typeof window!=='undefined'?window:globalThis)
