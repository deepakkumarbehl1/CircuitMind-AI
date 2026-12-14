const $=id=>document.getElementById(id)
let d=demo(),idx=0,version=0
try{d=JSON.parse(localStorage.cmStudy,(k,v)=>v==='unknown'?NaN:v)||d}catch{}
function field(parent,obj,key,title){
 const label=document.createElement('label'),input=document.createElement('input')
 label.textContent=title
 input.type='number';input.min=0;input.step='any';input.value=Number.isFinite(obj[key])?obj[key]:''
 input.oninput=()=>{remember();obj[key]=input.valueAsNumber;draw()}
 label.append(input);$(parent).append(label)
}
function edit(){
 $('pick').replaceChildren(...d.loads.map((l,i)=>new Option(l.name+' #'+(i+1),i)))
 $('pick').selectedIndex=idx
 const l=d.loads[idx]
 $('fields').replaceChildren();$('rail').replaceChildren()
 field('fields',l,'pin','GPIO')
 if(l.volts!==null)field('fields',l,'volts','Signal in (V)')
 field('fields',l,'count','Units');field('fields',l,'ma','mA per unit')
 field('rail',d,'limit','GPIO input limit (V)');field('rail',d,'budget','Rail capacity (mA)')
 $('remove').disabled=d.loads.length===1
 draw()
}
function draw(){
 version++;dashboard();$('reply').textContent=''
 try{localStorage.cmStudy=JSON.stringify(d,(k,v)=>Number.isNaN(v)?'unknown':v);$('status').textContent='● Saved locally'}catch{$('status').textContent='Session only'}
 const {issues,total}=audit(d)
 $('num').textContent=issues.length+' findings'
 $('findings').replaceChildren()
 for(const [type,msg] of issues){
 const el=document.createElement('div'),p=document.createElement('p')
 el.className='issue '+type;el.textContent=type;p.textContent=msg;el.append(p);$('findings').append(el)
 }
 if(!issues.length)$('findings').textContent='No findings in these three checks.'
 $('power').textContent=(Number.isFinite(total)?+total.toFixed(3):'?')+' mA listed / '+(Number.isFinite(d.budget)?d.budget:'?')+' mA available'
 $('gauge').value=d.budget>0&&Number.isFinite(total)?Math.min(total/d.budget,1):0
 renderCanvas()
}
$('pick').onchange=e=>{idx=e.target.selectedIndex;edit()}
$('add').onclick=()=>{go('Studio');$('library').open=true;$('filter').focus()}
$('remove').onclick=()=>{remember();d.loads.splice(idx,1);idx=0;edit()}
$('reset').onclick=()=>{if(confirm('Replace your saved study with the example?')){remember();d=demo();idx=0;edit()}}
$('exportBtn').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({scope:'Illustrative dedicated GPIO and listed loads on one 5 V rail only. No safety certification.',design:d,...audit(d)},null,2)],{type:'application/json'}))
 a.download='circuitmind-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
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
 const r=await local('chat',{model:$('models').value,stream:false,messages:[{role:'user',content:'Explain these audit findings briefly for a student. Flag uncertainty. Do not certify safety. '+JSON.stringify(audit(d).issues)}]})
 if(v===version)$('reply').textContent='AI explanation · verify independently\n'+r.message.content
 }catch{if(v===version)$('reply').textContent='Model unavailable or timed out.'}
 finally{$('ask').disabled=false}
}

const icons={Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',Studio:'M5 5h14v14H5z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3M9 9h6v6H9z',Power:'M14 2L4 14h7l-1 8 10-12h-7z',Tutor:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z',Issues:'M12 3L2 21h20z M12 9v5m0 2v1',Pins:'M3 6h18M3 12h18M3 18h18M7 3v6m9 0v6m-7 0v6'}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const pages=['Overview','Studio','Power','Tutor']
$('nav').innerHTML='<strong>⌘</strong>'+pages.map(k=>'<button aria-label="'+k+'" data-go="'+k+'">'+icon(k)+'<span>'+k+'</span></button>').join('')
function go(k){
 if(!pages.includes(k))k='Overview'
 for(const page of pages)$(page).hidden=k!==page
 for(const btn of $('nav').querySelectorAll('button'))btn.classList.toggle('active',btn.dataset.go===k)
 $('title').textContent=k==='Studio'?'Circuit Studio':k==='Tutor'?'AI tutor':k
 document.title='CircuitMind AI · '+k
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{const target=e.target.closest('[data-go]');if(target)go(target.dataset.go)})
const fmt=n=>Number.isFinite(n)?String(+n.toFixed(2)):'?'
function rows(){
 $('list').replaceChildren();$('breakdown').replaceChildren()
 d.loads.forEach((l,i)=>{
 const pin='GPIO '+fmt(l.pin)
 const line=l.name+' · '+fmt(l.count)+' × '+fmt(l.ma)+' mA'
 for(const id of ['list','breakdown']){
 if(id==='list'&&!(l.name+' '+pin).toLowerCase().includes($('search').value.trim().toLowerCase()))continue
 const btn=document.createElement('button')
 for(const t of [id==='list'?l.name:line,pin,fmt(l.count*l.ma)+' mA','↗']){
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
 const {issues,total}=audit(d),pct=d.budget>0?total*100/d.budget:NaN
 $('ring').style.setProperty('--usage',(Number.isFinite(pct)?Math.min(100,pct):0)+'%')
 $('percent').textContent=fmt(Math.round(pct))+'%'
 $('legend').innerHTML='<b>'+fmt(total)+' mA</b> listed<br>'+fmt(d.budget)+' mA capacity<br>'+fmt(d.budget-total)+' mA margin'
 $('tiles').innerHTML=[['Studio','Loads',d.loads.length],['Pins','Unique pins',new Set(d.loads.map(l=>l.pin).filter(n=>Number.isInteger(n)&&n>=0)).size,'Studio'],['Issues','Findings',issues.length,'Studio'],['Power','Listed power',fmt(total/200)+' W'],['Power','Rail limit',fmt(d.budget/1000)+' A'],['Tutor','AI tutor','Open ↗']].map(([k,label,val,page])=>'<button data-go="'+(page||k)+'">'+icon(k)+'<strong>'+val+'</strong>'+label+'</button>').join('')
 $('math').textContent=d.loads.map(l=>fmt(l.count)+' × '+fmt(l.ma)).join(' + ')+' = '+fmt(total)+' mA. At 5 V this is '+fmt(total/200)+' W.'
 $('preview').textContent=JSON.stringify({railV:5,limitV:d.limit,budgetMA:d.budget,totalMA:total,findings:issues.map(x=>x[0]),loads:d.loads.map(({pin,volts,count,ma})=>({pin,direction:volts===null?'output':'input',volts,count,ma}))},null,1)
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
$('detach').onclick=()=>{remember();d.loads[idx].pin=NaN;edit()}
document.addEventListener('keydown',e=>{
 if($('Studio').hidden||e.target.matches('input,select')||!(e.ctrlKey||e.metaKey))return
 const key=e.key.toLowerCase()
 if(['z','y'].includes(key)){e.preventDefault();$(key==='y'||e.shiftKey?'redo':'undo').click()}
})
const catalog=['Sonar echo','PIR sensor','Push button','Limit switch','Hall sensor','IR receiver','Light sensor','Tilt switch','Encoder A','Reed switch','Pulse sensor','Touch sensor','LED chain','Servo signal','Buzzer input','Relay input','PWM dimmer','Status LED']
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
 d.loads.push({name:catalog[i],count:1,ma:NaN,pin:NaN,volts:i>=12?null:NaN,...(p?{x:p.x-88,y:p.y-40}:nextSlot(d.loads.map(coords)))})
 edit()
 if(!p)fit(); $('map').scrollIntoView({block:'nearest'})
}
function library(){
 $('parts').replaceChildren()
 catalog.forEach((name,i)=>{
 if(!name.toLowerCase().includes($('filter').value.trim().toLowerCase()))return
 const btn=document.createElement('button')
 btn.textContent=(i<12?'← ':'→ ')+name
 btn.draggable=true
 btn.ondragstart=e=>e.dataTransfer.setData('application/x-circuit',String(i))
 btn.onclick=()=>insert(i)
 $('parts').append(btn)
 })
 if(!$('parts').children.length)$('parts').textContent='No matching components'
}
$('filter').oninput=library
map.ondragover=e=>e.preventDefault()
map.ondrop=e=>{
 e.preventDefault()
 const value=e.dataTransfer.getData('application/x-circuit')
 if(value!=='')insert(Number(value),point(e))
}
const coords=(l,i)=>({x:l.x??515,y:l.y??35+i*130})
function fit(){
 const points=d.loads.map(coords)
 const x=Math.min(0,...points.map(p=>p.x-25)),y=Math.min(0,...points.map(p=>p.y-25))
 const w=Math.max(760,...points.map(p=>p.x+210))-x,h=Math.max(430,...points.map(p=>p.y+115))-y
 const scale=Math.max(w/760,h/430)
 Object.assign(view,{x,y,w:760*scale,h:430*scale})
 renderCanvas()
}
$('fit').onclick=fit
function zoom(f){
 if(view.w*f<260||view.w*f>16000)return
 view.x+=view.w*(1-f)/2;view.y+=view.h*(1-f)/2;view.w*=f;view.h*=f
 renderCanvas()
}
$('plus').onclick=()=>zoom(.8)
$('minus').onclick=()=>zoom(1.25)
const pins=[1,2,3,4,5,6,7,8,9,10]
const pinY=i=>80+30*i
let gesture=null
function route(x,y,u,v){
 const bend=Math.max(50,Math.abs(u-x)*.5)
 return 'M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(u-bend)+' '+v+' '+u+' '+v
}
function renderCanvas(){
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 $('detach').disabled=!Number.isInteger(d.loads[idx].pin)
 $('hint').textContent='Drag a GPIO to a signal socket or back. Drag the grid to pan. Example pins only.'
 const active=d.loads[idx].pin
 const port=(x,y,attr,c)=>'<circle '+attr+' cx="'+x+'" cy="'+y+'" r="10" fill="#191628" stroke="'+c+'" stroke-width="4"/>'
 const board='<rect x="35" y="22" width="208" height="388" rx="16" fill="#16383b" stroke="#4f938c" stroke-width="2"/><text x="56" y="54" font-size="20">ESP32-S3</text><rect x="56" y="84" width="92" height="125" rx="6" fill="#b4c2bf"/><path d="M66 122V98h12v18h12V98h12v18h12V98h12v24" stroke="#58605e" stroke-width="4" fill="none"/><text x="71" y="172" fill="#354642">ESPRESSIF</text><rect x="73" y="241" width="54" height="54" rx="5" fill="#101a22"/><rect x="77" y="363" width="58" height="46" rx="6" fill="#acbabe"/>'+
 pins.map((n,i)=>'<rect x="166" y="'+(pinY(i)-6)+'" width="9" height="12" fill="#eac47a"/><text x="209" y="'+(pinY(i)+5)+'" text-anchor="end">'+n+'</text>'+port(243,pinY(i),'data-pin="'+n+'"',n===active?'#ff91b2':'#93e8db')).join('')
 let wires='',blocks=''
 d.loads.forEach((l,i)=>{
 const {x,y}=coords(l,i),slot=pins.indexOf(l.pin)
 const c=i===idx?'#ff91b2':'#84e1d9'
 if(slot>=0)wires+='<path d="'+route(243,pinY(slot),x,y+43)+'" stroke="'+c+'" stroke-width="3" fill="none"/>'
 blocks+='<g transform="translate('+x+' '+y+')" data-load="'+i+'"><rect width="182" height="86" rx="12" fill="#2f2439" stroke="'+c+'" stroke-width="2"/><text x="19" y="25" font-size="16" class="name"></text><text x="19" y="49" fill="'+c+'">'+(l.volts===null?'OUT':'IN')+' · '+(slot>=0?'GPIO '+l.pin:Number.isInteger(l.pin)?'off map':'unwired')+'</text><text x="19" y="71" fill="#dbcbd5">'+fmt(l.count*l.ma)+' mA</text>'+port(0,43,'data-socket="'+i+'"',c)+'</g>'
 })
 map.innerHTML='<svg viewBox="'+[view.x,view.y,view.w,view.h].join(' ')+'" fill="#fff" font-family="monospace" font-size="14">'+wires+board+blocks+'<path id="ghost" fill="none" stroke="#fff" stroke-width="3" pointer-events="none"/></svg>'
 map.querySelectorAll('.name').forEach((el,i)=>el.textContent=d.loads[i].name)
}

map.onpointerdown=e=>{
 if(gesture||e.button!==0)return
 const p=point(e),t=e.target
 map.setPointerCapture(e.pointerId)
 const g=gesture={id:e.pointerId,p,start:{...view},state:snapshot()}
 if(t.hasAttribute('data-pin'))g.pin=Number(t.dataset.pin)
 else if(t.hasAttribute('data-socket'))g.socket=Number(t.dataset.socket)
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
 remember(g.state);idx=socket;d.loads[idx].pin=pin
 }else if(g.moved)remember(g.state)
 edit()
}
map.onpointercancel=()=>{
 if(!gesture)return
 d=gesture.state.d;idx=gesture.state.idx;gesture=null;edit()
}
library()
edit()
fit()
go('Studio')


