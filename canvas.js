// One canvas for documented boards, imported symbols and legacy projects.
if(typeof window!=='undefined')window.CircuitMindCanvasStarted=true
let gesture=null,selectedPad=null,previewPoint=null,previewTarget=null,selectionBox=null,selectedWire=null,multiSelectMode=false
const selectedParts=new Set()
if(typeof window!=='undefined')window.CircuitMindCanvasSelection=selectedParts
if($('map')){$('map').tabIndex=0;$('map').setAttribute('role','application');$('map').setAttribute('aria-label','Circuit canvas. Use arrow keys to nudge selected components.')}
let snapEnabled=true
try{snapEnabled=localStorage.cmCanvasSnap!=='off'}catch{}
const snapWorld=value=>snapEnabled?Math.round(value/16)*16:value
const boundedWorld=(requested,min,max)=>{
 if(!snapEnabled)return Math.max(min,Math.min(max,requested))
 const lower=Math.ceil(min/16)*16,upper=Math.floor(max/16)*16
 if(lower>upper)return snapWorld((min+max)/2)
 return Math.max(lower,Math.min(upper,snapWorld(requested)))
}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const symbols=[]
function indexLibrary(rows,origin){
 for(const r of rows)for(const name of r[1])symbols.push({r,name,origin,search:norm(name+' '+r[0])})
}
let loadBuiltinSymbols
$('library').addEventListener('toggle',()=>{
 if(!$('library').open)return
 library()
 if(loadBuiltinSymbols||!window.loadCircuitMindScript)return
 loadBuiltinSymbols=window.loadCircuitMindScript('symbol-data.js').then(()=>{
  if(typeof symbolData==='undefined')throw Error('Symbol definitions unavailable')
  indexLibrary(symbolData,'KiCad')
  if($('library').open)hardwareLibrary()
 }).catch(()=>{const status=$('importStatus');if(status)status.textContent='Built-in KiCad symbols are unavailable. Other components remain searchable.'})
})
const boardProfiles=Parts.definitions.filter(p=>p.type==='board')
const placementMargin=24
function placementBox(p,x,y,angle=0,margin=placementMargin){
 const w=angle%180?p.h:p.w,h=angle%180?p.w:p.h
 return {left:x-margin,top:y-margin,right:x+w+margin,bottom:y+h+margin}
}
function boxesOverlap(a,b){return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom}
function occupiedPlacementBoxes(ignore=-1){
 const showLegacy=Boolean(d.board)&&!d.loads?.some(l=>Parts.isController?.(l)||l.controller)
 return layout().filter(o=>o.i!==ignore&&(showLegacy||o.i>=0)).map(o=>placementBox(o.p,o.left,o.top,o.angle))
}
function placementAvailable(p,x,y,angle=0,ignore=-1){
 const candidate=placementBox(p,x,y,angle)
 return !occupiedPlacementBoxes(ignore).some(box=>boxesOverlap(candidate,box))
}
function gridPlacement(p,ignore=-1){
 const occupied=occupiedPlacementBoxes(ignore), gap=placementMargin+24
 const origin={x:448,y:48}
 const candidates=[origin]
 for(const box of occupied){
  candidates.push({x:Math.ceil((box.right+gap)/16)*16,y:box.top+placementMargin},{x:box.left+placementMargin,y:Math.ceil((box.bottom+gap)/16)*16})
 }
 const aspect=Math.max(.75,Math.min(2,(map.clientWidth||760)/(map.clientHeight||430)))
 const score=point=>Math.max((point.x-origin.x+p.w)/aspect,point.y-origin.y+p.h)
 candidates.sort((a,b)=>score(a)-score(b)||a.y-b.y||a.x-b.x)
 for(const point of candidates){
  const area=placementBox(p,point.x,point.y)
  if(!occupied.some(box=>boxesOverlap(area,box)))return point
 }
 return {x:origin.x,y:occupied.reduce((bottom,box)=>Math.max(bottom,box.bottom+gap),origin.y)}
}
// Compatibility name retained for existing canvas consumers; the old fixed
// two-column implementation is gone, and this delegates to collision-aware
// placement using the supplied profile.
function physicalSlot(index){
 const p=arguments[1]||{w:180,h:120},ignore=arguments[2]??-1
 return gridPlacement(p,ignore)
}
function resolvePlacement(p,requested,ignore=-1){
 if(!requested)return gridPlacement(p,ignore)
 const origin={x:requested.x-p.w/2,y:requested.y-p.h/2}
 if(placementAvailable(p,origin.x,origin.y,0,ignore))return origin
 const step=Math.max(32,Math.min(96,Math.max(p.w,p.h)/3)),rings=18
 for(let ring=1;ring<=rings;ring++){
  const points=[]
  for(let i=-ring;i<=ring;i++)points.push([i,-ring],[i,ring],[-ring,i],[ring,i])
  for(const [dx,dy] of points){const candidate={x:origin.x+dx*step,y:origin.y+dy*step};if(placementAvailable(p,candidate.x,candidate.y,0,ignore))return candidate}
 }
 return physicalSlot(0,p,ignore)
}
function chooseHardware(p,at){
 remember();idx=d.loads.length
 const physical={...p,type:p.type||'module',w:Number(p.w)||180,h:Number(p.h)||120,pads:Array.isArray(p.pads)?p.pads:[],asset:p.asset||null,art:p.art||'physical'}
 const pos=resolvePlacement(physical,at)
 const load={...Parts.peripheral(physical),...pos,instanceId:Parts.componentId?.(p,idx,d.loads)||('component-'+idx)}
 if(p.type==='board'){load.controller=true;load.componentKind='controller';load.board=p.name;load.ports=Parts.ports(p);load.controllerId=p.id;load.outputHigh=3.3;load.limit=3.3}
 d.loads.push(load)
 Parts.syncControllerMetadata?.(d)
 $('library').open=false
 const frame=$('ideFrame');if(frame)frame.dataset.library='closed'
 edit();fit();window.CircuitMindWarningUI?.evaluate(p.type==='board'?'controller-change':'placement')
 $('map').scrollIntoView({block:'nearest'})
}
let results=[]
function hardwareLibrary(){
 const box=$('hardwareParts')
 if(!box)return
 box.replaceChildren();results=[]
 if(!['','built'].includes($('vendor').value))return
 const q=norm($('filter').value)
 const hits=Parts.definitions.filter(p=>norm((p.type==='board'?'Espressif ':'')+p.name+' '+p.note).includes(q))
 const found=symbols.filter(s=>s.search.includes(q))
 if(q)found.sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q))
 results=hits.concat(found.slice(0,20).map(s=>Parts.symbol(s.r,s.name,s.origin)))
 $('partNote').textContent=hits.length+' illustrated variants · '+found.length+' symbol matches'+(found.length>20?' · first 20 shown':'')+'. Select an exact board to create a circuit. Symbols have no verified physical layout.'
 results.forEach((p,i)=>{
  const btn=document.createElement('button')
  btn.className='hardwareCard'
  const sub=p.type==='board'?'New circuit':p.art==='symbol'?p.category+' · symbol':'Breakout'
  btn.innerHTML='<svg aria-hidden="true" viewBox="-6 -12 '+(p.w+12)+' '+(p.h+22)+'">'+HardwareArt.defs+HardwareArt.art(p)+p.pads.map(a=>'<circle cx="'+a.x+'" cy="'+a.y+'" r="7" fill="#e8bb73"/>').join('')+'</svg><span><b></b><small></small></span>'
  HardwareArt.bind(btn)
  btn.querySelector('b').textContent=p.name
  btn.querySelector('small').textContent=p.pads.length+' pads · '+sub
  btn.title=p.note
  btn.draggable=true
  btn.ondragstart=e=>e.dataTransfer.setData('application/x-profile',String(i))
  btn.onclick=()=>chooseHardware(p)
  box.append(btn)
 })
}
if($('importLib'))$('importLib').onchange=async e=>{
 const f=e.target.files[0]
 if(!f)return
 try{
  if(f.size>4*1024*1024||!f.name.toLowerCase().endsWith('.lib'))throw Error()
  if(typeof readSymbols!=='function')await window.loadCircuitMindScript('kicad.js')
  const rows=readSymbols(await f.text(),'Imported')
  if(!rows.length||rows.length>2000||rows.reduce((n,r)=>n+r[1].length,0)>4000)throw Error()
  indexLibrary(rows,f.name)
  $('filter').value=rows[0][1][0];$('vendor').value='';library()
  $('importStatus').textContent=rows.length+' single-unit symbols loaded this session. Placed parts are saved with the project.'
 }catch{$('importStatus').textContent='Choose a legacy .lib up to 4 MiB and 2,000 single-unit definitions.'}
 e.target.value=''
}
function sourceLink(el,p){
 el.replaceChildren()
 el.append(p.note||'Unknown profile')
 const safeSource=window.CircuitMindSchema.safeWebUrl(p.source)
 if(safeSource){
  const a=document.createElement('a')
  a.href=safeSource;a.target='_blank';a.rel='noopener noreferrer';a.textContent=' · Pin reference ↗';el.append(a)
 }
 if(p.artworkSource&&/^https:\/\//.test(p.artworkSource)){
  const a=document.createElement('a')
  a.href=p.artworkSource;a.target='_blank';a.rel='noopener noreferrer'
  a.textContent=' · '+(p.artworkCredit||'Artwork source')+' ↗';el.append(a)
 }
}
function physicalFields(l){
 const b=Parts.model(d,true),p=Parts.model(l)
 sourceLink($('source'),p)
 for(const [j,a] of p.pads.entries()){
  const label=document.createElement('label'),select=document.createElement('select')
  label.textContent=globalThis.CircuitMindPinLabel?.format(a.label).text||'Name unknown'
  label.title='Source ID '+a.id+(a.number?' · physical pin '+a.number:'')
  select.add(new Option('Unwired',''))
  for(const h of b.pads.filter(h=>h.kind===a.kind&&!h.locked)){
   const name=globalThis.CircuitMindPinLabel?.format(h.label).text||'Name unknown'
   const option=new Option((h.kind==='gpio'&&/^\d+$/.test(name)?'IO':'')+name,h.id)
   option.title='Source ID '+h.id
   select.add(option)
  }
  const node={i:idx,pad:a.id}
  const current=Parts.edges(d).find(([x,y])=>x.i===-1&&y.i===idx&&y.pad===a.id)?.[0]
  select.value=current?.pad||''
  select.disabled=a.locked||select.length===1
  select.onchange=()=>{
   remember()
   if(current)Parts.connect(d,current,node,true)
   if(select.value)Parts.connect(d,{i:-1,pad:select.value},node)
   edit()
  }
  label.append(select);$('fields').append(label)
 }
}
function layout(){
 return [d,...d.loads].map((item,k)=>{
  const i=k-1,p=Parts.model(item,i===-1),angle=item.angle||0
  const {x,y}=i===-1?{x:d.boardX??57,y:d.boardY??25}:coords(item,i)
  const w=angle%180?p.h:p.w,h=angle%180?p.w:p.h
  return {p,i,item,x,y,angle,left:x+(p.w-w)/2,top:y+(p.h-h)/2,w,h}
 })
}
function world(origin,p,a,angle=0){
 const x=a.x-p.w/2,y=a.y-p.h/2
 const [u,v]=[[x,y],[-y,x],[-x,-y],[y,-x]][angle/90]
 return {x:origin.x+p.w/2+u,y:origin.y+p.h/2+v}
}
function transformPart(origin,p,angle=0){
 return 'translate('+origin.x+' '+origin.y+') rotate('+angle+' '+p.w/2+' '+p.h/2+')'
}

let autoFrame=true
function fit(items=layout(),maximumScale=4.25){
 autoFrame=true
 const all=items.length?items:layout(),base=[]
 const showLegacy=Boolean(d.board)&&!d.loads?.some(l=>Parts.isController?.(l)||l.controller)
 const parts=all.filter(o=>showLegacy||o.i>=0)
 for(const o of parts){
  base.push({left:o.left,top:o.top,right:o.left+o.w,bottom:o.top+o.h})
  for(const pad of o.p.pads||[]){
   const point=world(o,o.p,pad,o.angle),radius=7
   base.push({left:point.x-radius,top:point.y-radius,right:point.x+radius,bottom:point.y+radius})
  }
 }
 if(!base.length){Object.assign(view,{x:0,y:0,w:map.clientWidth||760,h:map.clientHeight||430});renderCanvas();return}
 const width=map.clientWidth||760,height=map.clientHeight||430,toolbarSpace=Math.min(64,height*.14)
 function extent(boxes){
  return {left:Math.min(...boxes.map(b=>b.left)),right:Math.max(...boxes.map(b=>b.right)),
   top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom))}
 }
 function required(box){
  return Math.max((box.right-box.left+48)/width,(box.bottom-box.top+32)/(height-toolbarSpace),1/maximumScale)
 }
 // Frame the actual circuit. Screen-relative labels must not expand the
 // physical bounds recursively and shrink the artwork into a tiny cluster.
 let box=extent(base),scale=required(box)*1.12
 // A single selected module shows all pin callouts. Include those rails in
 // Fit All, so labels cannot sit underneath the sidebar or outside the SVG.
 if(parts.length===1&&parts[0].p.pads.length<=64){
  const o=parts[0]
  for(let iteration=0;iteration<8;iteration++){
   const labels=labelPlan(o.p,1/scale),bounds=[...base]
   for(const pin of o.p.pads){
    const l=labels.get(pin.id)
    if(!l)continue
    const text=String(l.text||(o.p.type==='board'&&pin.kind==='gpio'&&/^\d+$/.test(String(pin.label))?'IO'+pin.label:globalThis.CircuitMindPinLabel?.format(pin.label).text||pin.label||pin.id))
    const width=text.length*l.fontSize*.72,left=l.anchor==='end'?l.x-width:l.anchor==='middle'?l.x-width/2:l.x
    const corners=[]
    for(const x of [left,left+width])for(const y of [l.y-l.fontSize,l.y+l.fontSize*.3])corners.push(world(o,o.p,{x,y},o.angle))
    bounds.push({left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),
     top:Math.min(...corners.map(p=>p.y)),bottom:Math.max(...corners.map(p=>p.y))})
   }
   box=extent(bounds)
   const next=required(box)*1.12
   if(Math.abs(next-scale)<.001){scale=next;break}
   scale=next
  }
 }
 Object.assign(view,{x:(box.left+box.right-width*scale)/2,
  y:(box.top+box.bottom-(height+toolbarSpace)*scale)/2,w:width*scale,h:height*scale})
 renderCanvas()
}
$('fit').onclick=()=>fit()
new ResizeObserver(()=>{if(map.clientWidth && map.clientHeight && autoFrame && !gesture)fit()}).observe(map)
function resetView(){autoFrame=false;Object.assign(view,{x:0,y:0,w:map.clientWidth||760,h:map.clientHeight||430});renderCanvas()}
function zoomSelection(){const selected=selectedLayout();fit(selected.length?selected:idx>=0&&d.loads[idx]?[layout()[idx+1]]:layout(),3);autoFrame=false}
function zoom(f,clientX,clientY){
 if(view.w*f<160||view.w*f>40000)return
 const svg=map.querySelector('svg'),matrix=svg?.getScreenCTM()
 if(!matrix)return
 const rect=svg.getBoundingClientRect()
 const anchor=new DOMPoint(clientX??rect.left+rect.width/2,clientY??rect.top+rect.height/2).matrixTransform(matrix.inverse())
 autoFrame=false
 view.x=anchor.x+(view.x-anchor.x)*f
 view.y=anchor.y+(view.y-anchor.y)*f
 view.w*=f;view.h*=f;renderCanvas()
}
$('minus').onclick=()=>zoom(1.25)
$('plus').onclick=()=>zoom(.8)
if($('zoomSelection'))$('zoomSelection').onclick=zoomSelection
if($('resetView'))$('resetView').onclick=resetView
map.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.89255,e.clientX,e.clientY)},{passive:false})
function labelPlan(p,zoomScale){
 const counts=new Map(),numberCounts=new Map()
 const terminalReference=pin=>{
  const documented=String(pin.number??'').trim()
  const documentConnector=documented.match(/^connector(\d+)$/i)
  if(documentConnector)return 'conn.'+documentConnector[1]
  if(documented)return 'pin '+documented
  const id=String(pin.id??'unknown'),connector=id.match(/^connector(\d+)$/i)
  return connector?'conn.'+connector[1]:'ID '+id
 }
 for(const pin of p.pads){
  const name=String(pin.label||pin.id),reference=terminalReference(pin),key=name+'|'+reference
  counts.set(name,(counts.get(name)||0)+1);numberCounts.set(key,(numberCounts.get(key)||0)+1)
 }
 const displayName=pin=>{
  const raw=String(pin.label||pin.id),name=globalThis.CircuitMindPinLabel?.format(raw).text||raw,reference=terminalReference(pin)
  if(counts.get(raw)<2)return null
  return name+' ['+reference+(numberCounts.get(raw+'|'+reference)>1?' · ID '+pin.id:'')+']'
 }
 const sides=new Map(p.pads.map(pin=>[pin.id,pin.x<p.w/2?'left':'right']))
 // Headers along a horizontal edge keep their left-to-right order. This
 // prevents crossing leaders when several pins share the same edge.
 for(const side of ['top','bottom']){
  const edge=p.pads.filter(a=>side==='top'?a.y<=p.h*.18:a.y>=p.h*.82)
  if(edge.length>=2&&Math.max(...edge.map(a=>a.x))-Math.min(...edge.map(a=>a.x))>=p.w*.08)
   for(const pin of edge)sides.set(pin.id,side)
 }
 const result=new Map(),scale=Math.max(.01,zoomScale),fontSize=Math.max(3,Math.min(1300,13/scale)),step=fontSize*1.65,gap=16/scale+5
 // Lay out every terminal name on two rails. Leader lines retain the
 // documented attachment coordinates even for tightly spaced headers.
 for(const side of ['left','right']){
  const pins=p.pads.filter(a=>sides.get(a.id)===side).sort((a,b)=>a.y-b.y||a.x-b.x)
  if(!pins.length)continue
  // Dense headers use additional label columns on their physical side.
  // This keeps the board readable without drawing leaders across its body.
  const columns=Math.min(4,Math.max(1,Math.ceil(pins.length*step/Math.max(p.h,step))))
  let offset=gap
  for(let col=0;col<columns;col++){
   const group=pins.filter((_,i)=>i%columns===col)
   if(!group.length)continue
   const positions=group.map(a=>a.y)
   for(let i=1;i<positions.length;i++)positions[i]=Math.max(positions[i],positions[i-1]+step)
   const shift=(positions[0]+positions.at(-1)-group[0].y-group.at(-1).y)/2
   let widest=0
   group.forEach((a,i)=>{
    const text=displayName(a)
    widest=Math.max(widest,String(text||a.label||a.id).length*fontSize*.7)
    result.set(a.id,{visible:true,x:side==='left'?-offset:p.w+offset,y:positions[i]-shift+fontSize*.3,anchor:side==='left'?'end':'start',fontSize,leader:true,text})
   })
   offset+=widest+gap*1.5
  }
 }
 for(const side of ['top','bottom']){
  const pins=p.pads.filter(a=>sides.get(a.id)===side).sort((a,b)=>a.x-b.x)
  // Spread short, crowded headers into a readable rail. Leaders still end at
  // the original physical coordinates, in the same order as the pins.
  const perLane=8
  for(let start=0;start<pins.length;start+=perLane){
   const group=pins.slice(start,start+perLane)
   const widths=group.map(pin=>String(displayName(pin)||pin.label||pin.id).length*fontSize*.72)
   const xs=group.map(pin=>pin.x)
   for(let i=1;i<xs.length;i++)xs[i]=Math.max(xs[i],xs[i-1]+(widths[i-1]+widths[i])/2+gap)
   const shift=(xs[0]+xs.at(-1)-group[0].x-group.at(-1).x)/2,lane=start/perLane
   group.forEach((pin,i)=>result.set(pin.id,{visible:true,x:xs[i]-shift,
    y:side==='top'?-gap-lane*step:p.h+gap+fontSize*.75+lane*step,
    anchor:'middle',fontSize,leader:true,text:displayName(pin)}))
  }
 }
 return result
}
function canvasLabelPlans(all,scale,showLegacy,highlighted=new Set()){
 const parts=all.filter(o=>showLegacy||o.i>=0),plans=new Map()
 const occupied=parts.map(o=>({owner:o.i,left:o.left-3,right:o.left+o.w+3,top:o.top-3,bottom:o.top+o.h+3}))
 // Floating controls cover the canvas. Reserve their screen area when
 // positioning labels so a pin name cannot disappear under the toolbar.
 const toolbar=document.getElementById('tools'),bounds=map.getBoundingClientRect(),bar=toolbar?.getBoundingClientRect()
 if(bar&&bounds.width&&bounds.height&&bar.width&&bar.height&&bar.bottom>bounds.top&&bar.top<bounds.bottom){
  const sx=view.w/bounds.width,sy=view.h/bounds.height
  occupied.push({left:view.x+(bar.left-bounds.left)*sx-3,right:view.x+(bar.right-bounds.left)*sx+3,
   top:view.y+(bar.top-bounds.top)*sy-3,bottom:view.y+(bar.bottom-bounds.top)*sy+3})
 }
 const overlaps=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
 const crossesBox=(a,b,box)=>{
  let lo=0,hi=1
  for(const [start,delta,min,max] of [[a.x,b.x-a.x,box.left,box.right],[a.y,b.y-a.y,box.top,box.bottom]]){
   if(Math.abs(delta)<1e-9){if(start<min||start>max)return false;continue}
   const u=(min-start)/delta,v=(max-start)/delta
   lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
   if(lo>hi)return false
  }
  return true
 }
 for(const o of parts){
  const labels=labelPlan(o.p,scale)
  // Dense headers remain quiet at fit scale. When zoomed in, expose individual
  // names where neighbouring terminals have enough screen space for a label.
  const dense=o.p.pads.length>64,bins=new Map(),cell=22/Math.max(scale,.01)
  if(dense&&!autoFrame){for(const pin of o.p.pads){const k=Math.floor(pin.x/cell)+','+Math.floor(pin.y/cell),list=bins.get(k)||[];list.push(pin);bins.set(k,list)}}
  const separated=pin=>{
   const x=Math.floor(pin.x/cell),y=Math.floor(pin.y/cell)
   for(let a=x-1;a<=x+1;a++)for(let b=y-1;b<=y+1;b++)for(const other of bins.get(a+','+b)||[])
    if(other!==pin&&Math.hypot(other.x-pin.x,other.y-pin.y)<cell)return false
   return true
  }
  // At overview scale the physical artwork takes priority. Pin names remain
  // available in the inspector and return automatically when zooming in.
  const detail=Math.min(o.w,o.h)*scale>=48&&Math.max(o.w,o.h)*scale>=95
  for(const pin of o.p.pads){
   const label=labels.get(pin.id),text=String(label.text||(o.p.type==='board'&&pin.kind==='gpio'&&/^\d+$/.test(String(pin.label))?'IO'+pin.label:globalThis.CircuitMindPinLabel?.format(pin.label).text||pin.label||pin.id))
   // Dense socket arrays retain every physical hit target and inspector entry.
   // Only connected or selected terminals need leaders at overview scale.
   const inline=dense&&!highlighted.has(o.i+':'+pin.id)&&!autoFrame&&separated(pin)
   const focused=o.i===idx||selectedParts.has(o.i)
   // A single selected component has no neighbours to obscure. Keep its
   // planned rails intact so every documented pin can be read at once.
   if(focused&&parts.length===1&&!dense){label.angle=o.angle||0;continue}
   if((!detail&&!focused)||(dense&&!inline&&!highlighted.has(o.i+':'+pin.id))){label.visible=false;continue}
   if(inline){label.x=pin.x+8/scale;label.y=pin.y+label.fontSize*.3;label.anchor='start';label.leader=false}
   const width=text.length*label.fontSize*.68
   label.angle=o.angle||0
   const boxAt=y=>{
    if(label.angle){
     const centerX=label.anchor==='end'?label.x-width/2:label.anchor==='middle'?label.x:label.x+width/2
     const center=world(o,o.p,{x:centerX,y:y-label.fontSize*.3},o.angle)
     return {left:center.x-width/2-2,right:center.x+width/2+2,top:center.y-label.fontSize*.65-2,bottom:center.y+label.fontSize*.65+2}
    }
    const x=label.anchor==='end'?label.x-width:label.anchor==='middle'?label.x-width/2:label.x
    const corners=[]
    for(const u of [x,x+width])for(const v of [y-label.fontSize,y+label.fontSize*.25])corners.push(world(o,o.p,{x:u,y:v},o.angle))
    return {left:Math.min(...corners.map(p=>p.x))-2,right:Math.max(...corners.map(p=>p.x))+2,top:Math.min(...corners.map(p=>p.y))-2,bottom:Math.max(...corners.map(p=>p.y))+2}
   }
   const origin=label.y,step=label.fontSize*1.6
   let box=boxAt(origin)
   const collides=box=>occupied.some(other=>(!inline||other.owner!==o.i)&&overlaps(box,other))
   // Long displaced labels can appear to belong to a neighboring component.
   // Keep overview callouts local; the inspector retains every pin name.
   for(let attempt=0;attempt<4&&collides(box);attempt++){
    const distance=Math.floor(attempt/2)+1
    label.y=origin+(attempt%2?-1:1)*distance*step
    box=boxAt(label.y)
   }
   const terminal=world(o,o.p,pin,o.angle)
   const distanceTo=box=>Math.hypot(Math.max(box.left-terminal.x,0,terminal.x-box.right),
    Math.max(box.top-terminal.y,0,terminal.y-box.bottom))
   const outside=box=>box.left<view.x||box.right>view.x+view.w||box.top<view.y||box.bottom>view.y+view.h
   // A crowded rail can push every label far from its own pin. Try local
   // callouts first in that case, keeping the physical terminal unchanged.
   if(!inline&&(collides(box)||outside(box)||distanceTo(box)*scale>65)){
    const original={x:label.x,y:label.y,anchor:label.anchor}
    const gap=12/scale,font=label.fontSize
    const candidates=[
     {x:-gap,y:pin.y+font*.3,anchor:'end',distance:pin.x},
     {x:o.p.w+gap,y:pin.y+font*.3,anchor:'start',distance:o.p.w-pin.x},
     {x:pin.x,y:-gap,anchor:'middle',distance:pin.y},
     {x:pin.x,y:o.p.h+gap+font,anchor:'middle',distance:o.p.h-pin.y}
    ].sort((a,b)=>a.distance-b.distance)
    let found=false
    for(const candidate of candidates){
     Object.assign(label,candidate)
     const next=boxAt(label.y)
     if(!collides(next)&&!outside(next)&&distanceTo(next)*scale<=65){box=next;found=true;break}
    }
    if(!found)Object.assign(label,original)
   }
   if(collides(box)||
      box.left<view.x||box.right>view.x+view.w||
      box.top<view.y||box.bottom>view.y+view.h){label.visible=false;continue}
   const distance=Math.hypot(Math.max(box.left-terminal.x,0,terminal.x-box.right),
    Math.max(box.top-terminal.y,0,terminal.y-box.bottom))
   // Avoid leaders that visually associate a pin with a neighboring board.
   // Selected pins still have the dedicated Locate callout and full pin map.
   if(!inline&&distance*scale>65){label.visible=false;continue}
   if(label.leader){
    const end=world(o,o.p,{x:label.x,y:label.y-label.fontSize*.3},o.angle)
    const padding=3/Math.max(scale,.01)
    if(parts.some(other=>other.i!==o.i&&crossesBox(terminal,end,{
     left:other.left-padding,right:other.left+other.w+padding,
     top:other.top-padding,bottom:other.top+other.h+padding
    }))){label.visible=false;continue}
   }
   occupied.push(box)
  }
  plans.set(o.i,labels)
 }
 return plans
}
function cubicPoint(a,b,t){
 const c1={x:a.x+(b.x-a.x)*.42,y:a.y},c2={x:b.x-(b.x-a.x)*.42,y:b.y},u=1-t
 return {x:u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y}
}
function segmentIntersection(a,b,c,e){
 const den=(b.x-a.x)*(e.y-c.y)-(b.y-a.y)*(e.x-c.x)
 if(Math.abs(den)<1e-7)return null
 const t=((c.x-a.x)*(e.y-c.y)-(c.y-a.y)*(e.x-c.x))/den,u=((c.x-a.x)*(b.y-a.y)-(c.y-a.y)*(b.x-a.x))/den
 if(t<0||t>1||u<0||u>1)return null
 return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}
}
function detectWireCrossings(connections,spots){
 const result=[],paths=connections.map(pair=>{const a=spots.get(keyForNode(pair[0])),b=spots.get(keyForNode(pair[1]));return {pair,a,b,left:a&&b?Math.min(a.x,b.x):Infinity,right:a&&b?Math.max(a.x,b.x):-Infinity,top:a&&b?Math.min(a.y,b.y):Infinity,bottom:a&&b?Math.max(a.y,b.y):-Infinity}})
 for(let i=0;i<paths.length;i++)for(let j=i+1;j<paths.length;j++){
  const first=paths[i],second=paths[j],a=first.a,b=first.b,c=second.a,e=second.b
  if(!a||!b||!c||!e||first.right<second.left||second.right<first.left||first.bottom<second.top||second.bottom<first.top)continue
  let hit=null,previous=cubicPoint(a,b,0)
  for(let step=1;step<=18&&!hit;step++){const next=cubicPoint(a,b,step/18),otherStart=cubicPoint(c,e,0);let otherPrevious=otherStart
   for(let otherStep=1;otherStep<=18&&!hit;otherStep++){const otherNext=cubicPoint(c,e,otherStep/18);hit=segmentIntersection(previous,next,otherPrevious,otherNext);otherPrevious=otherNext}
   previous=next
  }
  if(!hit)continue
  const near=[a,b,c,e].some(point=>Math.hypot(point.x-hit.x,point.y-hit.y)<8)
  if(near)continue
  result.push({a:Parts.edgeKey(first.pair),b:Parts.edgeKey(second.pair),x:hit.x,y:hit.y})
 }
 return result
}
function detectRoutedCrossings(wires,paths){
 const result=[]
 for(let i=0;i<wires.length;i++)for(let j=i+1;j<wires.length;j++){
  const a=Parts.edgeKey(wires[i]),b=Parts.edgeKey(wires[j]),first=paths.get(a),second=paths.get(b)
  if(!first||!second)continue
  const found=new Set()
  for(let u=1;u<first.length;u++)for(let v=1;v<second.length;v++){
   const hit=segmentIntersection(first[u-1],first[u],second[v-1],second[v])
   if(!hit||[first[u-1],first[u],second[v-1],second[v]].some(p=>Math.hypot(p.x-hit.x,p.y-hit.y)<.01)||
      [first[0],first.at(-1),second[0],second.at(-1)].some(p=>Math.hypot(p.x-hit.x,p.y-hit.y)<8))continue
   const key=hit.x.toFixed(2)+','+hit.y.toFixed(2)
   if(!found.has(key)){found.add(key);result.push({a,b,...hit})}
  }
 }
 return result
}
function crossingIsConnected(crossing){return Boolean((d.crossings||[]).some(item=>(item.a===crossing.a&&item.b===crossing.b)||(item.a===crossing.b&&item.b===crossing.a))) }
let terminalHits=[]
// Keep the reveal clock across canvas redraws while a new wire is drawn.
const wireRevealStarts=new Map(),wireRevealDuration=1500
const wireRouteCache=new Map()
// Replay is presentation only. Its clock survives SVG redraws during zoom/pan.
let wireReplay=null,wireReplayTimer=null
function stopWireReplay(){
 if(!wireReplay)return
 clearTimeout(wireReplayTimer);wireReplay=null
 window.dispatchEvent(new Event('circuitmind:wire-replay-stopped'))
}
window.CircuitMindReplayWires=()=>{
 if(wireReplay){stopWireReplay();renderCanvas();return false}
 const edges=Parts.edges(d).filter(pair=>!pair.virtual)
 if(!edges.length)return false
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 if(document.body.dataset.wireMotion==='off'||reduced)return false
 const keys=edges.map(pair=>Parts.edgeKey(pair)),step=Math.min(1500,30000/keys.length)
 wireReplay={start:performance.now(),keys,step}
 wireReplayTimer=setTimeout(()=>{stopWireReplay();renderCanvas()},step*keys.length+50)
 renderCanvas();return true
}
function renderCanvas(){
 const all=layout(),b=all[0].p,allConnections=Parts.edges(d),connections=allConnections.filter(pair=>!pair.virtual)
 if(wireReplay&&(connections.length!==wireReplay.keys.length||connections.some((pair,i)=>Parts.edgeKey(pair)!==wireReplay.keys[i])))stopWireReplay()
 if(selectedWire!==null&&!connections[selectedWire])selectedWire=null
 const highlighted=selectedWire===null?new Set():wireNet(selectedWire,connections),junctions=new Map()
 connections.forEach(pair=>pair.forEach(node=>{const id=keyForNode(node);junctions.set(id,(junctions.get(id)||0)+1)}))
 if($('undo'))$('undo').disabled=!past.length;if($('redo'))$('redo').disabled=!future.length
 if($('detach'))$('detach').disabled=!connections.some(pair=>pair.some(n=>n.i===idx))
 if($('rotatePart'))$('rotatePart').disabled=!d.loads[idx]
 $('hint').textContent='Click two pads or drag between them. Click a wire to disconnect. Drag a board to move it.'
 if($('boardInfo'))$('boardInfo').textContent=d.board?(b.name+' · '+b.pads.length+' pads · '+(d.ports?.length||0)+' GPIO on map'):'No controller placed · physical terminals load automatically when a component is added.'
 if($('boardSource'))sourceLink($('boardSource'),b)
 const key=n=>n.i+':'+n.pad
 // Keep a generous screen-space target without changing the documented terminal.
 // The radius is expressed in world units and adapts to the current view scale.
 const zoomScale=Math.max(.1,map.clientWidth/Math.max(view.w,1)),hitRadius=Math.max(12,Math.min(34,17/zoomScale))
 const targetRadius=(p,a)=>{
  const gaps=p.pads.filter(other=>other!==a).map(other=>Math.hypot(Number(other.x)-Number(a.x),Number(other.y)-Number(a.y))).filter(Number.isFinite)
  const nearest=gaps.length?Math.min(...gaps):Infinity
  return nearest===Infinity?hitRadius:Math.max(4,Math.min(hitRadius,nearest/2-1))
 }
 const linked=new Set(connections.flat().map(key)),spots=new Map()
 terminalHits=[]
 let bodies='',contacts='',wires=''
 const wirePaths=new Map()
 const showLegacy=Boolean(d.board)&&!d.loads?.some(l=>Parts.isController?.(l)||l.controller)
 const plans=canvasLabelPlans(all,zoomScale,showLegacy,new Set([...linked,...(selectedPad?[key(selectedPad)]:[])]))
 for(const o of all){
  if(!showLegacy&&o.i<0)continue
  const {p,i}=o,transform=transformPart(o,p,o.angle)
  const selected=selectedParts.has(i)||(!selectedParts.size&&i===idx),locked=Boolean(o.item.locked)
  bodies+='<g data-part="'+i+'" data-selected="'+(selected?'true':'false')+'" data-locked="'+(locked?'true':'false')+'" transform="'+transform+'">'+HardwareArt.art(p)+'<rect class="part-hit" x="0" y="0" width="'+p.w+'" height="'+p.h+'" fill="transparent" pointer-events="all" aria-hidden="true"/>'
  // Exact imported artwork owns its printed identity. Generated symbols and
  // illustrative generic models still receive a readable renderer label.
  if((p.art==='symbol'||p.art==='generic')&&!p.asset)bodies+='<text class="component-label" x="'+(p.w/2)+'" y="-8" font-size="13" text-anchor="middle" fill="#fff">'+HardwareArt.esc(p.name.slice(0,24))+'</text>'
  bodies+='</g>'
  contacts+='<g data-terminal-group="'+i+'" transform="'+transform+'">'
  const labels=plans.get(i)
  p.pads.forEach((a,j)=>{
   const id=key({i,pad:a.id})
   const point=world(o,p,a,o.angle)
   spots.set(id,point)
   terminalHits.push({point,node:{i,pad:a.id},locked:Boolean(a.locked)})
   contacts+=HardwareArt.socket(p,a,'data-node="'+i+'" data-pad="'+j+'"',linked.has(id)||selectedPad&&key(selectedPad)===id,targetRadius(p,a),labels.get(a.id))
  })
  contacts+='</g>'
 }
 const boxes=all.filter(o=>showLegacy||o.i>=0).map(o=>({id:o.i,left:o.left,top:o.top,right:o.left+o.w,bottom:o.top+o.h}))
 const boxKey=JSON.stringify(boxes)
 const routedPath=(from,to,a,z)=>{
  const occupied=[...wirePaths.values()],cacheKey=boxKey+'|'+JSON.stringify([from,to,a.i,z.i,occupied])
  let points=wireRouteCache.get(cacheKey)
  if(!points){
   points=window.CircuitMindWireRouter.route(from,to,boxes,a.i,z.i,10,occupied)
   if(wireRouteCache.size>1000)wireRouteCache.clear()
   if(points)wireRouteCache.set(cacheKey,points)
  }
  // A crowded canvas may have no unobstructed route. Keep the electrical
  // connection visible as a dashed line until components are moved apart.
  return {path:(points||[from,to]).map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' '),resolved:Boolean(points),points}
 }
 connections.forEach(([a,z],i)=>{
  const from=spots.get(key(a)),to=spots.get(key(z))
  if(!from||!to)return
  const h=Parts.ref(d,a).pad,t=Parts.ref(d,z).pad
  const requested=getComputedStyle(map).getPropertyValue('--wire-color').trim()
  const configured=/^#[0-9a-f]{6}$/i.test(requested)?requested:'#53e5c1'
  const color=({ground:'#a3b6ce',power:'#ff6c78'})[h.kind]||(t.label==='SCL'?'#fac85d':configured)
  const route=routedPath(from,to,a,z),path=route.path
  const edge=Parts.edgeKey([a,z]),elapsed=performance.now()-(wireRevealStarts.get(edge)??-Infinity)
  const replaying=Boolean(route.resolved&&wireReplay)
  const replayDelay=replaying?i*wireReplay.step-(performance.now()-wireReplay.start):0
  const revealing=!replaying&&route.resolved&&elapsed<wireRevealDuration
  if(!revealing)wireRevealStarts.delete(edge)
  const revealClass=replaying?' wire-replaying':revealing?' wire-appearing':''
  const drawLength=(route.points||[]).slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-route.points[i].x,p.y-route.points[i].y),0)
  const revealAttrs=replaying?' style="--draw-length:'+Math.max(.01,drawLength)+'px;--draw-width:'+(1.7/zoomScale)+'px;--replay-delay:'+replayDelay/1000+'s;--replay-duration:'+wireReplay.step/1000+'s"':revealing?' style="--draw-length:'+Math.max(.01,drawLength)+'px;--draw-width:'+(1.7/zoomScale)+'px;--draw-duration:'+wireRevealDuration/1000+'s;--draw-delay:-'+Math.max(0,elapsed)/1000+'s"':''
  const flowStyle='--flow-color:'+HardwareArt.esc(color)+(replaying?';--replay-flow-delay:'+Math.max(0,replayDelay+wireReplay.step)/1000+'s':revealing?';--reveal-remaining:'+Math.max(0,wireRevealDuration-elapsed)/1000+'s':'')
  if(route.points)wirePaths.set(Parts.edgeKey([a,z]),route.points)
  wires+='<g data-route="'+(route.resolved?'resolved':'unresolved')+'" data-wire="'+i+'" data-selected="'+highlighted.has(i)+'" data-revealing="'+(revealing||replaying)+'" tabindex="0" role="button" aria-label="Wire '+HardwareArt.esc(h.id+' '+h.label+' to '+t.label)+'. Shift-click to highlight this net."><title>'+HardwareArt.esc(h.id+' '+h.label+' → '+t.label)+' · Click to disconnect · Shift-click to highlight net</title><path class="wire-hit" d="'+path+'" stroke="transparent" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="wire-visible'+revealClass+(highlighted.has(i)?' wire-selected':'')+'"'+revealAttrs+' d="'+path+'" stroke="'+color+'" stroke-dasharray="'+(route.resolved?'none':'5 5')+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+(route.resolved?'<path class="wire-flow'+(replaying?' wire-flow-replay':revealing?' wire-flow-wait':'')+'" style="'+flowStyle+'" d="'+path+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</g>'
 })
 const crossings=detectRoutedCrossings(d.wires||[],wirePaths),crossingMarkup=crossings.map(crossing=>{
  const connected=crossingIsConnected(crossing),id=HardwareArt.esc(crossing.a+'~'+crossing.b)
  return '<g class="wire-crossing" data-crossing="'+id+'" data-connected="'+connected+'" tabindex="0" role="button" aria-label="'+(connected?'Connected junction':'Separate wire crossing')+'. Activate to '+(connected?'separate':'connect')+' these wires."><circle class="wire-crossing-indicator" cx="'+crossing.x+'" cy="'+crossing.y+'" r="'+(connected?4:3)+'"><title>'+(connected?'Connected junction at wire crossing. Click to separate.':'Separate wire crossing. Click to connect explicitly.')+'</title></circle></g>'
 }).join('')
 let junctionMarkup=''
 for(const [id,count] of junctions){if(count<2)continue;const point=spots.get(id);if(!point)continue;junctionMarkup+='<circle class="junction-indicator" data-junction="'+HardwareArt.esc(id)+'" cx="'+point.x+'" cy="'+point.y+'" r="5"><title>Connected junction · '+count+' wires</title></circle>'}
 const startNode=selectedPad||gesture?.node,start=startNode&&spots.get(key(startNode)),end=previewPoint
 let preview='<path id="ghost" class="wire-preview" fill="none"/>'
 if(start&&end){
  // Snap previews use the same obstacle-aware path as a committed wire.
  const snapped=previewTarget&&spots.get(key(previewTarget))
  const route=snapped?routedPath(start,snapped,startNode,previewTarget):null
  const points=route?.points||[start,{x:end.x,y:start.y},end]
  const path=points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ')
  preview='<path id="ghost" class="wire-preview'+(snapped&&route?.resolved?' wire-preview-snapped':'')+'" d="'+path+'" fill="none"/><g class="wire-crosshair"><path d="M'+(end.x-9)+' '+end.y+'H'+(end.x+9)+'M'+end.x+' '+(end.y-9)+'V'+(end.y+9)+'"/></g>'
 }
 const selection=selectionBox?'<rect class="selection-box" x="'+Math.min(selectionBox.x,selectionBox.x2)+'" y="'+Math.min(selectionBox.y,selectionBox.y2)+'" width="'+Math.abs(selectionBox.x2-selectionBox.x)+'" height="'+Math.abs(selectionBox.y2-selectionBox.y)+'" fill="rgba(119,230,210,.12)" stroke="#77e6d2" stroke-dasharray="6 4" pointer-events="none"/>':''
 map.innerHTML='<svg viewBox="'+[view.x,view.y,view.w,view.h].join(' ')+'" font-family="monospace">'+HardwareArt.defs+wires+bodies+crossingMarkup+junctionMarkup+contacts+preview+selection+'</svg>'
 HardwareArt.bind(map)
}
function padNode(t){
 if(!t?.matches('[data-node]'))return null
 const i=Number(t.dataset.node),p=Parts.model(i<0?d:d.loads[i],i<0)
 return {i,pad:p.pads[Number(t.dataset.pad)].id}
}
function terminalCandidatesAtPoint(x,y){
 const svg=map.querySelector('svg'),matrix=svg?.getScreenCTM()
 if(!matrix)return null
 // A component body must remain draggable even when its pins are close.
 // Outside bodies, allow a larger screen-space target for small passives.
 const body=document.elementsFromPoint(x,y).some(el=>el.classList?.contains('part-hit'))
 let nearest=[],best=(body?7:18)**2
 for(const {point,node,locked} of terminalHits){
  if(locked)continue
  const sx=matrix.a*point.x+matrix.c*point.y+matrix.e,sy=matrix.b*point.x+matrix.d*point.y+matrix.f
  const distance=(sx-x)**2+(sy-y)**2
  if(distance<best-0.0001){best=distance;nearest=[node]}
  else if(Math.abs(distance-best)<=0.0001)nearest.push(node)
 }
 return nearest
}
function padAtPoint(x,y){return terminalCandidatesAtPoint(x,y)?.[0]||null}
let terminalPicker=null
function closeTerminalPicker(){
 terminalPicker?.remove();terminalPicker=null
}
function chooseCanvasTerminal(nodes,x,y,onChoose){
 closeTerminalPicker()
 const panel=document.createElement('div')
 panel.className='canvas-terminal-picker';panel.setAttribute('role','dialog')
 panel.setAttribute('aria-label','Choose a physical terminal')
 const title=document.createElement('strong');title.textContent='Choose terminal'
 const note=document.createElement('p');note.textContent='These terminals share a position. Select the intended pin.'
 panel.append(title,note)
 for(const node of nodes){
  const item=node.i<0?d:d.loads[node.i],model=Parts.model(item,node.i<0)
  const pin=model.pads.find(p=>p.id===node.pad)
  const button=document.createElement('button');button.type='button'
  button.textContent=(pin?.label||'Unnamed')+' · '+node.pad
  button.addEventListener('click',()=>{closeTerminalPicker();onChoose(node)})
  panel.append(button)
 }
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel'
 cancel.addEventListener('click',closeTerminalPicker);panel.append(cancel)
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeTerminalPicker()}})
 document.body.append(panel);terminalPicker=panel
 const rect=panel.getBoundingClientRect()
 panel.style.left=Math.max(8,Math.min(x+10,window.innerWidth-rect.width-8))+'px'
 panel.style.top=Math.max(8,Math.min(y+10,window.innerHeight-rect.height-8))+'px'
 panel.querySelector('button')?.focus()
}
document.addEventListener('pointerdown',e=>{if(terminalPicker&&!terminalPicker.contains(e.target))closeTerminalPicker()},true)
function terminalWorld(n){
 if(!n)return null
 const item=n.i<0?d:d.loads[n.i],p=Parts.model(item,n.i<0),o=layout()[n.i+1],a=p.pads.find(pad=>pad.id===n.pad)
 return o&&a?world(o,p,a,o.angle):null
}
// Overview labels can be suppressed when they would overlap. A focused pin
// always has a readable callout at its actual electrical attachment point.
window.CircuitMindSpotlightTerminal=(i,pad)=>{
 const svg=map.querySelector('svg')
 if(!svg)return
 svg.querySelector('[data-pin-spotlight]')?.remove()
 if(pad===null||pad===undefined)return
 const item=i<0?d:d.loads[i]
 if(!item)return
 const p=Parts.model(item,i<0),pin=p.pads.find(a=>a.id===pad),point=terminalWorld({i,pad})
 if(!pin||!point)return
 const ns='http://www.w3.org/2000/svg',make=(tag,attrs)=>{
  const el=document.createElementNS(ns,tag)
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value))
  return el
 }
 const scale=Math.max(.1,map.clientWidth/view.w),font=13/scale
 const formatted=globalThis.CircuitMindPinLabel?.format(pin.label)
 const name=formatted?.text||pin.label||'Name unknown',width=Math.min(view.w-12/scale,(name.length*7.9+20)/scale),height=25/scale
 let x=point.x+14/scale
 if(x+width>view.x+view.w-4/scale)x=point.x-width-14/scale
 x=Math.max(view.x+4/scale,Math.min(x,view.x+view.w-width-4/scale))
 const y=Math.max(view.y+4/scale,Math.min(point.y-height/2,view.y+view.h-height-4/scale))
 const group=make('g',{'data-pin-spotlight':'true','pointer-events':'none'})
 group.append(make('circle',{cx:point.x,cy:point.y,r:7/scale,fill:'none',stroke:'#e75838','stroke-width':2/scale}))
 group.append(make('path',{d:'M'+point.x+' '+point.y+' L'+Math.max(x,Math.min(point.x,x+width))+' '+(y+height/2),stroke:'#e75838','stroke-width':1.5/scale}))
 group.append(make('rect',{x,y,width,height,rx:4/scale,fill:'#183445',stroke:'#e75838','stroke-width':1/scale}))
 const label=make('text',{x:x+8/scale,y:y+17/scale,'font-size':font,fill:'#fff','font-family':'monospace'})
 if(formatted?.activeLow)label.setAttribute('text-decoration','overline')
 const connectorId=String(pin.id||'').match(/^connector\d+$/i)||String(pin.number||'').match(/^connector\d+$/i)
 const detail=make('title',{});detail.textContent=name+(formatted?.activeLow?' · active low':'')+' · source label '+pin.label+' · source ID '+pin.id+(connectorId?' · connector identifier, not a manufacturer pin number':'');group.append(detail);label.textContent=name;group.append(label);svg.append(group)
}
window.CircuitMindLocateTerminal=(i,pad)=>{
 const point=terminalWorld({i,pad})
 if(!point)return false
 autoFrame=false
 const scale=Math.max(.1,map.clientWidth/view.w),factor=Math.min(1,scale/1.5)
 const w=view.w*factor,h=view.h*factor
 Object.assign(view,{x:point.x-w/2,y:point.y-h/2,w,h})
 renderCanvas()
 window.CircuitMindSpotlightTerminal(i,pad)
 return true
}
for(const event of ['pointerover','focusin'])map.addEventListener(event,e=>{
  if(event==='focusin'&&!e.target.matches?.(':focus-visible'))return
 const hit=e.target.closest?.('[data-node]')
 if(hit){const node=padNode(hit);if(node)window.CircuitMindSpotlightTerminal(node.i,node.pad)}
})
for(const event of ['pointerout','focusout'])map.addEventListener(event,e=>{
 if(e.target.closest?.('[data-node]'))window.CircuitMindSpotlightTerminal(0,null)
})
function describe(n){
 const r=Parts.ref(d,n)
 return r.item.name+' · '+(globalThis.CircuitMindPinLabel?.format(r.pad.label).text||'Name unknown')+' · '+(r.pad.detail||r.pad.kind)
}
function keyForNode(n){return n.i+':'+n.pad}
function wireNet(seed,connections){
 const result=new Set(),queue=[seed],byEndpoint=new Map()
 connections.forEach((pair,index)=>pair.forEach(node=>{const id=keyForNode(node),list=byEndpoint.get(id)||[];list.push(index);byEndpoint.set(id,list)}))
 while(queue.length){const index=queue.pop();if(result.has(index)||!connections[index])continue;result.add(index);for(const node of connections[index])for(const other of byEndpoint.get(keyForNode(node))||[])if(!result.has(other))queue.push(other)}
 return result
}
function disconnectWire(index){
 const pair=Parts.edges(d)[index];if(!pair)return
 const state=snapshot();Parts.connect(d,...pair,true);selectedWire=null;remember(state);edit();$('hint').textContent='Wire disconnected. Shift-click another wire to highlight its net.'
}
function selectedLayout(){return layout().filter(o=>selectedParts.has(o.i))}
function groupPlacementAvailable(group,positions){
 const legacyVisible=Boolean(d.board)&&!d.loads.some(l=>Parts.isController?.(l)||l.controller)
 const ignored=new Set(group),occupied=layout().filter(o=>(o.i>=0||legacyVisible)&&!ignored.has(o.i)).map(o=>placementBox(o.p,o.left,o.top,o.angle))
 const candidates=positions.map(item=>placementBox(item.p,item.x,item.y,item.angle))
 for(let i=0;i<candidates.length;i++){
  if(occupied.some(box=>boxesOverlap(candidates[i],box)))return false
  for(let j=0;j<i;j++)if(boxesOverlap(candidates[i],candidates[j]))return false
 }
 return true
}
function selectedMovableParts(){
 const targets=[...selectedParts].filter(i=>i>=0&&d.loads[i]&&!d.loads[i].locked)
 if(!targets.length&&idx>=0&&d.loads[idx]&&!d.loads[idx].locked)targets.push(idx)
 return targets
}
function commitGroupPositions(targets,positions,message){
 if(targets.length<2){$('hint').textContent='Select at least two unlocked components.';return false}
 if(!groupPlacementAvailable(targets,positions)){$('hint').textContent='Arrangement blocked: keep the selected physical bounds clear.';return false}
 const state=snapshot()
 positions.forEach(item=>Object.assign(d.loads[item.i],{x:item.x,y:item.y}))
 remember(state);edit();$('hint').textContent=message;return true
}
function alignSelection(axis){
 const targets=selectedMovableParts(),items=targets.map(i=>({i,...layout()[i+1]}))
 if(targets.length<2){$('hint').textContent='Select at least two unlocked components.';return}
 const target=axis==='left'?Math.min(...items.map(item=>item.left)):Math.min(...items.map(item=>item.top))
 const positions=items.map(item=>({i:item.i,x:axis==='left'?snapWorld(target):item.left,y:axis==='top'?snapWorld(target):item.top,angle:item.angle,p:item.p}))
 commitGroupPositions(targets,positions,axis==='left'?'Selected components aligned left.':'Selected components aligned top.')
}
function distributeSelection(axis){
 const targets=selectedMovableParts(),items=targets.map(i=>({i,...layout()[i+1]})).sort((a,b)=>(axis==='x'?a.left:a.top)-(axis==='x'?b.left:b.top))
 if(items.length<3){$('hint').textContent='Select at least three unlocked components.';return}
 const start=axis==='x'?items[0].left:items[0].top,end=axis==='x'?items.at(-1).left:items.at(-1).top,step=(end-start)/(items.length-1)
 const positions=items.map((item,index)=>({i:item.i,x:axis==='x'?snapWorld(start+step*index):item.left,y:axis==='y'?snapWorld(start+step*index):item.top,angle:item.angle,p:item.p}))
 commitGroupPositions(targets,positions,axis==='x'?'Selected components distributed horizontally.':'Selected components distributed vertically.')
}
function nudgeSelection(dx,dy){
 const targets=selectedMovableParts(),items=targets.map(i=>({i,...layout()[i+1]}))
 if(!items.length)return
 const step=snapEnabled?16:1,state=snapshot(),positions=items.map(item=>({i:item.i,x:snapWorld(item.left+dx*step),y:snapWorld(item.top+dy*step),angle:item.angle,p:item.p}))
 if(!groupPlacementAvailable(targets,positions)){$('hint').textContent='Nudge blocked: keep the selected physical bounds clear.';return}
 positions.forEach(item=>Object.assign(d.loads[item.i],{x:item.x,y:item.y}));remember(state);edit();$('hint').textContent='Selected components moved '+(dx<0?'left':dx>0?'right':dy<0?'up':'down')+'.'
}
function toggleLock(){
 const targets=[...selectedParts].filter(i=>i>=0)
 if(!targets.length&&idx>=0)targets.push(idx)
 if(!targets.length)return
 remember();const next=targets.some(i=>!d.loads[i]?.locked);targets.forEach(i=>{if(d.loads[i])d.loads[i].locked=next});edit();$('hint').textContent=next?'Selected components locked.':'Selected components unlocked.'
}
function duplicateSelection(){
 const targets=[...selectedParts].filter(i=>i>=0&&!d.loads[i]?.locked);if(!targets.length&&idx>=0&&!d.loads[idx]?.locked)targets.push(idx)
 if(!targets.length){$('hint').textContent='Select an unlocked component to duplicate.';return}
 remember();const added=[],offset=32
 for(const i of targets){const source=d.loads[i],copy=structuredClone(source);copy.instanceId='instance-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);copy.x=(source.x??515)+offset;copy.y=(source.y??35)+offset;if(copy.signals)copy.signals.forEach(signal=>{signal.pin=NaN});if(copy.bus){copy.pin=NaN;copy.clock=NaN}delete copy.wires;d.loads.push(copy);added.push(d.loads.length-1)}
 idx=added[added.length-1];selectedParts.clear();added.forEach(i=>selectedParts.add(i));edit();fit();$('hint').textContent=added.length+' independent component'+(added.length===1?'':'s')+' duplicated.'
}
function connectCanvasTerminals(first,last,remove=false,animate=false){
 const result=Parts.connect(d,first,last,remove)
 if(animate&&!remove){
  if(wireRevealStarts.size>500)wireRevealStarts.clear()
  wireRevealStarts.set(Parts.edgeKey([first,last]),performance.now())
 }
 return result
}
function wire(first,last){
 if((first&&Parts.ref(d,first)?.pad?.locked)||(last&&Parts.ref(d,last)?.pad?.locked)){
  selectedPad=null;renderCanvas();$('hint').textContent='This terminal is reserved or unavailable for wiring.';return
 }
 if(!first||!last||first.i===last.i&&first.pad===last.pad){
  selectedPad=last||first;renderCanvas()
  $('hint').textContent=describe(selectedPad)+' — select another pad or press Escape.'
  return
 }
 selectedPad=null
 try{
  const state=snapshot()
  connectCanvasTerminals(first,last,false,true)
  remember(state);idx=Math.max(first.i,last.i,0);edit()
  $('hint').textContent=describe(first)+' → '+describe(last)
 }catch(e){renderCanvas();$('hint').textContent=e.message}
}
// The inspector can select a specific terminal even when source pads share
// coordinates. Coincident terminals remain distinct until explicitly wired.
window.CircuitMindSelectTerminal=(i,pad)=>{
 const node={i,pad}
 const pin=Parts.ref(d,node)?.pad
 if(!pin||pin.locked)return false
 if(selectedPad)wire(selectedPad,node)
 else wire(null,node)
 return true
}
map.onkeydown=e=>{
 const crossingNode=e.target.closest?.('[data-crossing]')
 if(crossingNode&&['Enter',' '].includes(e.key)){e.preventDefault();toggleCrossingAt(crossingNode);return}
 const wireNode=e.target.closest?.('[data-wire]')
 if(wireNode&&['Delete','Backspace'].includes(e.key)){e.preventDefault();disconnectWire(Number(wireNode.dataset.wire));return}
 if(['Enter',' '].includes(e.key)&&padNode(e.target)){
  e.preventDefault();const t=e.target,sel='[data-node="'+t.dataset.node+'"][data-pad="'+t.dataset.pad+'"]'
  wire(selectedPad,padNode(t));map.querySelector(sel)?.focus()
 }
}
function toggleCrossingAt(node){
 const parts=String(node?.dataset.crossing||'').split('~');if(parts.length!==2)return
 const state=snapshot(),connected=Parts.toggleCrossing(d,parts[0],parts[1]);remember(state);draw();$('hint').textContent=connected?'Wire crossing connected explicitly. Click it again to separate the wires.':'Wire crossing left separate.'
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(selectedPad){selectedPad=null;renderCanvas()}if(selectedWire!==null){selectedWire=null;renderCanvas()}}})
map.onmouseover=map.onfocusin=e=>{
 const n=padNode(e.target)
 if(n&&!selectedPad)$('hint').textContent=describe(n)
}
map.onpointerdown=e=>{
 if(gesture||e.button!==0)return
 const p=point(e),t=e.target,candidates=t?.closest?.('[data-part]')?[]:(terminalCandidatesAtPoint(e.clientX,e.clientY)||[]),node=candidates[0]||null
 const screenElements=document.elementsFromPoint(e.clientX,e.clientY)
 const crossing=t?.closest?.('[data-crossing]')||screenElements.map(el=>el.closest?.('[data-crossing]')).find(Boolean)
 if(crossing){toggleCrossingAt(crossing);return}
 if(candidates.length>1){
  chooseCanvasTerminal(candidates,e.clientX,e.clientY,chosen=>wire(selectedPad,chosen));return
 }
 const part=t?.closest?.('[data-part]')||screenElements.map(el=>el.closest?.('[data-part]')).find(Boolean)
 const wireElement=t?.closest?.('[data-wire]')||screenElements.map(el=>el.closest?.('[data-wire]')).find(Boolean)
 if(wireElement&&!node&&!part){
  const wireIndex=Number(wireElement.dataset.wire)
  if(e.shiftKey||e.altKey){selectedWire=wireIndex;selectedPad=null;renderCanvas();$('hint').textContent='Net highlighted. Click a wire to disconnect it, or press Escape to clear.';return}
  disconnectWire(wireIndex);return
 }
 if(selectedWire!==null){selectedWire=null;renderCanvas()}
 if(!node&&selectedPad){selectedPad=null;renderCanvas()}
 if(e.shiftKey&&!node&&!part){if(e.isPrimary&&e.pointerId)map.setPointerCapture(e.pointerId);selectionBox={x:p.x,y:p.y,x2:p.x,y2:p.y};gesture={id:e.pointerId,p,selecting:true};renderCanvas();return}
 if(!part&&!node){selectedParts.clear();renderCanvas()}
 if(multiSelectMode&&part&&!node){
  const selectedIndex=Number(part.dataset.part)
  if(selectedParts.has(selectedIndex))selectedParts.delete(selectedIndex);else selectedParts.add(selectedIndex)
  if(selectedIndex>=0)idx=selectedIndex
  renderCanvas();$('hint').textContent=selectedParts.size+' component'+(selectedParts.size===1?'':'s')+' selected. Turn off Multi-select, then drag to move the group.'
  return
 }
 if(e.isPrimary&&e.pointerId)map.setPointerCapture(e.pointerId)
 const g=gesture={id:e.pointerId,p,state:snapshot(),node}
 previewPoint=node?point(e):null;previewTarget=null
 if(part){
  g.i=Number(part.dataset.part);g.origin=layout()[g.i+1]
  if(e.shiftKey){const previous=idx;if(!selectedParts.size&&previous>=0&&previous!==g.i)selectedParts.add(previous);if(selectedParts.has(g.i))selectedParts.delete(g.i);else selectedParts.add(g.i);idx=g.i;gesture=null;renderCanvas();return}
  if(!selectedParts.has(g.i)){selectedParts.clear();selectedParts.add(g.i)}
  if(g.i>=0)idx=g.i
  window.CircuitMindWarningUI?.evaluate('selection')
  g.group=[...selectedParts];g.origins=new Map(selectedLayout().map(item=>[item.i,item]));g.locked=g.group.some(i=>i>=0&&d.loads[i]?.locked)
 }
}
let wireHoverFrame=0,wireHoverPoint=null
map.onpointermove=e=>{
 const g=gesture
 if(!g){
  if(selectedPad){
   wireHoverPoint={clientX:e.clientX,clientY:e.clientY}
   if(!wireHoverFrame)wireHoverFrame=requestAnimationFrame(()=>{
    wireHoverFrame=0
    if(!selectedPad||gesture||!wireHoverPoint)return
    previewTarget=padAtPoint(wireHoverPoint.clientX,wireHoverPoint.clientY)
    previewPoint=terminalWorld(previewTarget)||point(wireHoverPoint);renderCanvas()
   })
  }
  return
 }
 if(g.id!==e.pointerId)return
 // A browser can deliver a final hover move after a captured pointer has
 // already been released. Never treat that stale, buttonless event as a pan
 // or component drag; clear the gesture so the next real pointer-down can
 // start a fresh interaction.
 if(e.buttons===0){gesture=null;previewPoint=null;selectionBox=null;return}
 const p=point(e)
 if(g.selecting){selectionBox.x2=p.x;selectionBox.y2=p.y;renderCanvas();return}
 if(g.node){previewTarget=padAtPoint(e.clientX,e.clientY);previewPoint=terminalWorld(previewTarget)||p;renderCanvas();return}
 if(g.origin){
  if(g.locked){$('hint').textContent='Placement blocked: unlock the selected component first.';return}
  const dx=p.x-g.p.x,dy=p.y-g.p.y,group=g.group||[g.i],positions=[]
  for(const i of group){const origin=g.origins?.get(i)||g.origin;if(!origin)continue;const profile=Parts.model(i<0?d:d.loads[i],i<0),angle=i<0?(d.angle||0):(d.loads[i].angle||0);positions.push({i,p:profile,angle,x:snapWorld(origin.left+dx),y:snapWorld(origin.top+dy),origin})}
  if(group.length>1){
   if(!groupPlacementAvailable(group,positions)){$('hint').textContent='Placement blocked: keep the selected physical bounds clear.';return}
   positions.forEach(item=>{if(item.i<0)Object.assign(d,{boardX:item.x,boardY:item.y});else Object.assign(d.loads[item.i],{x:item.x,y:item.y})});g.moved=true;renderCanvas();return
  }
  const requestedX=snapWorld(g.origin.x+dx),requestedY=snapWorld(g.origin.y+dy)
  // Keep dragged artwork and its documented terminals inside the current
  // world viewport. This prevents a valid component from becoming visually
  // unreachable after a large pointer move, while preserving its geometry.
  const margin=16,minX=view.x+margin,minY=view.y+margin,maxX=view.x+view.w-g.origin.w-margin,maxY=view.y+view.h-g.origin.h-margin
  const x=boundedWorld(requestedX,minX,maxX),y=boundedWorld(requestedY,minY,maxY)
  const movedProfile=Parts.model(g.i<0?d:d.loads[g.i],g.i<0),movedAngle=g.i<0?(d.angle||0):(d.loads[g.i].angle||0)
  if(placementAvailable(movedProfile,x,y,movedAngle,g.i)){
   if(g.i<0)Object.assign(d,{boardX:x,boardY:y})
   else Object.assign(d.loads[g.i],{x,y})
   g.moved=true
  }else $('hint').textContent='Placement blocked: keep the physical bounds clear of another component.'
 }else{autoFrame=false;view.x+=g.p.x-p.x;view.y+=g.p.y-p.y}
 renderCanvas()
}
map.onpointerup=e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 gesture=null
 if(g.selecting){const box={left:Math.min(selectionBox.x,selectionBox.x2),right:Math.max(selectionBox.x,selectionBox.x2),top:Math.min(selectionBox.y,selectionBox.y2),bottom:Math.max(selectionBox.y,selectionBox.y2)};selectedParts.clear();layout().forEach(item=>{const candidate=placementBox(item.p,item.left,item.top,item.angle,0);if(boxesOverlap(box,candidate))selectedParts.add(item.i)});selectionBox=null;idx=[...selectedParts].find(i=>i>=0)??idx;renderCanvas();return}
 const end=padAtPoint(e.clientX,e.clientY)
 previewPoint=null;previewTarget=null
 if(g.node){
  const candidates=terminalCandidatesAtPoint(e.clientX,e.clientY)||[]
  if(candidates.length>1){
   chooseCanvasTerminal(candidates,e.clientX,e.clientY,chosen=>wire(g.node,chosen));return
  }
  if(end&&(end.i!==g.node.i||end.pad!==g.node.pad))wire(g.node,end)
  else wire(selectedPad,g.node)
  return
 }
 if(g.moved)remember(g.state)
 else if(g.i>=0){selectedParts.clear();selectedParts.add(g.i)}
 edit()
}
map.onpointercancel=()=>{
 previewPoint=null;previewTarget=null
 selectionBox=null
 if(gesture){d=gesture.state.d;idx=gesture.state.idx;gesture=null;edit()}
}
map.onpointerleave=()=>{
 if(wireHoverFrame)cancelAnimationFrame(wireHoverFrame)
 wireHoverFrame=0;wireHoverPoint=null
 if(!gesture&&previewPoint){previewPoint=null;previewTarget=null;renderCanvas()}
}
if($('rotateBoard'))$('rotateBoard').onclick=()=>{
 const p=Parts.model(d,true),next=((d.angle||0)+90)%360,o=layout()[0]
 if(!placementAvailable(p,o.left,o.top,next,-1)){ $('hint').textContent='Rotation blocked: physical bounds would overlap another component.';return }
 remember();d.angle=next;edit();fit()
}
if($('rotatePart'))$('rotatePart').onclick=()=>{
 const l=d.loads[idx];if(!l)return
 const p=Parts.model(l),next=((l.angle||0)+90)%360,o=layout()[idx+1]
 if(!placementAvailable(p,o.left,o.top,next,idx)){ $('hint').textContent='Rotation blocked: physical bounds would overlap another component.';return }
 remember();l.angle=next;edit();fit()
}
if($('snapToggle')){$('snapToggle').setAttribute('aria-pressed',String(snapEnabled));$('snapToggle').textContent='Snap: '+(snapEnabled?'on':'off');$('snapToggle').onclick=()=>{snapEnabled=!snapEnabled;$('snapToggle').setAttribute('aria-pressed',String(snapEnabled));$('snapToggle').textContent='Snap: '+(snapEnabled?'on':'off');try{localStorage.cmCanvasSnap=snapEnabled?'on':'off'}catch{};$('hint').textContent=snapEnabled?'Snap-to-grid enabled (16 world units).':'Snap-to-grid disabled.'}}
if($('duplicatePart'))$('duplicatePart').onclick=duplicateSelection
if(!$('multiSelectToggle')&&$('duplicatePart')){const button=document.createElement('button');button.id='multiSelectToggle';button.type='button';button.setAttribute('aria-pressed','false');button.textContent='Multi-select';$('duplicatePart').after(button)}
if($('multiSelectToggle'))$('multiSelectToggle').onclick=()=>{multiSelectMode=!multiSelectMode;$('multiSelectToggle').setAttribute('aria-pressed',String(multiSelectMode));$('multiSelectToggle').textContent='Multi-select: '+(multiSelectMode?'on':'off');$('hint').textContent=multiSelectMode?'Tap components to add or remove them from the group.':'Multi-select disabled. Drag the selected group to move it.'}
if($('lockPart'))$('lockPart').onclick=toggleLock
if($('alignLeft'))$('alignLeft').onclick=()=>alignSelection('left')
if($('alignTop'))$('alignTop').onclick=()=>alignSelection('top')
if($('distributeX'))$('distributeX').onclick=()=>distributeSelection('x')
if($('distributeY'))$('distributeY').onclick=()=>distributeSelection('y')
if($('highlightNet'))$('highlightNet').onclick=()=>{
 const connections=Parts.edges(d),candidate=selectedWire!==null?selectedWire:connections.findIndex(pair=>pair.some(node=>node.i===idx))
 if(candidate<0){$('hint').textContent='Select or create a wire before highlighting its net.';return}
 selectedWire=candidate;renderCanvas();$('hint').textContent='Net highlighted. Shift-click a wire to change the highlighted net.'
}
if($('clearNetHighlight'))$('clearNetHighlight').onclick=()=>{selectedWire=null;renderCanvas();$('hint').textContent='Net highlight cleared.'}
document.addEventListener('keydown',e=>{if($('Studio').hidden||e.target.matches('input,select,textarea')||!(e.ctrlKey||e.metaKey))return;const key=e.key.toLowerCase();if(key==='d'){e.preventDefault();duplicateSelection()}else if(key==='l'){e.preventDefault();toggleLock()}})
map.addEventListener('keydown',e=>{if($('Studio').hidden||e.target.matches('input,select,textarea'))return;const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();nudgeSelection(...delta)})
if($('boardMenu'))$('boardMenu').onchange=e=>{
 const p=Parts.get(e.target.value)
 if(p)chooseHardware(p)
 e.target.value=''
}
if($('boardMenu'))for(const p of Parts.definitions)$('boardMenu').add(new Option((p.type==='board'?'New circuit · ':'Add · ')+p.name,p.id))
if($('viewBoards'))$('viewBoards').onclick=()=>{$('library').open=true;$('filter').value='ESP32';$('vendor').value='built';library();$('filter').focus();$('filter').select()}

renderCanvas()
if(typeof window!=='undefined'){
 window.chooseHardware=chooseHardware
 window.renderCanvas=renderCanvas
 window.fitCanvas=fit
 window.CircuitMindCanvasReady=true
}

