// Presentation adapter for the curated, editable Pre-built Studio.
(function(){
 'use strict'
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
 let level='Beginner',query='',dialog,host,grid,heading,search
 const labels={feather:'ESP32-S3 Reverse TFT Feather',bme:'BME280',sht:'SHT31-D',vl:'VL53L0X',ads:'ADS1115',dac:'MCP4725',resistor:'1 kΩ resistor'}
 function artwork(key){
  const img=el('img');img.src=window.CircuitMindPrebuilt.art(key);img.alt=labels[key]+' source artwork';img.loading='lazy';img.decoding='async'
  img.onerror=()=>{img.hidden=true;img.parentElement?.classList.add('art-unavailable')}
  return img
 }
 function artFor(project){
  const area=el('div','prebuilt-art')
  const keys=project.simulation?['resistor','resistor']:['feather',...project.devices.slice(0,2)]
  keys.forEach(key=>{const holder=el('span','prebuilt-art-piece');holder.append(artwork(key));area.append(holder)})
  return area
 }
 function renderCards(){
  const projects=window.CircuitMindPrebuilt.projects.filter(p=>p.level===level&&[p.title,p.description,p.category,...p.devices.map(k=>labels[k])].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  heading.textContent=level+' projects'
  grid.replaceChildren()
  if(!projects.length){grid.append(el('p','prebuilt-empty','No projects match this search. Try another term.'));return}
  for(const p of projects){
   const card=el('button','prebuilt-card');card.type='button';card.dataset.prebuiltProject=p.id
   const body=el('div','prebuilt-card-body'),tag=el('span','prebuilt-tag',p.category),title=el('h3','',p.title),desc=el('p','',p.description)
   const foot=el('div','prebuilt-card-foot');foot.append(el('span','',p.devices.length+(p.simulation?' modeled resistors':p.devices.length===1?' sensor':' sensors')),el('strong','','Explore →'))
   body.append(tag,title,desc,foot);card.append(artFor(p),body);card.onclick=()=>preview(p);grid.append(card)
  }
 }
 function preview(p){
  const api=window.CircuitMindPrebuilt,body=dialog.querySelector('.prebuilt-dialog-body'),status=dialog.querySelector('[role=status]'),open=dialog.querySelector('.prebuilt-open')
  body.replaceChildren();status.textContent='';open.disabled=false
  body.append(artFor(p),el('div','prebuilt-eyebrow',p.level+' · '+p.category),el('h2','',p.title),el('p','',p.description))
  body.append(el('h3','','Components'))
  const parts=el('ul','prebuilt-parts')
  if(!p.simulation)parts.append(el('li','','ESP32-S3 Reverse TFT Feather'))
  else parts.append(el('li','','Virtual DC supply · 3 V'))
  p.devices.forEach(key=>{const li=el('li');li.append(el('span','',labels[key]));if(api.profiles[key].source){const a=el('a','','Pin guide ↗');a.href=api.profiles[key].source;a.target='_blank';a.rel='noopener noreferrer';li.append(a)}parts.append(li)})
  body.append(parts,el('h3','','Wiring guide'))
  const steps=el('ol','prebuilt-steps')
  if(p.simulation){
   ['Supply + → upper 1 kΩ resistor','Upper resistor → lower resistor (midpoint)','Lower resistor → supply GND'].forEach(t=>steps.append(el('li','',t)))
  }else{
   p.devices.forEach(key=>steps.append(el('li','',labels[key]+': 3.3 V → '+api.profiles[key].pins.v[1]+', GND → GND, SDA → SDA, SCL → SCL.')))
   if(p.id==='analog-loop')steps.append(el('li','','MCP4725 VOUT → ADS1115 AIN0. Keep the signal within the ADC supply rails.'))
  }
  body.append(steps,el('h3','','Learning goals'))
  const goals=el('ul','prebuilt-steps');p.goals.forEach(t=>goals.append(el('li','',t)));body.append(goals)
  body.append(el('p','prebuilt-note',p.simulation?'Ideal DC simulation is available. No firmware is required.':(p.firmware?'Supported firmware can be generated after wiring checks.':'Firmware generation for this exact combination is currently unavailable.')+' Digital sensor simulation is unavailable. Verify board revisions, pull-ups and power before building.'))
  open.onclick=async()=>{
   open.disabled=true;status.textContent='Loading exact component definitions…'
   try{
    await window.loadCircuitMindCatalog()
    const project=api.build(p.id,window.CircuitMindPhysicalLibrary,window.CircuitMindParts)
    if(!window.CircuitMindStudio?.importProject)throw Error('Circuit Studio is unavailable.')
    window.CircuitMindStudio.importProject(project)
    dialog.close()
   }catch(error){status.textContent=error.message||'The project could not be opened.';open.disabled=false}
  }
  dialog.showModal()
 }
 function mount(){
  host=document.getElementById('Prebuilt');if(!host||host.dataset.mounted)return
  host.dataset.mounted='true';host.className='prebuilt-view'
  const hero=el('section','prebuilt-hero'),copy=el('div','prebuilt-hero-copy')
  copy.append(el('div','prebuilt-eyebrow','CircuitMind project collection'),el('h1','','Pre-built Studio'),el('p','','Explore editable circuits, learn their connections and open an independent project in Circuit Studio.'))
  hero.append(copy);host.append(hero)
  const tabs=el('div','prebuilt-levels');tabs.setAttribute('aria-label','Difficulty')
  const descriptions=['Start with simple circuits','Combine sensors and buses','Explore complex systems']
  ;['Beginner','Intermediate','Advanced'].forEach((name,i)=>{
   const button=el('button','prebuilt-level');button.type='button';button.dataset.level=name
   button.append(el('span','prebuilt-level-icon',['◇','◉','✦'][i]),el('strong','',name),el('small','',descriptions[i]))
   button.onclick=()=>{level=name;query='';search.value='';updateLevels();renderCards()};tabs.append(button)
  })
  host.append(tabs)
  const header=el('div','prebuilt-section-head'),title=el('div')
  heading=el('h2');title.append(heading,el('p','','Select a project to inspect its components and wiring.'))
  search=el('input','prebuilt-search');search.type='search';search.placeholder='Search projects…';search.setAttribute('aria-label','Search pre-built projects')
  search.oninput=()=>{query=search.value;renderCards()};header.append(title,search);host.append(header)
  grid=el('div','prebuilt-grid');host.append(grid)
  dialog=el('dialog','prebuilt-dialog');dialog.setAttribute('aria-label','Project details')
  const close=el('button','prebuilt-close','×');close.type='button';close.setAttribute('aria-label','Close project details');close.onclick=()=>dialog.close()
  const body=el('div','prebuilt-dialog-body'),status=el('p','prebuilt-note');status.setAttribute('role','status')
  const open=el('button','prebuilt-open','Open in Circuit Studio →');open.type='button'
  dialog.append(close,body,status,open);document.body.append(dialog)
  updateLevels();renderCards()
 }
 function updateLevels(){host.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)))}
 window.CircuitMindPrebuiltUI={show:mount}
})()
