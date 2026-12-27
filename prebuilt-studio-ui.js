// Presentation adapter for the curated, editable Pre-built Studio.
(function(){
 'use strict'
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
 let level='Beginner',query='',dialog,host,grid,heading,search,learningGrid
 const labels={feather:'ESP32-S3 Reverse TFT Feather',bme:'BME280',sht:'SHT31-D',vl:'VL53L0X',ads:'ADS1115',dac:'MCP4725',resistor:'1 kΩ resistor',teachingBreadboard:'Solderless breadboard',teachingLed:'LED',teachingButton:'Push button',teachingCapacitor:'10 µF capacitor',teachingSupply:'3.3 V teaching source',teachingPotentiometer:'10 kΩ potentiometer'}
 function artwork(key){
  const img=el('img');const profile=window.CircuitMindPrebuilt.profiles[key]
  img.src=profile?window.CircuitMindPrebuilt.art(key):'/assets/components/teaching-'+String(key).replace(/^teaching/,'').toLowerCase()+'.svg';img.alt=labels[key]+' educational artwork';img.loading='lazy';img.decoding='async'
  img.onerror=()=>{img.hidden=true;img.parentElement?.classList.add('art-unavailable')}
  return img
 }
 function artFor(project){
  const area=el('div','prebuilt-art')
  const keys=project.artKeys||(project.simulation?['resistor','resistor']:['feather',...project.devices.slice(0,2)])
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
  renderLearning()
 }
 function renderLearning(){
  if(!learningGrid)return
  const articles=(window.CircuitMindPrebuiltArticles?.all||[]).filter(a=>a.level===level)
  learningGrid.replaceChildren()
  if(!articles.length){learningGrid.append(el('p','prebuilt-empty','Learning guides for this level are coming next.'));return}
  for(const article of articles){
   const card=el('button','prebuilt-article-card');card.type='button';card.dataset.articleId=article.id
   card.append(el('span','prebuilt-tag',article.level+' guide'),el('h3','',article.title),el('p','',article.intro),el('small','',article.time+' · parts, wiring, code and testing'),el('strong','','Read guide →'))
   card.onclick=()=>readArticle(article);learningGrid.append(card)
  }
 }
 function link(url,label){const a=el('a','prebuilt-source',label||url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
 function articleList(title,items){const section=el('section','prebuilt-article-section');section.append(el('h3','',title));const list=el('ul','prebuilt-article-list');items.forEach(item=>list.append(el('li','',item)));section.append(list);return section}
 function guideStorageKey(article){return 'circuitmind.prebuilt.guide.'+article.id}
 function readGuideState(article){try{const value=JSON.parse(localStorage.getItem(guideStorageKey(article))||'{}');return value&&typeof value==='object'?value:{}}catch{return {}}}
 function saveGuideState(article,state){try{localStorage.setItem(guideStorageKey(article),JSON.stringify(state))}catch{/* private mode or storage quota: the guide remains usable for this session */}}
 function guidedFlow(article){
  const section=el('section','prebuilt-article-section prebuilt-guided-flow');section.dataset.guideId=article.id
  const heading=el('div','prebuilt-guided-heading'),title=el('h3','','Guided project mode'),intro=el('p','prebuilt-guided-intro','Follow the real parts and named pins, then check the design before trying simulation or firmware. Your place is saved on this device.')
  heading.append(title,intro);section.append(heading)
  const steps=[
   {title:'Choose parts',body:'Review the exact parts and their documented roles before placing anything.',detail:article.parts.map(row=>row[0]+' · '+row[2]).join(' • ')},
   {title:'Place the parts',body:'Open the independent project copy when you are ready. It uses the same component definitions as Circuit Studio.',detail:'The project stays editable; your existing workspace is not replaced.'},
   {title:'Wire named pins',body:'Use the named source and destination terminals below. Do not substitute a similarly named board or pin.',detail:article.pins.map(row=>row[0]+' → '+row[1]).join(' • ')},
   {title:'Check the circuit',body:'Run the shared engineering review after wiring. Unknown ratings remain visible instead of being treated as safe.',detail:'CircuitGuard checks depend on the loaded exact variants and actual physical nets.'},
   {title:'Try the supported tool',body:article.simulation?'Open Simulation Lab for the supported ideal model.':article.firmware?'Open Firmware Studio after the wiring review passes.':'This project has no supported simulation or firmware path yet; keep the limitation explicit.',detail:article.simulation?'Supported: ideal DC simulation.':article.firmware?'Supported: firmware generation after wiring checks.':'Unsupported for this exact teaching project.'}
  ]
  const state=readGuideState(article);let index=Math.max(0,Math.min(steps.length-1,Number(state.step)||0));let knowledge=state.knowledge===true||state.knowledge==='passed'
  const progress=el('div','prebuilt-guided-progress');progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(steps.length));const bar=el('span','prebuilt-guided-progress-bar');const label=el('strong','');progress.append(bar,label);section.append(progress)
  const body=el('div','prebuilt-guided-body'),stepTitle=el('h4'),stepCopy=el('p'),stepDetail=el('p','prebuilt-guided-detail'),actions=el('div','prebuilt-guided-actions'),back=el('button','','← Back'),next=el('button','','Next step →'),complete=el('button','prebuilt-guided-action','Mark step complete');[back,next,complete].forEach(button=>{button.type='button'});actions.append(back,complete,next);body.append(stepTitle,stepCopy,stepDetail,actions);section.append(body)
  const check=el('section','prebuilt-guided-check'),checkTitle=el('h4','','Quick knowledge check'),question=el('p','',article.test?.[0]||'Can you explain why each connection is required?'),checkActions=el('div','prebuilt-guided-actions'),knowYes=el('button','', 'I can explain it'),knowNo=el('button','','Review this guide');[knowYes,knowNo].forEach(button=>{button.type='button'});checkActions.append(knowYes,knowNo);const checkStatus=el('p','prebuilt-guided-status');check.append(checkTitle,question,checkActions,checkStatus);section.append(check)
  const wrong=document.createElement('details');wrong.className='prebuilt-guided-wrong';const summary=document.createElement('summary');summary.textContent='What went wrong?';wrong.append(summary,articleList('Common mistakes',article.mistakes||['Check the exact variant, named terminals, power return and documented limits.']));section.append(wrong)
  const render=()=>{const item=steps[index];stepTitle.textContent='Step '+(index+1)+': '+item.title;stepCopy.textContent=item.body;stepDetail.textContent=index===3&&state.auditMessage?state.auditMessage:item.detail;label.textContent=(index+1)+' of '+steps.length+' · '+(knowledge?'Knowledge check complete':'Keep going');bar.style.width=((index+1)/steps.length*100)+'%';progress.setAttribute('aria-valuenow',String(index+1));back.disabled=index===0;next.disabled=index===steps.length-1;complete.textContent=state.completed?.[index]?'✓ Step complete':'Mark step complete';checkStatus.textContent=knowledge?'Saved on this device.':'Not checked yet.'}
  const persist=()=>{state.step=index;state.knowledge=knowledge;saveGuideState(article,state);render()}
  const checkCircuit=async()=>{try{await window.loadCircuitMindCatalog?.();const project=window.CircuitMindPrebuilt.build(article.id,window.CircuitMindPhysicalLibrary,window.CircuitMindParts);if(window.CircuitMindStudio?.importProject){window.CircuitMindStudio.importProject(project);const audit=window.CircuitMindStudio.getAudit?.();state.auditChecked=true;state.auditIssues=Array.isArray(audit?.issues)?audit.issues.length:null;state.auditMessage=state.auditIssues===null?'Circuit imported; run Scan Entire Project in Review.':'CircuitGuard checked the imported project: '+state.auditIssues+' finding(s).'}else state.auditMessage='Circuit Studio is unavailable for this session; the evidence remains explicit.'}catch(error){state.auditMessage='Circuit check unavailable: '+(error.message||'unknown error')+'.'}saveGuideState(article,state);render()}
  complete.onclick=async()=>{state.completed=state.completed||{};state.completed[index]=true;persist();if(index===3)await checkCircuit();else if(index===4&&article.simulation){try{window.go?.('Simulate')}catch{}}else if(index===4&&article.firmware){try{window.go?.('Code')}catch{}}}
  back.onclick=()=>{index=Math.max(0,index-1);persist()};next.onclick=()=>{index=Math.min(steps.length-1,index+1);persist()};knowYes.onclick=()=>{knowledge=true;persist()};knowNo.onclick=()=>{knowledge=false;state.step=0;index=0;persist()};render();return section
 }
 function stepper(article){
  if(!article.animation?.length)return null
  const section=el('section','prebuilt-article-section prebuilt-animation');section.append(el('h3','','Animated wiring steps'))
  const diagram=el('div','prebuilt-animation-diagram');diagram.setAttribute('role','img');diagram.setAttribute('aria-label','Animated wiring diagram')
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 640 150');svg.innerHTML='<rect x="20" y="42" width="120" height="64" rx="12" class="step-box source"/><rect x="260" y="42" width="120" height="64" rx="12" class="step-box part"/><rect x="500" y="42" width="120" height="64" rx="12" class="step-box return"/><path d="M140 74H260M380 74H500" class="step-wire"/><text x="80" y="79" text-anchor="middle">SOURCE</text><text x="320" y="79" text-anchor="middle">PART</text><text x="560" y="79" text-anchor="middle">RETURN</text>'
  diagram.append(svg);const caption=el('p','prebuilt-animation-caption');const controls=el('div','prebuilt-animation-controls');const prev=el('button','', '← Previous');const play=el('button','', 'Play');const next=el('button','', 'Next →');[prev,play,next].forEach(b=>b.type='button');controls.append(prev,play,next);section.append(diagram,caption,controls)
  let index=0,timer=null
  const render=()=>{const item=article.animation[index];caption.textContent='Step '+(index+1)+' of '+article.animation.length+' · '+item[0]+': '+item[1];svg.dataset.step=String(index);prev.disabled=index===0;next.disabled=index===article.animation.length-1}
  const stop=()=>{if(timer){clearInterval(timer);timer=null}play.textContent='Play'}
  prev.onclick=()=>{stop();index=Math.max(0,index-1);render()};next.onclick=()=>{stop();index=Math.min(article.animation.length-1,index+1);render()};play.onclick=()=>{if(timer){stop();return}play.textContent='Pause';timer=setInterval(()=>{if(index>=article.animation.length-1){stop();return}index++;render()},1800)};render();return section
 }
 function readArticle(article){
  const body=dialog.querySelector('.prebuilt-dialog-body'),status=dialog.querySelector('[role=status]'),open=dialog.querySelector('.prebuilt-open')
  body.replaceChildren();status.textContent='';open.disabled=false;open.textContent='Open project in Circuit Studio →'
  body.append(el('div','prebuilt-eyebrow',article.level+' · '+article.time),el('h2','',article.title),el('p','prebuilt-article-intro',article.intro),artFor(window.CircuitMindPrebuilt.get(article.id)),guidedFlow(article))
  body.append(articleList('Parts list',article.parts.map(row=>row[0]+' · '+row[1]+' · '+row[2])))
  const pinTable=el('section','prebuilt-article-section');pinTable.append(el('h3','', 'Pin connections'))
  const table=el('table','prebuilt-pin-table');table.innerHTML='<thead><tr><th>From</th><th>To</th><th>Why</th></tr></thead>'
  const tbody=el('tbody');article.pins.forEach(row=>{const tr=el('tr');row.forEach(value=>tr.append(el('td','',value)));tbody.append(tr)});table.append(tbody);pinTable.append(table);body.append(pinTable)
  const animated=stepper(article);if(animated)body.append(animated)
  body.append(articleList('Build steps',article.steps),articleList('How to test',article.test),articleList('Common mistakes',article.mistakes),articleList('Safety notes',article.safety))
  if(article.challenge)body.append(articleList('Practice challenge',[article.challenge]))
  const code=el('section','prebuilt-article-section');code.append(el('h3','', 'Starter code'));const pre=el('pre','prebuilt-code');pre.textContent=article.code;code.append(pre);body.append(code)
  const sourcesSection=el('section','prebuilt-article-section');sourcesSection.append(el('h3','', 'Sources'))
  const sourceList=el('ul','prebuilt-article-list');article.sources.forEach((url,i)=>{const item=el('li');item.append(link(url,'Official documentation source '+(i+1)+' ↗'));sourceList.append(item)});sourcesSection.append(sourceList);body.append(sourcesSection)
  open.onclick=async()=>{
   open.disabled=true;status.textContent='Loading exact component definitions…'
   try{await window.loadCircuitMindCatalog();const project=window.CircuitMindPrebuilt.build(article.id,window.CircuitMindPhysicalLibrary,window.CircuitMindParts);if(!window.CircuitMindStudio?.importProject)throw Error('Circuit Studio is unavailable.');window.CircuitMindStudio.importProject(project);dialog.close()}catch(error){status.textContent=error.message||'The project could not be opened.';open.disabled=false}
  }
  dialog.showModal()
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
  const learning=el('section','prebuilt-learning');learning.append(el('h2','', 'Learn by building'),el('p','', 'Original, step-by-step guides for the projects above. Every guide explains the parts, pins, code, testing and safety before you open the editable circuit.'))
  learningGrid=el('div','prebuilt-article-grid');learning.append(learningGrid);host.append(learning)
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
