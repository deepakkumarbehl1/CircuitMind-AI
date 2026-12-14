const demo=()=>({limit:3.3,budget:3000,loads:[
 {name:'Front sonar',pin:4,volts:5,count:1,ma:15},
 {name:'Rear sonar',pin:4,volts:3.3,count:1,ma:15},
 {name:'LED chain',pin:8,volts:null,count:67,ma:60}
]})
const profiles={
 BME280:{addresses:['0x77','0x76'],guide:'adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout'},
 'SHT31-D':{addresses:['0x44','0x45'],guide:'adafruit-sht31-d-temperature-and-humidity-sensor-breakout'}
}
function sensor(name){
 return {name,bus:true,pin:NaN,clock:NaN,addr:profiles[name].addresses[0],count:1,ma:NaN,volts:NaN}
}
function plan(text){
 const names=[]
 for(const m of text.matchAll(/\b(?:(one|two|three|four|\d+)\s*(?:x\s*)?)?(bme280|sht31(?:-d)?)\b/gi)){
 const n=({one:1,two:2,three:3,four:4})[m[1]?.toLowerCase()]??Number(m[1]||1)
 if(n<1||n+names.length>8)throw Error('Choose 1–8 sensors per draft.')
 for(let i=0;i<n;i++)names.push(/^b/i.test(m[2])?'BME280':'SHT31-D')
 }
 if(!names.length&&/weather|pressure/i.test(text))names.push('BME280')
 if(!names.length&&/humidity|temperature/i.test(text))names.push('SHT31-D')
 return names
}
const signalPins=l=>l.signals?l.signals.map(s=>s.pin):l.bus?[l.pin,l.clock]:[l.pin]
function symbolPins(text,controller=false){
 const names=text.split(',').map(s=>s.trim().toUpperCase().replace(/^GPIO[ _]+/,'GPIO'))
 if(names.length>10||names.some(n=>!/^([A-Z][A-Z0-9_]{0,13})$/.test(n))||new Set(names).size!==names.length)throw Error('Enter 1–10 unique signal labels, using letters, digits and underscores.')
 if(names.some(n=>/^(?:VDD|VCC|GND|VSS|VIN|VOUT|AVDD|AGND|DGND|VBAT|NC|POWER|PVDD|DVDD)/.test(n)))throw Error('Supply, ground and NC pins cannot be assigned to GPIO sockets.')
 if(controller){
 if(names.some(n=>!/^GPIO\d+$/.test(n)))throw Error('Use GPIO numbers such as GPIO4, GPIO7 for a controller.')
 return parsePorts(names.map(n=>n.slice(4)).join(','))
 }
 return names
}
function suggestedPins(rows){
 return [...new Set(rows.flatMap(r=>r.pins||[]).map(n=>n.toUpperCase().replace(/^GPIO[ _]+/,'GPIO')))].filter(n=>{try{symbolPins(n);return true}catch{return false}})
}
function propose(d,names,reserved=[]){
 if(!Array.isArray(names)||!names.length||names.length>8||names.some(n=>typeof n!=='string'||!Object.hasOwn(profiles,n)))throw Error('Specify BME280, SHT31-D, weather or humidity.')
 const used=[...reserved,...d.loads.flatMap(signalPins)]
 const ports=d.ports||[8,9,5,6,7,10,1,2]
 const bus=d.loads.find(l=>l.bus&&ports.includes(l.pin)&&ports.includes(l.clock)&&!reserved.includes(l.pin)&&!reserved.includes(l.clock)&&l.pin!==l.clock)
 const free=ports.filter(p=>!used.includes(p))
 const pin=bus?bus.pin:free[0],clock=bus?bus.clock:free[1]
 if(pin===undefined||clock===undefined)throw Error('No available example pair. Review GPIO assignments.')
 const added=[]
 for(const name of names){
 const occupied=[...d.loads,...added].filter(l=>l.bus&&l.pin===pin&&l.clock===clock).map(l=>l.addr)
 const addr=profiles[name].addresses.find(a=>!occupied.includes(a))
 if(!addr)throw Error('Both '+name+' addresses are taken. Another bus is required.')
 added.push({...sensor(name),pin,clock,addr})
 }
 return added
}
function audit(d,reserved=[]){
 const buses=[],addresses=new Set()
 for(const [i,l] of d.loads.entries())if(l.bus)buses.push({...l,label:l.name+' #'+(i+1)})
 const issues=[],pins=new Map()
 for(const n of reserved){
 if(pins.has(n))issues.push(['Conflict','Multiple UART signals use GPIO '+n+'.'])
 if(d.ports&&!d.ports.includes(n))issues.push(['Off map','UART GPIO '+n+' is outside this controller map.'])
 pins.set(n,'a UART connection')
 }
 if(d.ports&&!Number.isFinite(d.limit))issues.push(['Unknown','Enter the controller input limit under Power.'])
 let total=0
 const valid=n=>Number.isFinite(n)&&n>=0
 d.loads.forEach((l,i)=>{
 const label=l.name+' #'+(i+1)
 if(d.ports)for(const n of signalPins(l)){
 if(Number.isInteger(n)&&!d.ports.includes(n))issues.push(['Off map',label+' uses GPIO '+n+' outside this controller map.'])
 }
 if(l.signals){
 issues.push(['Unverified',label+' is a provisional symbol. Signal direction, voltage, supply and ground are not checked. Current excluded.'])
 for(const s of l.signals){
 const id=label+' '+s.name
 if(!Number.isInteger(s.pin)||s.pin<0)issues.push(['Unknown',id+' is unassigned.'])
 else if(pins.has(s.pin))issues.push(['Conflict',id+' shares GPIO '+s.pin+' with '+pins.get(s.pin)+'.'])
 else pins.set(s.pin,id)
 }
 return
 }
 if(l.custom)issues.push(['Unverified',label+' is a custom single-signal model. Verify ratings, wiring and pin functions independently.'])
 if(!l.bus){
 if(!Number.isInteger(l.pin)||l.pin<0)issues.push(['Unknown',label+' needs a GPIO number'])
 else if(pins.has(l.pin))issues.push(['Conflict',label+' shares dedicated GPIO '+l.pin+' with '+pins.get(l.pin)+'. Choose a distinct verified pin.'])
 else pins.set(l.pin,label)
 }
 if(l.volts!==null){
 if(!valid(l.volts)||!valid(d.limit))issues.push(['Unknown',label+' input voltage check incomplete'])
 else if(l.volts>d.limit)issues.push(['Critical',label+' sends '+l.volts+' V above the '+d.limit+' V input limit. Review signal conversion.'])
 }
 if(!l.bus)total+=valid(l.ma)&&Number.isSafeInteger(l.count)&&l.count>0?l.ma*l.count:NaN
 })
 if(d.boardEvidence)issues.push(['Unverified','Review the controller GPIO selection against the board revision and reserved functions.'])
 const lines=new Map()
 for(const l of buses){
 const key=l.pin+'/'+l.clock
 if(!Number.isInteger(l.pin)||!Number.isInteger(l.clock)||l.pin<0||l.clock<0)issues.push(['Unknown',l.label+' needs SDA and SCL.'])
 else{
 if(l.pin===l.clock)issues.push(['Conflict',l.label+' needs separate SDA and SCL pins.'])
 for(const [n,role] of [[l.pin,'SDA'],[l.clock,'SCL']]){
 if(pins.has(n)||lines.has(n)&&lines.get(n)!==key+role)issues.push(['Conflict',l.label+' '+role+' conflicts on GPIO '+n+'.'])
 lines.set(n,key+role)
 }
 if(addresses.has(key+l.addr))issues.push(['Address collision',l.label+' repeats '+l.addr+' on this bus.'])
 addresses.add(key+l.addr)
 }
 if(!profiles[l.name]?.addresses.includes(l.addr))issues.push(['Unknown',l.label+' address unsupported.'])
 }
 if(buses.length)issues.push(['Unverified','I²C supply and ground are outside this diagram. Sensor current is excluded from the 5 V total.'])
 if(!Number.isFinite(total)||!valid(d.budget))issues.push(['Unknown','Complete the rail and load ratings.'])
 else if(total>d.budget)issues.push(['Over budget','Listed loads exceed rail capacity by '+Number((total-d.budget).toFixed(3))+' mA. Review supply sizing.'])
 return {issues,total}
}
if(typeof module!=='undefined')module.exports={demo,audit}
function nextSlot(positions,height=92){
 for(let row=0;row<=positions.length*6;row++){
  for(const x of [515,760]){
   const y=35+row*130
   if(positions.every(p=>Math.abs(p.x-x)>=200||p.y+(p.height??92)+8<=y||y+height+8<=p.y))return {x,y}
  }
 }
 return {x:515,y:35+(positions.length*2+1)*130}
}
if(typeof module!=='undefined')module.exports.nextSlot=nextSlot


if(typeof module!=='undefined')Object.assign(module.exports,{plan,propose,sensor,signalPins,symbolPins,suggestedPins})

const standardPorts=[1,2,3,4,5,6,7,8,9,10]
const evBoard='ESP32-P4 Function EV v1.5.2'
const evHeader={2:21,3:19,4:18,5:16,6:15,8:5,20:13,21:11,22:12,23:7}
function j1Map(c){
 if(c.board!==evBoard||c.boardEvidence)return null
 return c.ports.map(gpio=>({gpio,position:evHeader[gpio]??null}))
}
if(typeof module!=='undefined')module.exports.j1Map=j1Map
function parsePorts(text){
 const parts=text.split(',').map(x=>x.trim()),ports=parts.map(Number)
 if(ports.length>10||parts.some(x=>!/^\d{1,4}$/.test(x))||new Set(ports).size!==ports.length)throw Error('Use 1–10 unique GPIO numbers between 0 and 9999.')
 return ports
}
function makeCircuit(name,board,ports,study){
 return {name,board,ports:[...ports],...(study||{limit:NaN,budget:NaN,loads:[]})}
}
function initialWorkspace(study){
 const circuit=makeCircuit(study?'Main controller':'Main','ESP32-S3',standardPorts,study)
 return {active:0,projects:[{name:study?'V4 rover':'Untitled project',current:0,circuits:[circuit],links:[]}]}
}
function reservations(project,i){
 return project.links.flatMap(l=>l.from===i?[l.tx]:l.to===i?[l.rx]:[])
}
function reportFor(project){
 return {scope:'Illustrative GPIO and independent 5 V rail estimates. UART pin allocation only. No safety certification.',project,
 audits:project.circuits.map((c,i)=>({circuit:c.name,j1:j1Map(c),...audit(c,reservations(project,i))}))}
}
const encodeWorkspace=value=>JSON.stringify(value,(key,v)=>Number.isNaN(v)?{unknownNumber:true}:v)
const decodeWorkspace=text=>JSON.parse(text,(key,v)=>v?.unknownNumber===true?NaN:v)
if(typeof module!=='undefined')Object.assign(module.exports,{parsePorts,makeCircuit,initialWorkspace,reservations,reportFor,encodeWorkspace,decodeWorkspace})
