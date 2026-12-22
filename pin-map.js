// Read-only, expanded physical pin map. Coordinates come from the same
// component definition used by the canvas and electrical netlist.
(function(root){
 'use strict'
 // Keep function evidence separate from physical position evidence. A PCB
 // solder pad and an assembled connector mating point are different things.
 function terminalEvidence(part,current){
  const secure=v=>{try{return new URL(v).protocol==='https:'?v:null}catch{return null}}
  const same=!!current&&part.id===current.id&&part.variant===current.variant&&
   part.asset===current.asset&&part.w===current.w&&part.h===current.h&&
   Array.isArray(part.pads)&&part.pads.length===current.pads.length&&part.pads.every(p=>
    current.pads.some(q=>q.id===p.id&&q.label===p.label&&q.x===p.x&&q.y===p.y))
  const evidence=same?current.libraryElectricalEvidence:null, pkg=evidence?.packagePinout
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const formatter=root.CircuitMindPinLabel||(typeof require==='function'?require('./pin-label'):null)
  const packageOK=pkg?.scope==='manufacturer-package-pinout'&&pkg.totalPins===part.pads.length&&
   pkg.matchedPins===part.pads.length&&signature?.(part.pads.map(p=>[p.id,p.label,p.x,p.y]))===pkg.signature
  return (part.pads||[]).map(pin=>{
   const board=same?current.pads.find(p=>p.id===pin.id)?.positionEvidence:null
   const header=same?(current.pads.find(p=>p.id===pin.id)?.headerDocumentation||pin.headerDocumentation):null
   const boardSource=secure(current?.boardPinEvidence?.source)
   const functionSource=packageOK?secure(pkg.source):
    board&&board.label===pin.label?boardSource:
    header?.status==='function-matched'?secure(header.source):null
   const positionSource=board?.status==='board-position-matched'&&board.label===pin.label?boardSource:null
   return {id:pin.id,label:formatter?.format(pin.label).text||pin.label,functionSource,positionSource,
    position:positionSource?'Manufacturer PCB pad':packageOK&&secure(pkg.source)?'Package projection':'Unverified',
    boardPad:positionSource?board.boardPad:null}
  })
 }
 function layout(part){
  // Illustrated board headers have measured image centers. Keep their labels
  // beside the corresponding row, including the first and last pins.
  if(part.pads?.length&&part.pads.every(p=>p.illustrationPosition?.status==='source-image-center-matched'&&/^J[13]\.\d+$/.test(p.id))){
   const pins=part.pads,ys=[...new Set(pins.map(p=>p.y))].sort((a,b)=>a-b)
   const gaps=ys.slice(1).map((y,i)=>y-ys[i]).filter(g=>g>1)
   const scale=Math.max(Math.min(440/part.w,300/part.h),22/Math.min(...gaps))
   const label=p=>p.gpio!=null?(p.label==='TX'||p.label==='RX'?p.label+' / GPIO'+p.gpio:'GPIO'+p.gpio):String(p.label||'Name unknown')
   const margin=Math.max(100,...pins.map(p=>label(p).length*8+24))
   const left=margin+24,top=22,bw=part.w*scale
   const entries=pins.map(pin=>{
    const side=pin.id.startsWith('J1.')?0:1,x=left+pin.x*scale,y=top+pin.y*scale
    return {pin,label:label(pin),side,x,y,labelX:side?left+bw+18:left-18,labelY:y,anchor:side?'start':'end'}
   })
   return {width:left+bw+margin+24,height:top+part.h*scale+22,left,top,scale,entries}
  }
  const pins=part.pads||[],scale=Math.min(440/Math.max(part.w,1),300/Math.max(part.h,1))
  const sides=[[],[],[],[]],label=p=>globalThis.CircuitMindPinLabel?.format(p.label).text||String(p.label||'Name unknown')
  // Interior rows on display modules and connectors often run across the
  // artwork. Route their labels vertically instead of across neighboring pins.
  const interiorRows=[]
  for(const pin of [...pins].sort((a,b)=>a.y-b.y)){
   let row=interiorRows.find(r=>Math.abs(r[0].y-pin.y)<=part.h*.015)
   if(!row){row=[];interiorRows.push(row)}
   row.push(pin)
  }
  const rowSides=new Map()
  for(const row of interiorRows){
   const ordered=[...row].sort((a,b)=>a.x-b.x)
   if(row.length<4||ordered.at(-1).x-ordered[0].x<part.w*.55)continue
   ordered.forEach((pin,i)=>{
    const ratio=pin.y/Math.max(part.h,1)
    if(ratio>.18&&ratio<.82)rowSides.set(pin,ratio<.35?2:ratio>.65?3:i%2?3:2)
   })
  }
  for(const pin of pins){
   const edge=rowSides.get(pin)??(pin.y<=part.h*.18?2:pin.y>=part.h*.82?3:pin.x<part.w/2?0:1)
   sides[edge].push(pin)
  }
  for(let i=0;i<4;i++)sides[i].sort((a,b)=>i<2?a.y-b.y||a.x-b.x:a.x-b.x||a.y-b.y)
  const bw=part.w*scale,bh=part.h*scale
  const margin=Math.max(100,...pins.map(p=>label(p).length*8+22))
  const lanes=[[],[],[],[]]
  for(const side of [2,3])for(const pin of sides[side]){
   const x=pin.x*scale,half=label(pin).length*3.8+5
   let lane=lanes[side].findIndex(end=>end<=x-half)
   if(lane<0)lane=lanes[side].length
   lanes[side][lane]=x+half
  }
  const upper=lanes[2].length*22+18,lower=lanes[3].length*22+18
  const middle=Math.max(80,bh,Math.max(sides[0].length,sides[1].length)*22+12)
  const left=margin+24,top=upper+(middle-bh)/2,width=left+bw+margin+24,height=upper+middle+lower
  const entries=[]
  for(const side of [0,1]){
   const list=sides[side]
   list.forEach((pin,i)=>entries.push({pin,label:label(pin),side,x:left+pin.x*scale,y:top+pin.y*scale,
    labelX:side?left+bw+18:left-18,labelY:upper+(middle-(list.length-1)*22)/2+i*22,anchor:side?'start':'end'}))
  }
  for(const side of [2,3]){
   const ends=[]
   for(const pin of sides[side]){
    const x=left+pin.x*scale,half=label(pin).length*3.8+5
    let lane=ends.findIndex(end=>end<=x-half)
    if(lane<0)lane=ends.length
    ends[lane]=x+half
    entries.push({pin,label:label(pin),side,x,y:top+pin.y*scale,labelX:x,
     labelY:side===2?upper-10-lane*22:upper+middle+10+lane*22,anchor:'middle'})
   }
  }
  return {width,height,left,top,scale,entries}
 }
 function open(part,{art,locate,layoutView=false}){
  const pcb=part.boardLayoutEvidence
  const displayPart=layoutView&&pcb?{
   ...part,w:pcb.width*10,h:pcb.height*10,asset:pcb.asset,assetStatus:'source-pcb-layout',
   pads:part.pads.flatMap(pin=>{const pos=pcb.pins.find(p=>p.id===pin.id);return pos?[{...pin,x:pos.x*pcb.width*10,y:pos.y*pcb.height*10}]:[]})
  }:part
  const ns='http://www.w3.org/2000/svg',plan=layout(displayPart)
  const el=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
  const dialog=document.createElement('dialog');dialog.className='physical-pin-map'
  const header=document.createElement('header'),title=document.createElement('h2'),close=document.createElement('button')
  title.textContent=part.name+' · physical pin map';close.type='button';close.textContent='Close'
  close.onclick=()=>dialog.close();header.append(title,close)
  const help=document.createElement('p');help.textContent='Select a pin name to locate its terminal. Hover for the source identifier and position verification status. Positions remain unverified unless explicitly matched to a board source.'
  const scroll=document.createElement('div');scroll.className='physical-pin-map-scroll'
  const svg=el('svg',{viewBox:'0 0 '+plan.width+' '+plan.height,width:plan.width,height:plan.height,'aria-label':'Physical terminal map'})
  const body=el('g',{transform:'translate('+plan.left+' '+plan.top+') scale('+plan.scale+')'})
  body.innerHTML=art(displayPart);svg.append(body)
  for(const entry of plan.entries){
   const {x,y,label,side,labelX,labelY,pin,anchor}=entry
   const g=el('g',{tabindex:0,role:'button','aria-label':'Locate '+label+', source ID '+pin.id,'data-pin-id':pin.id,class:'pin-map-entry'})
   const title=el('title')
   title.textContent=label+' · source label '+pin.label+' · source ID '+pin.id+' · '+(layoutView?'Manufacturer PCB pad center':pin.positionEvidence?.status||(pin.illustrationPosition?'Manufacturer illustration center matched; PCB position unverified':'manufacturer position unverified'))+(pin.positionEvidence?' · '+pin.positionEvidence.boardPad:'')+(pin.positionEvidence?.seriesPath?' · Via '+pin.positionEvidence.seriesPath.element+' to '+pin.positionEvidence.seriesPath.toNet:'')
   g.append(title)
   const endX=side<2?(side?labelX-8:labelX+8):labelX,endY=side===2?labelY+7:side===3?labelY-9:labelY
   const leader=el('path',{d:'M'+x+' '+y+' L'+endX+' '+endY,fill:'none',stroke:'#829ba9','stroke-width':1})
   const dot=el('circle',{cx:x,cy:y,r:3,fill:'#e5b774',stroke:'#263a48','stroke-width':1})
   const text=el('text',{x:labelX,y:labelY+4,'text-anchor':anchor,'font-size':13,fill:'currentColor'})
   if(globalThis.CircuitMindPinLabel?.format(pin.label).activeLow)text.setAttribute('text-decoration','overline')
   text.textContent=label
   const hit=el('rect',{x:side===2||side===3?labelX-label.length*4-5:side?labelX-5:labelX-label.length*8-5,y:labelY-10,width:label.length*8+10,height:20,fill:'transparent'})
   g.append(leader,dot,text,hit)
   const select=()=>{dialog.close();locate(pin.id)}
   g.addEventListener('click',select);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}})
   svg.append(g)
  }
  scroll.append(svg);dialog.append(header,help)
  const agreement=document.createElement('p')
  const headerDoc=root.CircuitMindHeaderDocumentation?.apply(part)?.headerDocumentation
  agreement.textContent=headerDoc?headerDoc.matched+'/'+headerDoc.expected+' header functions match the manufacturer guide. '+(part.pads.every(p=>p.illustrationPosition)?'Terminal centers match the manufacturer illustration. PCB positions remain unverified.':'Physical drawing positions remain unverified.'):'Checking source drawing…';dialog.append(agreement)
  if(headerDoc){
   const link=document.createElement('a');link.href=headerDoc.source;link.target='_blank';link.rel='noopener noreferrer'
   link.textContent='Manufacturer header guide · '+headerDoc.revision;dialog.append(link)
  }
  if(layoutView)agreement.textContent=displayPart.pads.length+' PCB solder-pad centers are matched to the pinned manufacturer board source. This does not verify connector mating positions.'
  else if(!headerDoc)root.CircuitMindPinAgreement?.load().then(index=>{
   agreement.textContent='Assembled view. '+root.CircuitMindPinAgreement.describe(root.CircuitMindPinAgreement.match(index,part))
  }).catch(()=>{agreement.textContent='Source comparison unavailable. Verify the physical pinout before wiring.'})
  if(pcb){
   const toggle=document.createElement('button');toggle.type='button'
   toggle.textContent=layoutView?'View assembled module':'View manufacturer PCB layout'
   toggle.onclick=()=>{dialog.close();open(part,{art,locate,layoutView:!layoutView})}
   dialog.append(toggle)
   if(layoutView){const note=document.createElement('p');note.textContent='Source-derived top PCB layout. Markers indicate solder-pad centers, which can differ from connector mating positions. Canvas artwork remains the assembled module view.'+(pcb.assembledUnverifiedPinIds?.length?' '+pcb.assembledUnverifiedPinIds.length+' assembled-view port positions remain unverified.':'');dialog.append(note)}
  }
  const illustration=root.CircuitMindPinAgreement?.illustrationMatch(part)
  if(illustration){
   const credit=document.createElement('p'),link=document.createElement('a')
   link.href=illustration.source;link.target='_blank';link.rel='noopener noreferrer'
   link.textContent='Annotated source image'
   credit.append(link,' · Relative pin corners reviewed. Physical PCB coordinates remain unverified.')
   dialog.append(credit)
  }
  if(part.boardPinEvidence?.source?.startsWith('https://')){
   const credit=document.createElement('p'),link=document.createElement('a')
   link.href=part.boardPinEvidence.source;link.target='_blank';link.rel='noopener noreferrer'
   link.textContent='Manufacturer board source · '+part.boardPinEvidence.revision.slice(0,12)
   credit.append(link,' · '+part.boardPinEvidence.license+' · '+part.boardPinEvidence.attribution);dialog.append(credit)
  }
  const evidenceDetails=document.createElement('details'),summary=document.createElement('summary')
  summary.textContent='Per-terminal verification';evidenceDetails.append(summary)
  const current=root.CircuitMindPhysicalLibrary?.get(part.id,part.variant)
  for(const pin of terminalEvidence(part,current)){
   const row=document.createElement('p')
   row.textContent=pin.label+' · '+pin.id+' · Function '+(pin.functionSource?'documented':'unverified')+
    ' · '+pin.position+(pin.boardPad?' ('+pin.boardPad+')':'')+' '
   for(const [label,url] of [['Function source',pin.functionSource],['Position source',pin.positionSource]]){
    if(!url)continue
    const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label+' ';row.append(link)
   }
   evidenceDetails.append(row)
  }
  dialog.append(evidenceDetails)
  dialog.append(scroll);document.body.append(dialog)
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  dialog.showModal();if(typeof HardwareArt!=='undefined')HardwareArt.bind(svg)
  return dialog
 }
 const api={layout,open,terminalEvidence}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindPinMap=api
})(typeof window!=='undefined'?window:globalThis)
