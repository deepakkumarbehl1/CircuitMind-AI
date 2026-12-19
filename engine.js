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
 if(names.length>512||names.some(n=>!/^([A-Z][A-Z0-9_]{0,13})$/.test(n))||new Set(names).size!==names.length)throw Error('Enter 1–512 unique signal labels, using letters, digits and underscores.')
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
 if(ports.length>512||parts.some(x=>!/^\d{1,4}$/.test(x))||new Set(ports).size!==ports.length)throw Error('Use 1–512 unique GPIO numbers between 0 and 9999.')
 return ports
}
function makeCircuit(name,board,ports,study){
 const circuit={name,...(board?{board,ports:[...(ports||[])]}:{}),...(study||{limit:NaN,budget:NaN,loads:[]})}
 if(!Array.isArray(circuit.loads))circuit.loads=[]
 return circuit
}
function initialWorkspace(study){
 const circuit=study
  ?makeCircuit('Main controller','ESP32-S3',standardPorts,study)
  :makeCircuit('Main',null,[],null)
 return {active:0,projects:[{name:study?'V4 rover':'Untitled project',current:0,circuits:[circuit],links:[]}]}
}
function reservations(project,i){
 return project.links.flatMap(l=>l.from===i?[l.tx]:l.to===i?[l.rx]:[])
}
const positive=n=>Number.isFinite(n)&&n>0
function verifyCircuit(project,i,c=project.circuits[i]){
 const result=audit(c,reservations(project,i))
 const checks=[]
 const finding=(type,msg)=>result.issues.push([type,msg])
 const check=(item,status,detail)=>checks.push({item,status,detail})
 const voltage=(path,high,limit)=>{
 if(!positive(high)||!positive(limit)){
 finding('Unknown',path+' requires a positive signal high and receiver limit.')
 check(path,'Incomplete','Enter both ratings before comparison.')
 }else{
 const detail=high+' V high / '+limit+' V maximum input'
 if(high>limit)finding('Critical',path+' exceeds the receiver limit. '+detail+'.')
 check(path,high>limit?'Exceeded':'Compared',detail)
 }
 }
 const buses=new Map()
 const board=j1Map(c)
 check(c.board,c.boardEvidence?'Provisional':board&&board.every(p=>p.position)?'Source-backed':'Illustrative',
 c.boardEvidence?'Selected PDF evidence requires review.':board?'J1 header positions only. Check reserved functions.':'GPIO capabilities have not been verified.')
 if(Number.isFinite(c.limit)&&!positive(c.limit))finding('Unknown','Controller input limit must be positive.')
 c.loads.forEach((l,j)=>{
 const label=l.name+' #'+(j+1)
 if(l.electricalProfile?.validation&&!l.electricalProfile.validation.valid)finding('Unverified',label+' has contradictory or implausible documented electrical evidence. Review validation findings before relying on this profile.')
 if(l.signals){
 check(label,'Provisional','PDF or manual labels. Signal direction and voltage are unknown.')
 if(l.evidence?.possibleDifferences?.length)finding('Review',label+' has differing source values for '+l.evidence.possibleDifferences.join(', ')+'. Check operating conditions.')
 return
 }
 if(l.volts===null){
 voltage(label+' · output',c.outputHigh,l.inputLimit)
 return
 }
 const ok=positive(l.volts)&&positive(c.limit)
 if(Number.isFinite(l.volts)&&l.volts<=0)finding('Unknown',label+' signal high must be positive.')
 check(label,ok?(l.volts>c.limit?'Exceeded':'Compared'):'Incomplete',ok?l.volts+' V high / '+c.limit+' V maximum input':'Input level comparison lacks valid ratings.')
 if(!l.bus)return
 const addresses=profiles[l.name]?.addresses||[]
 check(label+' · address',addresses.includes(l.addr)?'Source-backed':'Unverified','Supported options: '+addresses.join(', ')+'. Confirm the physical selection.')
 if(!Number.isInteger(l.pin)||!Number.isInteger(l.clock)||!positive(l.volts))return
 const key=l.pin+'/'+l.clock
 if(buses.has(key)&&buses.get(key)!==l.volts)finding('Review','I²C GPIO '+key+' has inconsistent bus highs of '+buses.get(key)+' V and '+l.volts+' V. Check pull-ups and bus segments.')
 else buses.set(key,l.volts)
 })
 for(const link of project.links.filter(l=>l.to===i)){
 const sender=project.circuits[link.from]
 voltage(sender.name+' TX '+link.tx+' → '+c.name+' RX '+link.rx,sender.outputHigh,c.limit)
 }
 const excluded=c.loads.filter(l=>l.signals||l.bus).length
 const valid=positive(c.budget)&&Number.isFinite(result.total)
 if(c.budget===0)finding('Unknown','Enter a positive rail capacity.')
 check('5 V current budget',!valid?'Incomplete':result.total>c.budget?'Exceeded':excluded?'Partial':'Calculated',
 (valid?Number((c.budget-result.total).toFixed(3))+' mA margin. ':'Missing ratings. ')+excluded+' loads excluded, plus controller, losses and transients.')
 return {...result,checks}
}
function planCorrections(project,i){
 const original=project.circuits[i],candidate=structuredClone(original)
 const before=verifyCircuit(project,i),changes=[]
 const reserved=reservations(project,i)
 const occupied=new Set([...reserved,...original.loads.flatMap(signalPins)])
 const originalPorts=original.ports||[],candidatePorts=candidate.ports||[]
 const available=originalPorts.filter(n=>!occupied.has(n))
 const taken=new Set([...reserved,...original.loads.filter(l=>l.bus).flatMap(signalPins)])
 const addresses=new Map()
 for(const [j,l] of candidate.loads.entries()){
 const label=l.name+' #'+(j+1)
 if(l.bus){
 if(!candidatePorts.includes(l.pin)||!candidatePorts.includes(l.clock)||l.pin===l.clock)continue
 const key=l.pin+'/'+l.clock
 if(!addresses.has(key))addresses.set(key,new Set())
 const used=addresses.get(key)
 if(used.has(l.addr)){
 const replacement=profiles[l.name]?.addresses.find(a=>!candidate.loads.some(p=>p.bus&&p.pin===l.pin&&p.clock===l.clock&&p.addr===a))
 if(replacement){
 changes.push(label+' · I²C address '+l.addr+' → '+replacement+' (requires a matching hardware setting)')
 l.addr=replacement
 }
 }
 used.add(l.addr)
 continue
 }
 for(const s of l.signals||[l]){
 if((!candidatePorts.includes(s.pin)||taken.has(s.pin))&&available.length){
 const replacement=available.shift()
 changes.push(label+(l.signals?' '+s.name:'')+' · '+(Number.isInteger(s.pin)?'GPIO '+s.pin:'Unassigned')+' → GPIO '+replacement)
 s.pin=replacement
 }
 taken.add(s.pin)
 }
 }
 const after=verifyCircuit(project,i,candidate)
 if(after.issues.length>=before.issues.length)return {before,after:before,changes:[],candidate:null}
 return {before,after,changes,candidate}
}
// Version 1. Inputs are owner observations, never manufacturer verification.
function walkRequirements(roots,max=512){
 const found=new Map(),stack=new Set(),warnings=new Set()
 function visit(node,depth){
  if(stack.has(node.id)){warnings.add('Cycle at '+node.id);return}
  if(depth>12){warnings.add('Depth limit reached');return}
  if(found.has(node.id)){
   if(found.get(node.id).state!==node.state)warnings.add('Conflicting evidence for '+node.id)
   return
  }
  if(found.size>=max){warnings.add('Requirement limit reached');return}
  const {children=[],...entry}=node
  found.set(node.id,{...entry,requires:children.map(c=>c.id)})
  stack.add(node.id)
  for(const child of children)visit(child,depth+1)
  stack.delete(node.id)
 }
 roots.forEach(n=>visit(n,0))
 return {version:1,requirements:[...found.values()],warnings:[...warnings]}
}
function dependencies(c,audit,linked){
 const roots=[]
 const need=(id,state,detail,children=[])=>({id,state:state||'Unknown',detail,children})
 const status=v=>v==='present'?'Reported present':v==='missing'?'Missing':'Unknown'
 if(c.loads.length||linked)roots.push(need('reference',status(c.ground),'Check return paths for non-isolated signals. Review intentional isolation separately.'))
 if(c.loads.length){
 const excess=audit.issues.some(([k])=>k==='Over budget')
 const upstream=need('upstream',null,'Check input range, available power and thermal limits against the selected converter.')
 const supply=need('supply',excess?'Insufficient':null,'Verify the source including controller and peak loads.',c.converter==='present'?[upstream]:[])
 roots.push(need('rail',excess?'Over budget':null,'Check shared 5 V capacity and voltage under load.',[supply]))
 }
 c.loads.forEach((l,i)=>{
 const label=l.name+' #'+(i+1)
 if(l.signals)roots.push(need('symbol-'+i,null,label+' needs direction, supply and pin evidence.'))
 if(l.bus)roots.push(need('bus-'+i,status(l.pullups),label+' · Check combined pull-ups and bus voltage before adding parts.'))
 if(l.motor==='present')roots.push(need('motor-'+i,positive(l.stall)?'Driver review':'Unknown',label+(positive(l.stall)?' · Compare '+l.stall+' mA stall with the documented driver limits.':' · Stall current unavailable. Driver compatibility unresolved.')))
 if(!l.signals&&positive(l.volts)&&positive(c.limit)&&l.volts>c.limit){
 roots.push(need('signal-'+i,'Incompatible',label+' · Review the modeled high at the receiver.',[
 need('translation-'+i,'Required',l.bus?'Verify bidirectional translation or change the bus voltage.':'Review level translation or a compatible signal source.',[
 need('translator-supply-'+i,null,'If using a powered translator, check its supply domains and input thresholds.')])]))
 }
 })
 return walkRequirements(roots)
}
if(typeof module!=='undefined')Object.assign(module.exports,{dependencies,walkRequirements})
function reportFor(project){
 return {scope:'GPIO allocation, high-level overvoltage comparisons and partial 5 V estimates. No physical verification or safety certification.',project,
 audits:project.circuits.map((c,i)=>{
 const result=verifyCircuit(project,i)
 return {circuit:c.name,j1:j1Map(c),...result,scan:dependencies(c,result,reservations(project,i).length)}
 })}
}
if(typeof module!=='undefined')Object.assign(module.exports,{verifyCircuit,planCorrections})
const encodeWorkspace=value=>JSON.stringify(value,(key,v)=>Number.isNaN(v)?{unknownNumber:true}:v)
const decodeWorkspace=text=>JSON.parse(text,(key,v)=>v?.unknownNumber===true?NaN:v)
if(typeof module!=='undefined')Object.assign(module.exports,{parsePorts,makeCircuit,initialWorkspace,reservations,reportFor,encodeWorkspace,decodeWorkspace})
