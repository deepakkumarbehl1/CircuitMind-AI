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
