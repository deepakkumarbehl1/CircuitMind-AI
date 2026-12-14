const $=id=>document.getElementById(id)
let d=demo(),idx=0,version=0
try{d=JSON.parse(localStorage.cmStudy)||d}catch{}
function field(parent,obj,key,title){
 const label=document.createElement('label'),input=document.createElement('input')
 label.textContent=title
 input.type='number';input.min=0;input.step='any';input.value=obj[key]
 input.oninput=()=>{obj[key]=input.valueAsNumber;draw()}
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
 version++;$('reply').textContent=''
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
 const h=Math.max(240,d.loads.length*86),y=h/2
 $('map').innerHTML='<svg viewBox="0 0 600 '+h+'" width="100%" font-family="monospace" fill="#dbeaf7"><rect x="28" y="'+(y-67)+'" width="175" height="134" rx="10" fill="#113536" stroke="#42dbc0"/><text x="52" y="'+y+'" font-size="21">ESP32-S3</text><text x="52" y="'+(y+26)+'" fill="#62ecd0">CONTROLLER</text>'+
 d.loads.map((l,i)=>{
 const a=y+(i-(d.loads.length-1)/2)*110/d.loads.length,b=(i+.5)*h/d.loads.length,c=idx===i?'#62ecd0':'#7897bb'
 return '<path d="M203 '+a+' C305 '+a+' 304 '+b+' 410 '+b+'" stroke="'+c+'" fill="none" stroke-width="2"/><circle cx="203" cy="'+a+'" r="4" fill="'+c+'"/><g data-i="'+i+'" style="cursor:pointer"><rect x="410" y="'+(b-31)+'" width="170" height="62" rx="8" fill="#192533" stroke="'+c+'"/><text x="427" y="'+(b-5)+'"></text><text x="427" y="'+(b+17)+'" fill="'+c+'" font-size="12"></text></g>'
 }).join('')+'</svg>'
 $('map').querySelectorAll('g').forEach((g,i)=>{
 const l=d.loads[i];g.children[1].textContent=l.name;g.children[2].textContent='GPIO '+(Number.isInteger(l.pin)?l.pin:'?')+' · '+(l.volts===null?'OUT':'IN')
 g.onclick=()=>{idx=i;edit()}
 })
}
$('pick').onchange=e=>{idx=e.target.selectedIndex;edit()}
$('add').onclick=()=>{idx=d.loads.push({name:'Sensor',pin:NaN,volts:NaN,count:1,ma:NaN})-1;edit()}
$('remove').onclick=()=>{d.loads.splice(idx,1);idx=0;edit()}
$('reset').onclick=()=>{if(confirm('Replace your saved study with the example?')){d=demo();idx=0;edit()}}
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
edit()
