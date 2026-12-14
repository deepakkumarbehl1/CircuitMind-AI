const $=id=>document.getElementById(id)
let workspace=initialWorkspace(),storageOK=true
try{
 if(localStorage.cmWorkspace)workspace=decodeWorkspace(localStorage.cmWorkspace)
 else if(localStorage.cmStudy)workspace=initialWorkspace(JSON.parse(localStorage.cmStudy,(k,v)=>v==='unknown'?NaN:v))
}catch{storageOK=false}
let project=workspace.projects[workspace.active],d=project.circuits[project.current],idx=0,version=0
const currentAudit=()=>verifyCircuit(project,project.current,d)
function reviewLine(parent,title,detail){
 const line=document.createElement('div'),head=document.createElement('b'),body=document.createElement('small')
 head.textContent=title;body.textContent=detail;line.append(head,body);$(parent).append(line)
}
$('reviewChanges').onclick=()=>{
 const revision=version
 const {before,after,candidate,changes}=planCorrections(project,project.current)
 $('delta').textContent=d.name+' · Findings '+before.issues.length+' → '+after.issues.length
 $('proposed').replaceChildren();$('remaining').replaceChildren()
 if(!candidate)$('proposed').textContent='No automatic change would reduce findings. Review missing ratings, hardware limits and available pins manually.'
 changes.forEach((change,i)=>reviewLine('proposed','Change '+(i+1),change))
 for(const [type,msg] of after.issues)reviewLine('remaining',type,msg)
 if(!after.issues.length)$('remaining').textContent='No remaining findings within modeled checks.'
 $('applyFix').disabled=!candidate
 $('applyFix').onclick=()=>{
 $('corrections').close()
 if(!candidate||revision!==version){$('reviewNote').textContent='Design changed. Preview again.';return}
 remember();d=candidate;edit()
 $('reviewNote').textContent='Changes applied: '+changes.length+'. Remaining findings: '+currentAudit().issues.length+'. Use Undo to restore.'
 }
 $('corrections').showModal()
}
$('cancelFix').onclick=()=>$('corrections').close()
function field(parent,obj,key,title){
 const label=document.createElement('label'),input=document.createElement('input')
 label.textContent=title
 input.type='number';input.min=0;input.step='any';input.value=Number.isFinite(obj[key])?obj[key]:''
 input.oninput=()=>{remember();obj[key]=input.valueAsNumber;draw()}
 label.append(input);$(parent).append(label)
}
function observation(parent,obj,key,title,yes,no){
 const label=document.createElement('label'),select=document.createElement('select')
 label.textContent=title
 for(const [value,text] of [['','Unknown'],['present',yes],['missing',no]])select.add(new Option(text,value))
 select.value=obj[key]||''
 select.onchange=()=>{remember();obj[key]=select.value;edit()}
 label.append(select);$(parent).append(label)
}
function edit(){
 $('pick').replaceChildren(...d.loads.map((l,i)=>new Option(l.name+' #'+(i+1),i)))
 $('pick').selectedIndex=idx
 const l=d.loads[idx]
 $('fields').replaceChildren();$('rail').replaceChildren()
 $('source').replaceChildren()
 if(!l){
 $('source').textContent='Empty circuit · Use Components or Circuit Architect to add your first part.'
 }else if(l.signals){
 for(const signal of l.signals)field('fields',signal,'pin',signal.name+' GPIO')
 const evidence=document.createElement('button')
 evidence.textContent='Review source · '+l.evidence.rows.length+' lines'
 evidence.onclick=()=>showEvidence(l.evidence)
 $('source').append(evidence)
 }else if(l.bus){
 field('fields',l,'pin','SDA GPIO')
 field('fields',l,'clock','SCL GPIO')
 field('fields',l,'volts','Bus high (V)')
 const sel=document.createElement('select'),a=document.createElement('a')
 sel.setAttribute('aria-label','I²C address')
 for(const addr of profiles[l.name].addresses)sel.add(new Option(addr,addr))
 sel.value=l.addr
 sel.onchange=()=>{remember();l.addr=sel.value;draw()}
 a.href='https://learn.adafruit.com/'+profiles[l.name].guide+'/pinouts'
 a.target='_blank';a.rel='noopener';a.textContent='Adafruit pinout ↗'
 $('source').append('Address ',sel,' ',a,' · Verify hardware address and pull-ups. Supply and ground omitted.')
 }else{
 field('fields',l,'pin','GPIO')
 if(l.volts!==null)field('fields',l,'volts','Signal in (V)')
 else field('fields',l,'inputLimit','Receiver max (V)')
 field('fields',l,'count','Units');field('fields',l,'ma','mA per unit')
 }
 observation('rail',d,'ground','Non-isolated signal returns','All confirmed by user','Missing reference')
 observation('rail',d,'converter','Rail uses converter','Yes','No')
 if(l?.bus)observation('fields',l,'pullups','Suitable bus pull-ups','Present','Missing')
 if(l&&!l.bus&&!l.signals){
 observation('fields',l,'motor','Motor subsystem','Yes','No')
 if(l.motor==='present')field('fields',l,'stall','Stall current (mA)')
 }
 field('rail',d,'limit','GPIO input limit (V)');field('rail',d,'budget','Rail capacity (mA)')
 field('rail',d,'outputHigh','Controller output high (V)')
 $('remove').disabled=$('pick').disabled=!l
 draw()
}
function draw(){
 $('apply').hidden=true;$('proposal').textContent='';version++;dashboard();$('reply').textContent=''
 project.circuits[project.current]=d
 refreshWorkspace()
 try{if(!storageOK)throw Error();localStorage.cmWorkspace=encodeWorkspace(workspace);$('status').textContent='● Saved locally'}catch{$('status').textContent='Session only'}
 const {issues,total,checks}=currentAudit()
 $('reviewNote').textContent=''
 $('checks').replaceChildren()
 for(const check of checks)reviewLine('checks',check.item+' · '+check.status,check.detail)
 const critical=issues.filter(([k])=>k==='Critical').length
 const open=issues.filter(([k])=>['Unknown','Unverified','Review'].includes(k)).length
 $('checkStatus').textContent='Critical '+critical+' · Missing evidence '+open+' · Other '+(issues.length-critical-open)
 $('num').textContent=issues.length+' findings'
 $('findings').replaceChildren()
 for(const [type,msg] of issues){
 const el=document.createElement('div'),p=document.createElement('p')
 el.className='issue '+type;el.textContent=type;p.textContent=msg;el.append(p);$('findings').append(el)
 }
 if(!issues.length)$('findings').textContent='No conflicts found in modeled signals.'
 $('power').textContent=(Number.isFinite(total)?+total.toFixed(3):'?')+' mA listed / '+(Number.isFinite(d.budget)?d.budget:'?')+' mA available'
 $('gauge').value=d.budget>0&&Number.isFinite(total)?Math.min(total/d.budget,1):0
 renderCanvas()
}
$('pick').onchange=e=>{idx=e.target.selectedIndex;edit()}
$('add').onclick=()=>{go('Studio');$('library').open=true;$('filter').focus()}
$('remove').onclick=()=>{remember();d.loads.splice(idx,1);idx=0;edit()}

$('exportBtn').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(reportFor(project),null,2)],{type:'application/json'}))
 a.download='circuitmind-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function local(path,body){
 const res=await fetch('http://localhost:11434/api/'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)})
 if(!res.ok)throw Error()
 return res.json()
}
$('scan').onclick=async()=>{
 try{
 const names=(await local('tags')).models.map(m=>m.name).filter(n=>!n.includes('cloud'))
 if(!names.length)throw Error()
 $('models').replaceChildren(...names.map(n=>new Option(n,n)))
 $('models').hidden=$('ask').hidden=false;$('reply').textContent=''
 }catch{$('reply').textContent='No local model available. Run Ollama with a downloaded model and open this app via localhost. The audit works independently.'}
}
$('ask').onclick=async()=>{
 const v=version;$('ask').disabled=true;$('reply').textContent='Thinking locally…'
 try{
 const r=await local('chat',{model:$('models').value,stream:false,messages:[{role:'user',content:'Explain these audit findings briefly for a student. Flag uncertainty. Do not certify safety. '+JSON.stringify(currentAudit().issues)}]})
 if(v===version)$('reply').textContent='AI explanation · verify independently\n'+r.message.content
 }catch{if(v===version)$('reply').textContent='Model unavailable or timed out.'}
 finally{$('ask').disabled=false}
}

const icons={Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',Studio:'M5 5h14v14H5z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3M9 9h6v6H9z',Power:'M14 2L4 14h7l-1 8 10-12h-7z',Tutor:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z',Issues:'M12 3L2 21h20z M12 9v5m0 2v1',Pins:'M3 6h18M3 12h18M3 18h18M7 3v6m9 0v6m-7 0v6'}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
icons.Firmware='M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21'
const pages=['Overview','Studio','Firmware','Power','Tutor']
$('nav').innerHTML='<strong>⌘</strong>'+pages.map(k=>'<button aria-label="'+k+'" data-go="'+k+'">'+icon(k)+'<span>'+k+'</span></button>').join('')
function go(k){
 if(!pages.includes(k))k='Overview'
 for(const page of pages)$(page).hidden=k!==page
 for(const btn of $('nav').querySelectorAll('button'))btn.classList.toggle('active',btn.dataset.go===k)
 $('title').textContent=k==='Studio'?'Circuit Studio':k==='Tutor'?'AI tutor':k
 if(k==='Firmware'){openEditor();$('title').textContent='Firmware Studio'}
 document.title='CircuitMind AI · '+k
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{const target=e.target.closest('[data-go]');if(target)go(target.dataset.go)})
const fmt=n=>Number.isFinite(n)?String(+n.toFixed(2)):'?'
function rows(){
 $('list').replaceChildren();$('breakdown').replaceChildren()
 d.loads.forEach((l,i)=>{
 const pin=l.signals?l.signals.map(s=>s.name+' GPIO '+fmt(s.pin)).join(' / '):l.bus?'SDA '+fmt(l.pin)+' / SCL '+fmt(l.clock):'GPIO '+fmt(l.pin)
 const line=l.signals?l.name+' · excluded':l.name+' · '+fmt(l.count)+' × '+fmt(l.ma)+' mA'
 for(const id of ['list','breakdown']){
 if(id==='list'&&!(l.name+' '+pin).toLowerCase().includes($('search').value.trim().toLowerCase()))continue
 const btn=document.createElement('button')
 for(const t of [id==='list'?l.name:line,pin,l.signals?'Excluded':fmt(l.count*l.ma)+' mA','↗']){
 const span=document.createElement('span');span.textContent=t;btn.append(span)
 }
 btn.onclick=()=>{idx=i;edit();go('Studio')}
 $(id).append(btn)
 }
 })
 if(!$('list').children.length)$('list').textContent='No matching loads.'
}
$('search').oninput=rows
function dashboard(){
 const {issues,total}=currentAudit(),pct=d.budget>0?total*100/d.budget:NaN
 $('ring').style.setProperty('--usage',(Number.isFinite(pct)?Math.min(100,pct):0)+'%')
 $('percent').textContent=fmt(Math.round(pct))+'%'
 $('legend').innerHTML='<b>'+fmt(total)+' mA</b> listed<br>'+fmt(d.budget)+' mA capacity<br>'+fmt(d.budget-total)+' mA margin'
 $('tiles').innerHTML=[['Studio','Loads',d.loads.length],['Pins','Unique pins',new Set(d.loads.flatMap(signalPins).filter(n=>Number.isInteger(n)&&n>=0)).size,'Studio'],['Issues','Findings',issues.length,'Studio'],['Power','Listed power',fmt(total/200)+' W'],['Power','Rail limit',fmt(d.budget/1000)+' A'],['Tutor','AI tutor','Open ↗']].map(([k,label,val,page])=>'<button data-go="'+(page||k)+'">'+icon(k)+'<strong>'+val+'</strong>'+label+'</button>').join('')
 $('math').textContent=(d.loads.filter(l=>!l.bus&&!l.signals).map(l=>fmt(l.count)+' × '+fmt(l.ma)).join(' + ')||'0')+' = '+fmt(total)+' mA. At 5 V this is '+fmt(total/200)+' W.'
 $('preview').textContent=JSON.stringify({railV:5,limitV:d.limit,budgetMA:d.budget,totalMA:total,findings:issues.map(x=>x[0]),loads:d.loads.map(({pin,volts,count,ma,bus,clock,addr,signals})=>signals?{mappedPins:signals.map(s=>s.pin),excludedFromRail:true}:bus?{pin,clock,addr,volts,excludedFromRail:true}:{pin,direction:volts===null?'output':'input',volts,count,ma})},null,1)
 $('result').textContent=''
 rows()
}
for(const id of ['cloud','quota'])$(id).onclick=async()=>{
 const v=version
 if(location.origin!=='http://127.0.0.1:4178'){$('result').textContent='Start the local server using Setup & privacy above.';return}
 $('cloud').disabled=$('quota').disabled=true
 $('result').textContent='Contacting OpenRouter…'
 try{
 const r=await fetch(id==='cloud'?'/explain':'/quota',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(id==='cloud'?{summary:$('preview').textContent}:{})})
 const data=await r.json()
 if(v===version)$('result').textContent=data.error||(id==='quota'?data.remaining+' of '+data.limit+' daily free requests remaining.':data.model+' · AI explanation\n'+data.text)
 }catch{if(v===version)$('result').textContent='Service unavailable. Offline analysis is still active.'}
 finally{$('cloud').disabled=$('quota').disabled=false}
}
const past=[],future=[]
function snapshot(){return structuredClone({d,idx})}
function remember(state=snapshot()){
 past.push(state)
 if(past.length>80)past.shift()
 future.length=0
}
function travel(from,to){
 if(!from.length)return
 to.push(snapshot())
 const state=from.pop()
 d=state.d;idx=state.idx;edit()
}
$('undo').onclick=()=>travel(past,future)
$('redo').onclick=()=>travel(future,past)
$('detach').onclick=()=>{remember();if(d.loads[idx].signals)d.loads[idx].signals.forEach(s=>s.pin=NaN);else d.loads[idx].pin=NaN;if(d.loads[idx].bus)d.loads[idx].clock=NaN;edit()}
document.addEventListener('keydown',e=>{
 if($('Studio').hidden||e.target.matches('input,select')||!(e.ctrlKey||e.metaKey))return
 const key=e.key.toLowerCase()
 if(['z','y'].includes(key)){e.preventDefault();$(key==='y'||e.shiftKey?'redo':'undo').click()}
})
const catalog=['Sonar echo','PIR sensor','Push button','Limit switch','Hall sensor','IR receiver','Light sensor','Tilt switch','Encoder A','Reed switch','Pulse sensor','Touch sensor','LED chain','Servo signal','Buzzer input','Relay input','PWM dimmer','Status LED',...Object.keys(profiles)]
const map=$('map')
const view={x:0,y:0,w:760,h:430}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function point(e){
 const svg=map.querySelector('svg')
 return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
}
function insert(i,p){
 if(!catalog[i])return
 remember()
 idx=d.loads.length
 d.loads.push({...(i>=18?sensor(catalog[i]):{name:catalog[i],count:1,ma:NaN,pin:NaN,volts:i>=12?null:NaN}),...(p?{x:p.x-88,y:p.y-40}:nextSlot(d.loads.map(coords)))})
 edit()
 if(!p)fit(); $('map').scrollIntoView({block:'nearest'})
}
function addCustom(p){
 remember()
 idx=d.loads.length
 d.loads.push({name:p.name,custom:true,source:p.url,pin:NaN,volts:p.role===2?NaN:null,ma:NaN,count:1,...nextSlot(d.loads.map(coords))})
 edit();fit();$('library').open=false;$('map').scrollIntoView({block:'nearest'})
}
function library(){
 $('parts').replaceChildren()
 catalog.forEach((name,i)=>{
 if(!['','built'].includes($('vendor').value)||!matchesPart(name,$('filter').value))return
 const btn=document.createElement('button')
 btn.textContent=(i>=18?'I²C · ':i<12?'← ':'→ ')+name
 btn.draggable=true
 btn.ondragstart=e=>e.dataTransfer.setData('application/x-circuit',String(i))
 btn.onclick=()=>insert(i)
 $('parts').append(btn)
 })
 discover()
}
$('filter').oninput=library
map.ondragover=e=>e.preventDefault()
map.ondrop=e=>{
 e.preventDefault()
 const value=e.dataTransfer.getData('application/x-circuit')
 if(value!=='')insert(Number(value),point(e))
}
const coords=(l,i)=>({x:l.x??515,y:l.y??35+i*130,height:l.signals?42+28*l.signals.length:92})
function addReviewedSymbol(evidence,names,board){
 if(board){
 let name=evidence.name
 for(let n=2;project.circuits.some(c=>c.name===name);n++)name=evidence.name+' '+n
 const circuit=makeCircuit(name,evidence.name,names)
 circuit.boardEvidence=evidence
 project.current=project.circuits.push(circuit)-1
 commitView()
 }else{
 remember()
 idx=d.loads.length
 const signals=names.map(name=>({name,pin:NaN}))
 const point=nextSlot(d.loads.map(coords),42+28*signals.length)
 d.loads.push({name:evidence.name,signals,evidence,...point})
 edit();fit()
 }
}
function fit(){
 const points=d.loads.map(coords)
 const x=Math.min(0,...points.map(p=>p.x-25)),y=Math.min(0,...points.map(p=>p.y-25))
 const w=Math.max(760,...points.map(p=>p.x+210))-x,h=Math.max(430,130+d.ports.length*30,...points.map(p=>p.y+p.height+23))-y
 const scale=Math.max(w/760,h/430)
 Object.assign(view,{x,y,w:760*scale,h:430*scale})
 renderCanvas()
}
$('fit').onclick=fit
function zoom(f){
 if(view.w*f<260||view.w*f>40000)return
 view.x+=view.w*(1-f)/2;view.y+=view.h*(1-f)/2;view.w*=f;view.h*=f
 renderCanvas()
}
$('plus').onclick=()=>zoom(.8)
$('minus').onclick=()=>zoom(1.25)
let pins=d.ports
const pinY=i=>80+30*i
let gesture=null
function route(x,y,u,v){
 const bend=Math.max(50,Math.abs(u-x)*.5)
 return 'M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(u-bend)+' '+v+' '+u+' '+v
}
function renderCanvas(){
 pins=d.ports
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 $('detach').disabled=!d.loads[idx]||!signalPins(d.loads[idx]).some(Number.isInteger)
 $('hint').textContent='Drag a GPIO to a signal socket or back. Drag the grid to pan. Example pins only.'
 const active=d.loads[idx]?signalPins(d.loads[idx]):[]
 const port=(x,y,attr,c)=>'<circle '+attr+' cx="'+x+'" cy="'+y+'" r="10" fill="#191628" stroke="'+c+'" stroke-width="4"/>'
 const board='<rect x="35" y="22" width="208" height="'+Math.max(388,80+30*pins.length)+'" rx="16" fill="#16383b" stroke="#4f938c" stroke-width="2"/><text x="56" y="54" font-size="16" id="boardText"></text><rect x="56" y="84" width="92" height="125" rx="6" fill="#b4c2bf"/><path d="M66 122V98h12v18h12V98h12v18h12V98h12v24" stroke="#58605e" stroke-width="4" fill="none"/><text x="71" y="172" fill="#354642">CONTROL</text><rect x="73" y="241" width="54" height="54" rx="5" fill="#101a22"/><rect x="77" y="363" width="58" height="46" rx="6" fill="#acbabe"/>'+
 pins.map((n,i)=>'<rect x="166" y="'+(pinY(i)-6)+'" width="9" height="12" fill="#eac47a"/><text x="209" y="'+(pinY(i)+5)+'" text-anchor="end">'+n+'</text>'+port(243,pinY(i),'data-pin="'+n+'"',active.includes(n)?'#ff91b2':'#93e8db')).join('')
 let wires='',blocks=''
 d.loads.forEach((l,i)=>{
 const {x,y}=coords(l,i),slot=pins.indexOf(l.pin)
 const c=i===idx?'#ff91b2':'#84e1d9'
 if(l.signals){
 const lines=l.signals.map((s,j)=>{
 const k=pins.indexOf(s.pin),dy=43+28*j
 if(k>=0)wires+='<path d="'+route(243,pinY(k),x,y+dy)+'" stroke="'+c+'" stroke-width="3" fill="none"/>'
 return port(0,dy,'data-socket="'+i+'" data-role="'+j+'"',k<0?'#ffca75':c)+'<text class="signalLabel" x="16" y="'+(dy+4)+'" font-size="12" fill="'+c+'"></text>'
 }).join('')
 blocks+='<g transform="translate('+x+' '+y+')" data-load="'+i+'"><rect width="182" height="'+coords(l,i).height+'" rx="10" fill="#392439" stroke="'+c+'" stroke-width="2"/><text class="name" x="16" y="21"></text>'+lines+'</g>'
 return
 }
 if(l.bus){
 const lines=[l.pin,l.clock].map((n,j)=>{
 const k=pins.indexOf(n),dy=41+j*30,color=j?'#ffca75':c
 if(k>=0)wires+='<path d="'+route(243,pinY(k),x,y+dy)+'" stroke="'+color+'" stroke-width="3" fill="none"/>'
 return port(0,dy,'data-socket="'+i+'" data-role="'+(j?'clock':'pin')+'"',color)+'<text x="17" y="'+(dy+5)+'" fill="'+color+'">'+(j?'SCL':'SDA')+' · '+(k>=0?n:Number.isInteger(n)?'off map':'—')+'</text>'
 }).join('')
 blocks+='<g transform="translate('+x+' '+y+')" data-load="'+i+'"><rect width="182" height="92" rx="12" fill="#18394a" stroke="'+c+'" stroke-width="2"/><text class="name" x="16" y="21"></text><rect x="121" y="30" width="39" height="30" rx="4" fill="#111e28" stroke="#c6a06a"/><text x="120" y="80">'+(profiles[l.name]?.addresses.includes(l.addr)?l.addr:'?')+'</text>'+lines+'</g>'
 return
 }
 if(slot>=0)wires+='<path d="'+route(243,pinY(slot),x,y+43)+'" stroke="'+c+'" stroke-width="3" fill="none"/>'
 blocks+='<g transform="translate('+x+' '+y+')" data-load="'+i+'"><rect width="182" height="86" rx="12" fill="#2f2439" stroke="'+c+'" stroke-width="2"/><text x="19" y="25" font-size="16" class="name"></text><text x="19" y="49" fill="'+c+'">'+(l.volts===null?'OUT':'IN')+' · '+(slot>=0?'GPIO '+l.pin:Number.isInteger(l.pin)?'off map':'unwired')+'</text><text x="19" y="71" fill="#dbcbd5">'+fmt(l.count*l.ma)+' mA</text>'+port(0,43,'data-socket="'+i+'"',c)+'</g>'
 })
 map.innerHTML='<svg viewBox="'+[view.x,view.y,view.w,view.h].join(' ')+'" fill="#fff" font-family="monospace" font-size="14">'+wires+board+blocks+'<path id="ghost" fill="none" stroke="#fff" stroke-width="3" pointer-events="none"/></svg>'
 $('boardText').textContent=d.board.length>17?d.board.slice(0,16)+'…':d.board
 map.querySelectorAll('.signalLabel').forEach(el=>{
 const signal=d.loads[Number(el.parentNode.dataset.load)].signals[Number(el.previousElementSibling.dataset.role)]
 el.textContent=signal.name+' · '+(pins.includes(signal.pin)?signal.pin:Number.isInteger(signal.pin)?'off':'—')
 })
 map.querySelectorAll('.name').forEach((el,i)=>el.textContent=d.loads[i].name.length>15?d.loads[i].name.slice(0,14)+'…':d.loads[i].name)
}

map.onpointerdown=e=>{
 if(gesture||e.button!==0)return
 const p=point(e),t=e.target
 map.setPointerCapture(e.pointerId)
 const g=gesture={id:e.pointerId,p,start:{...view},state:snapshot()}
 if(t.hasAttribute('data-pin'))g.pin=Number(t.dataset.pin)
 else if(t.hasAttribute('data-socket')){g.socket=Number(t.dataset.socket);g.role=t.dataset.role}
 else if(t.closest('[data-load]')){
 idx=g.load=Number(t.closest('[data-load]').dataset.load)
 g.origin=coords(d.loads[idx],idx)
 renderCanvas()
 }
}
map.onpointermove=e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 const p=point(e)
 if(g.pin!==undefined||g.socket!==undefined){
 $('ghost').setAttribute('d',route(g.p.x,g.p.y,p.x,p.y))
 }else if(g.load!==undefined){
 const l=d.loads[g.load]
 l.x=Math.round(g.origin.x+p.x-g.p.x)
 l.y=Math.round(g.origin.y+p.y-g.p.y)
 g.moved=true;renderCanvas()
 }else{
 view.x+=g.p.x-p.x;view.y+=g.p.y-p.y;renderCanvas()
 }
}
map.onpointerup=e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 gesture=null
 const t=document.elementFromPoint(e.clientX,e.clientY)
 const pin=g.pin??Number(t?.dataset.pin),socket=g.socket??Number(t?.dataset.socket)
 if((g.pin!==undefined||g.socket!==undefined)&&pins.includes(pin)&&d.loads[socket]){
 remember(g.state);idx=socket
 const role=g.role??t?.dataset.role
 if(d.loads[idx].signals)d.loads[idx].signals[Number(role)].pin=pin
 else d.loads[idx][role==='clock'?'clock':'pin']=pin
 }else if(g.moved)remember(g.state)
 edit()
}
map.onpointercancel=()=>{
 if(!gesture)return
 d=gesture.state.d;idx=gesture.state.idx;gesture=null;edit()
}
let draftParts=[]
$('brief').oninput=()=>{$('apply').hidden=true;$('proposal').textContent=''}
async function generate(ai){
 const v=version,text=$('brief').value
 $('apply').hidden=true
 $('aiDraft').disabled=$('draft').disabled=true
 $('proposal').textContent='Preparing draft…'
 try{
 let names=plan(text)
 if(ai){
 if(!$('models').value)throw Error('Open Tutor → Find models and select a local Ollama model first.')
 const r=await local('chat',{model:$('models').value,stream:false,format:'json',messages:[{role:'system',content:'Return JSON {"parts":[]} with one string per requested sensor. Only BME280 and SHT31-D are supported. Use empty parts for unsupported requests.'},{role:'user',content:text}]})
 names=JSON.parse(r.message.content).parts
 }
 if(v!==version||text!==$('brief').value)return
 draftParts=propose(d,names,reservations(project,project.current))
 $('proposal').textContent=draftParts.map(l=>l.name+' '+l.addr).join(' · ')+' — SDA '+draftParts[0].pin+', SCL '+draftParts[0].clock+'. Example pins only. Verify address selection, board compatibility and bus voltage.'
 $('apply').hidden=false
 }catch(e){$('proposal').textContent=ai&&!e.message.startsWith('Open Tutor')?'No valid AI proposal. Try Draft offline.':e.message}
 finally{$('aiDraft').disabled=$('draft').disabled=false}
}
$('draft').onclick=()=>generate(false)
$('aiDraft').onclick=()=>generate(true)
$('apply').onclick=()=>{
 remember();idx=d.loads.length
 for(const part of draftParts)d.loads.push({...part,...nextSlot(d.loads.map(coords))})
 $('architect').open=false;edit();fit()
}
const boards=[evBoard,'ESP32-S3','ESP32-P4','RP2040','RP2350','Arduino Uno','STM32','Custom']
for(const model of boards)$('boardChoice').add(new Option(model,model))
let mode
function showManager(kind){
 mode=kind
 const create=mode==='project',settings=mode==='settings'
 $('formTitle').textContent=create?'New project':settings?'Project & circuit settings':'Add a circuit'
 $('projectLabel').hidden=mode==='circuit'
 $('starterLabel').hidden=!create
 $('starter').value='blank'
 $('projectName').value=create?'':project.name
 $('projectName').required=mode!=='circuit'
 $('circuitName').value=settings?d.name:create?'Main':'Circuit '+(project.circuits.length+1)
 $('boardChoice').value=settings?(boards.includes(d.board)?d.board:'Custom'):'ESP32-S3'
 $('customName').value=settings?d.board:''
 $('boardChoice').onchange()
 if(settings)$('pinList').value=d.ports.join(', ')
 $('starter').onchange()
 $('formError').textContent=''
 $('manager').showModal()
}
$('newProject').onclick=()=>showManager('project')
$('newCircuit').onclick=()=>showManager('circuit')
$('settings').onclick=()=>showManager('settings')
$('dismiss').onclick=()=>$('manager').close()
$('boardChoice').onchange=()=>{
 const model=$('boardChoice').value
 $('customLabel').hidden=model!=='Custom'
 $('pinList').value=(model===evBoard||model==='ESP32-P4'?[2,3,4,5,6,8,20,21,22,23]:model==='Arduino Uno'?[18,19,2,3,4,5,6,7,8,9]:model.startsWith('RP')?[4,5,8,9,12,13,16,17,20,21]:standardPorts).join(', ')
}
$('starter').onchange=()=>{
 const sample=$('starter').value==='demo'
 $('boardChoice').disabled=$('pinList').disabled=sample
 if(sample){$('boardChoice').value='ESP32-S3';$('boardChoice').onchange()}
}
function commitView(){
 past.length=future.length=0
 idx=0;gesture=null
 d=project.circuits[project.current]
 $('brief').oninput();$('search').value=''
 $('system').open=false;$('architect').open=false;$('library').open=false
 $('sheets').open=false;$('filter').value='';$('vendor').value='';$('partForm').hidden=true
 library();edit();fit();go('Studio')
}
function selectCircuit(i){
 project.current=i;commitView()
}
$('projectPick').onchange=()=>{
 workspace.active=$('projectPick').selectedIndex
 project=workspace.projects[workspace.active]
 commitView()
}
$('projectForm').onsubmit=e=>{
 e.preventDefault()
 try{
 const title=$('projectName').value.trim(),name=$('circuitName').value.trim()
 const board=$('boardChoice').value==='Custom'?$('customName').value.trim():$('boardChoice').value
 const ports=parsePorts($('pinList').value)
 if(!name||!board||!title)throw Error('Enter names for the project, circuit and controller.')
 const same=(a,b)=>a.toLowerCase()===b.toLowerCase()
 if(workspace.projects.some(p=>(mode==='project'||p!==project)&&same(p.name,title)))throw Error('Use a distinct project name.')
 if(mode!=='project'&&project.circuits.some(c=>(mode!=='settings'||c!==d)&&same(c.name,name)))throw Error('Use a distinct circuit name.')
 if(mode==='settings'){
 if(d.board!==board)delete d.boardEvidence
 project.name=title;Object.assign(d,{name,board,ports})
 }else{
 const c=makeCircuit(name,board,ports,$('starter').value==='demo'?demo():null)
 if(mode==='project'){
 project={name:title,current:0,links:[],circuits:[c]}
 workspace.active=workspace.projects.push(project)-1
 }else project.current=project.circuits.push(c)-1
 }
 $('manager').close();commitView()
 }catch(err){$('formError').textContent=err.message}
}
function connectionPins(select,field){
 const circuit=project.circuits[Number($(select).value)]
 $(field).replaceChildren(...circuit.ports.map(n=>new Option(n,n)))
 $('connect').disabled=$('sender').value===$('receiver').value
}
$('sender').onchange=()=>connectionPins('sender','tx')
$('receiver').onchange=()=>connectionPins('receiver','rx')
$('linkForm').onsubmit=e=>{
 e.preventDefault()
 const link={from:Number($('sender').value),to:Number($('receiver').value),tx:Number($('tx').value),rx:Number($('rx').value)}
 if(link.from!==link.to&&!project.links.some(l=>JSON.stringify(l)===JSON.stringify(link))){
 project.links.push(link);draw()
 }
}
function refreshWorkspace(){
 $('breadcrumb').textContent=d.name+' / '+d.board+' · '+(d.boardEvidence?'Provisional map':d.board===evBoard?'J1 subset':'Illustrative GPIO map')
 if(d.boardEvidence){
 const b=document.createElement('button');b.textContent='Controller evidence'
 b.onclick=()=>{go('Studio');showEvidence(d.boardEvidence)}
 $('breadcrumb').append(' ',b)
 }
 if(j1Map(d)){
 const a=document.createElement('a')
 a.href='https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html'
 a.textContent='Espressif J1 pinout ↗';a.target='_blank';a.rel='noopener'
 $('breadcrumb').append(' ',a)
 const positions=document.createElement('div')
 positions.textContent=j1Map(d).map(({gpio,position})=>'GPIO'+gpio+' → J1 '+(position??'unconfirmed')).join(' · ')
 $('breadcrumb').append(positions)
 }
 $('projectPick').replaceChildren(...workspace.projects.map((p,i)=>new Option(p.name,i)))
 $('projectPick').selectedIndex=workspace.active
 const circuits=project.circuits
 $('circuitTabs').replaceChildren()
 $('systemReview').replaceChildren()
 const report=reportFor(project)
 let total=0
 circuits.forEach((c,i)=>{
 const tab=document.createElement('button')
 tab.textContent=c.name+' · '+c.board
 tab.setAttribute('aria-pressed',String(i===project.current))
 tab.onclick=()=>selectCircuit(i)
 $('circuitTabs').append(tab)
 const issues=report.audits[i].issues
 total+=issues.length
 const line=document.createElement('p')
 line.textContent=c.name+' · '+c.loads.length+' loads · '+issues.length+' findings'
 for(const [type,msg] of issues){
 const note=document.createElement('small');note.textContent=type+' — '+msg;line.append(note)
 }
 $('systemReview').append(line)
 })
 $('systemTitle').textContent='System review · '+circuits.length+' circuit'+(circuits.length===1?'':'s')+' · '+project.links.length+' UART link'+(project.links.length===1?'':'s')+' · '+total+' findings'
 $('linkForm').hidden=circuits.length<2
 for(const id of ['sender','receiver'])$(id).replaceChildren(...circuits.map((c,i)=>new Option(c.name,i)))
 $('sender').selectedIndex=project.current
 $('receiver').selectedIndex=(project.current+1)%circuits.length
 $('sender').onchange();$('receiver').onchange()
 $('connections').replaceChildren()
 project.links.forEach((l,i)=>{
 const row=document.createElement('section'),del=document.createElement('button')
 row.textContent=circuits[l.from].name+' TX '+l.tx+' → '+circuits[l.to].name+' RX '+l.rx
 del.textContent='Remove link';del.onclick=()=>{project.links.splice(i,1);draw()}
 row.append(del);$('connections').append(row)
 })
}
library()
edit()
fit()
go('Studio')

$('scanProject').onclick=()=>{
 const report=reportFor(project)
 $('scanDetails').replaceChildren()
 let count=0
 report.audits.forEach(({circuit,issues,scan,checks},i)=>{
  const button=document.createElement('button')
  button.textContent=circuit+' · '+checks.length+' checks · '+issues.length+' findings ↗'
  button.onclick=()=>{$('scanDialog').close();selectCircuit(i);go('Studio')}
  $('scanDetails').append(button)
  for(const [kind,text] of issues)reviewLine('scanDetails',kind,text)
  for(const item of scan.requirements)reviewLine('scanDetails',item.state+' · '+item.id,item.detail)
  for(const warning of scan.warnings)reviewLine('scanDetails','Incomplete',warning)
  count+=scan.requirements.length
 })
 $('scanSummary').textContent=report.audits.length+' circuits reviewed · '+count+' dependency checks. Ratings and return paths are user inputs. Battery protection, transients and actual wiring remain unverified.'
 $('scanDialog').showModal()
}
