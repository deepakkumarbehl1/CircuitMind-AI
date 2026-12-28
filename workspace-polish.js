/* Production presentation for the approved workspace design. All actions use the existing engines. */
(function(){
 const $=id=>document.getElementById(id),main=document.querySelector('main'),nav=$('nav'),header=main?.querySelector(':scope>header')
 if(!main||!nav||!header)return
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el}
 const brand=make('div','preview-brand','CircuitMind');brand.append(make('small','','ENGINEERING'));nav.append(brand)
 const label=make('div','preview-nav-label','WORKSPACES');nav.insertBefore(label,nav.querySelector('button'))
 nav.append(make('div','preview-nav-foot','CircuitMind AI · Engineering workspace'))
 const menu=make('button','preview-mobile-menu','☰');menu.type='button';menu.setAttribute('aria-label','Workspace navigation');menu.setAttribute('aria-expanded','false');header.prepend(menu)
 const close=()=>{main.classList.remove('preview-nav-open');menu.setAttribute('aria-expanded','false')}
 menu.onclick=()=>{if(main.classList.contains('preview-nav-open'))close();else{main.classList.add('preview-nav-open');menu.setAttribute('aria-expanded','true')}}
 nav.addEventListener('click',e=>{if(e.target.closest('button[data-go]'))close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 const updateCrumb=()=>{const title=header.querySelector('strong');if(title)title.dataset.previewCrumb='WORKSPACE';close()}
 new MutationObserver(updateCrumb).observe(main,{attributes:true,attributeFilter:['data-route']});updateCrumb()
 const library=$('library'),results=$('parts')
 if(library&&results){
  const preview=make('section','preview-library-pins');preview.hidden=true;results.before(preview)
  let current=''
  const show=id=>{
   if(current===id)return
   current=id
   const p=window.CircuitMindPhysicalLibrary?.get(id)
   preview.replaceChildren();preview.hidden=!p
   if(!p)return
   preview.append(make('strong','',p.name),make('small','',p.pads.length+' terminals · '+(p.variant||'Variant unspecified')))
   const pins=make('div','preview-library-pin-list')
   for(const pin of p.pads){const chip=make('span','',pin.label||'Unknown');chip.title='Source ID: '+pin.id+' · '+(pin.electricalType||pin.kind||'Role unverified');pins.append(chip)}
   preview.append(pins)
  }
  const first=()=>{const card=results.querySelector('.physical-card');if(card&&$('filter')?.value.trim())show(card.dataset.profileId);else{current='';preview.hidden=true}}
  new MutationObserver(first).observe(results,{childList:true})
  for(const event of ['pointerover','focusin'])results.addEventListener(event,e=>{const card=e.target.closest('.physical-card');if(card)show(card.dataset.profileId)})
  const sources=make('details','preview-more-sources');sources.append(make('summary','','Supplier references and online discovery'))
  for(const id of ['matches','online','links']){const node=$(id);if(node)sources.append(node)}
  library.append(sources)
 }
 const panel=$('simulationPanel')
 if(panel){
  const advanced=make('details','preview-lab-advanced');advanced.append(make('summary','','Advanced instrument settings'))
  for(const id of ['scopeControls','generatorControls','powerSupplyControls']){const node=$(id);if(node)advanced.append(node)}
  panel.querySelector('.lab-instrument')?.after(advanced)
  $('instrumentKind')?.addEventListener('change',()=>{if($('instrumentKind').value!=='multimeter')advanced.open=true})
 }
 const rail=$('rail')
 if(rail&&!document.querySelector('.preview-power-heading')){
  const heading=make('div','preview-power-heading');heading.append(make('strong','','Power limits and return paths'),make('small','','Review the documented rail limits and connection assumptions.'));rail.before(heading)
 }
 const findings=$('findings'),hero=$('reviewHero')
 if(findings&&hero){
  let scheduled=false
  const render=()=>{
   scheduled=false
   const copy=hero.querySelector('.review-hero-copy');if(!copy)return
   copy.querySelector('.preview-review-meter')?.remove()
   const counts=new Map(),colors={Critical:'#d65750',Attention:'#d08b36','Needs evidence':'#5987a5',Other:'#82958f'}
   for(const issue of findings.querySelectorAll('.issue')){
    const type=issue.querySelector('strong')?.textContent||''
    const group=/^critical$/i.test(type)?'Critical':/^(high|warning|medium)$/i.test(type)?'Attention':/^(unknown|unverified|review)$/i.test(type)?'Needs evidence':'Other'
    counts.set(group,(counts.get(group)||0)+1)
   }
   const box=make('div','preview-review-meter');box.append(make('strong','','Finding breakdown'))
   const bar=make('div','preview-review-bar'),legend=make('div','preview-review-legend')
   for(const [name,count] of counts){
    const segment=make('span');segment.style.flex=String(count);segment.style.background=colors[name];bar.append(segment)
    const item=make('span','',name+' '+count);item.style.setProperty('--dot',colors[name]);legend.append(item)
   }
   if(!counts.size)legend.append(make('span','','No findings reported · evidence coverage may be incomplete'))
   box.append(bar,legend);copy.append(box)
  }
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
  new MutationObserver(schedule).observe(findings,{childList:true,subtree:true});schedule()
 }
})()

/* Desktop rail resizing is intentionally generic: it operates on the shared
   shell rails, not on any individual component or workspace. */
;(function(){
 const frame=document.getElementById('ideFrame'),component=document.getElementById('componentRail'),inspector=document.getElementById('inspectorRail')
 if(!frame)return
 const read=(key,fallback)=>{try{const value=Number(localStorage.getItem(key));return Number.isFinite(value)?value:fallback}catch{return fallback}}
 const write=(key,value)=>{try{localStorage.setItem(key,String(Math.round(value)))}catch{} }
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value))
 const handle=(rail,side,config)=>{
  if(!rail||rail.querySelector(':scope>.panel-resize-handle'))return
  const control=document.createElement('div');control.className='panel-resize-handle';control.tabIndex=0
  control.setAttribute('role','separator');control.setAttribute('aria-orientation','vertical');control.setAttribute('aria-label',config.label)
  rail.append(control)
  const set=value=>{
   const next=Math.round(clamp(value,config.min,config.max))
   if(config.kind==='inspector'){
    document.documentElement.style.setProperty('--inspector-rail-width',next+'px');
    frame.style.setProperty('grid-template-columns','minmax(0,1fr) '+next+'px','important');
    control.setAttribute('aria-valuenow',String(next));write('cmInspectorRailWidth',next)
   }else{
    rail.style.width=next+'px';control.setAttribute('aria-valuenow',String(next));write('cmComponentRailWidth',next)
   }
  }
  const initial=read(config.storage,config.initial);set(initial)
  let drag=null
  const stop=()=>{if(drag){drag=null;document.body.classList.remove('is-resizing-panel')}}
  control.addEventListener('pointerdown',event=>{
   if(event.button!==0)return
   const start=rail.getBoundingClientRect();drag={pointer:event.pointerId,start:side==='left'?start.right:start.left,initial:config.kind==='inspector'?start.width:start.width}
   control.setPointerCapture?.(event.pointerId);document.body.classList.add('is-resizing-panel');event.preventDefault()
  })
  control.addEventListener('pointermove',event=>{
   if(!drag)return
   const delta=event.clientX-(side==='left'?drag.start:drag.start)
   set(side==='left'?drag.initial-delta:drag.initial+delta)
  })
  control.addEventListener('pointerup',stop);control.addEventListener('pointercancel',stop);control.addEventListener('lostpointercapture',stop)
  control.addEventListener('keydown',event=>{
   const step=event.shiftKey?32:8
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();const current=rail.getBoundingClientRect().width;const direction=side==='left'?-1:1;const amount=(event.key==='ArrowLeft'?-step:step)*direction;set(current+amount)
   }else if(event.key==='Home'){event.preventDefault();set(config.min)}else if(event.key==='End'){event.preventDefault();set(config.max)}
  })
 }
 handle(component,'right',{kind:'component',label:'Resize component library',storage:'cmComponentRailWidth',initial:344,min:250,max:520})
 handle(inspector,'left',{kind:'inspector',label:'Resize inspector',storage:'cmInspectorRailWidth',initial:360,min:280,max:520})
 window.addEventListener('resize',()=>{
  const max=Math.max(280,Math.min(520,window.innerWidth-420));const current=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--inspector-rail-width'))||360
  if(current>max)document.documentElement.style.setProperty('--inspector-rail-width',max+'px')
 })
})()
