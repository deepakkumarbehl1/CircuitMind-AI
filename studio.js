const AppearanceManager=(()=>{
 const themes={
  'Midnight Black':['#090b0f','#11151b','#151b23','#77e6d2','#dbe7ee','#26313b'],
  'Graphite Dark':['#17191c','#22262b','#2c3238','#9bd2c4','#eef2f4','#414950'],
  'Arctic White':['#f2f6f8','#ffffff','#e8eef2','#087f74','#172027','#b8c5cc'],
  'Ocean Blue':['#071827','#0c2538','#12344c','#5ed6e8','#e6f7ff','#2c6680'],
  'Slate Grey':['#20262d','#2b333b','#36414b','#a8c7dc','#edf2f4','#596976'],
  'Deep Purple':['#171022','#211735','#2d2145','#c6a7ff','#f3edff','#574476'],
  'Forest Green':['#0d1b16','#14281f','#1d382a','#8dd7a6','#e8f7ec','#416e52'],
  'Engineering Blueprint':['#06233a','#0a3150','#104365','#65d5ff','#effaff','#286183'],
  'Solarized Light':['#fdf6e3','#eee8d5','#e3dcc8','#268bd2','#586e75','#93a1a1'],
  'Solarized Dark':['#002b36','#073642','#0b4050','#2aa198','#eee8d5','#285866'],
  'Warm Sepia':['#f4ead7','#fff7e9','#eadcc5','#9a5f2e','#3b2a1d','#c5ad8c'],
  'Soft Ivory':['#f4efe6','#fffdf8','#e8eef0','#e87563','#20383a','#a8b7ba'],
  'Nature Green':['#edf2e8','#fffaf0','#dfe9dc','#d87950','#173c31','#9ab3a2'],
  'High Contrast':['#000000','#050505','#111111','#00ffff','#ffffff','#ffffff']
 }
 const keys=['app','sidebar','canvas','accent','text','line'], defaults={theme:'Soft Ivory',pattern:'dots',spacing:24,opacity:.35,thickness:1,visible:true,colors:{}}
 const colorNames={app:'Application background',canvas:'Canvas background',sidebar:'Sidebar background',accent:'Accent color',grid:'Grid color',wire:'Wire color',terminal:'Terminal highlight',text:'Text color'}
 let state
 const read=()=>{try{return JSON.parse(localStorage.cmAppearance||'null')||{}}catch{return {}}}
 const save=()=>{try{localStorage.cmAppearance=JSON.stringify(state)}catch{}}
 const setVar=(k,v)=>document.documentElement.style.setProperty('--'+k,v)
 const luminance=hex=>{const m=String(hex).match(/^#([0-9a-f]{6})$/i);if(!m)return .5;const c=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
 const contrast=()=>{const ratio=(Math.max(luminance(state.colors.text),luminance(state.colors.app))+.05)/(Math.min(luminance(state.colors.text),luminance(state.colors.app))+.05);const n=document.getElementById('contrastNotice');if(n)n.textContent=ratio<4.5?'Readability warning: text contrast is below WCAG AA for normal text.':'Contrast check: readable text and controls.';document.body.dataset.contrast=ratio<4.5?'warning':'ok'}
 const apply=()=>{const p=themes[state.theme]||themes['Graphite Dark'];const palette={"Soft Ivory":'#2f8f86',"Midnight Black":'#77e6d2',"Nature Green":'#328f68'};const baseColors={app:p[0],sidebar:p[1],canvas:p[2],accent:p[3],text:p[4],line:p[5],grid:p[5],wire:palette[state.theme]||p[3],terminal:p[3]};const c=Object.assign({},baseColors,state.colors);document.body.dataset.customPalette=String(Object.keys(baseColors).some(k=>c[k]!==baseColors[k]));for(const [k,v] of Object.entries(c))document.body.style.setProperty('--cm-user-'+k,v);state.colors=c;setVar('bg',c.app);setVar('surface',c.sidebar);setVar('surface-2',c.canvas);setVar('surface-3',c.line);setVar('line',c.line);setVar('line-strong',c.accent);setVar('text',c.text);setVar('accent',c.accent);setVar('canvas-bg',c.canvas);setVar('grid-color',c.grid);setVar('grid-opacity',state.opacity);setVar('grid-size',state.spacing+'px');setVar('grid-thickness',state.thickness+'px');setVar('wire-color',c.wire);setVar('terminal-color',c.terminal);document.body.dataset.canvasPattern=state.pattern;document.body.dataset.gridVisible=state.visible?'true':'false';document.body.dataset.theme=state.theme;contrast();save();const preview=document.getElementById('appearancePreview');if(preview)preview.style.background=c.accent}
 const rgbToHex=s=>{const m=s.match(/rgba?\(([^)]+)\)/i);if(!m)return null;const a=m[1].split(',').slice(0,3).map(Number);return '#'+a.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('')}
 const hslToHex=s=>{const m=s.match(/hsla?\(([-\d.]+)[, ]+([-\d.]+)%[, ]+([-\d.]+)%/i);if(!m)return null;let h=(Number(m[1])%360+360)%360/360,ss=Number(m[2])/100,l=Number(m[3])/100,c=(1-Math.abs(2*l-1))*ss,x=c*(1-Math.abs(h*6%2-1)),q=h<1/6?[c,x,0]:h<2/6?[x,c,0]:h<3/6?[0,c,x]:h<4/6?[0,x,c]:h<5/6?[x,0,c]:[c,0,x],m0=l-c/2;return '#'+q.map(v=>Math.round((v+m0)*255).toString(16).padStart(2,'0')).join('')}
 const normalize=v=>/^#[0-9a-f]{6}$/i.test(v)?v:(rgbToHex(v)||hslToHex(v)||null)
 function init(){const dialog=document.getElementById('appearanceDialog'),select=document.getElementById('appearanceTheme');if(!dialog||!select)return;state=Object.assign({},defaults,read());state.colors=Object.assign({},read().colors||{});select.replaceChildren(...Object.keys(themes).map(n=>new Option(n,n)));select.value=state.theme;const sw=document.getElementById('themeSwatches');sw.replaceChildren(...Object.entries(themes).map(([name,p])=>{const b=document.createElement('button');b.type='button';b.className='theme-swatch';b.dataset.theme=name;b.innerHTML='<span style="background:'+p[0]+';border-color:'+p[5]+'"><i style="background:'+p[3]+'"></i></span><small>'+name+'</small>';b.onclick=()=>{state.theme=name;state.colors={};select.value=name;apply();render()};return b}));
  const colors=document.getElementById('appearanceColors');colors.replaceChildren(...Object.entries(colorNames).map(([key,label])=>{const row=document.createElement('label');row.className='color-row';row.innerHTML='<span>'+label+'</span><input type=color data-color="'+key+'"><input type=text data-format="hex" placeholder="#rrggbb" aria-label="'+label+' HEX"><input type=text data-format="rgb" placeholder="rgb(...)" aria-label="'+label+' RGB"><input type=text data-format="hsl" placeholder="hsl(...)" aria-label="'+label+' HSL">';return row}));
  function render(){apply();document.querySelectorAll('[data-color]').forEach(i=>{const k=i.dataset.color;i.value=normalize(state.colors[k])||'#000000';i.oninput=()=>{state.colors[k]=i.value;apply();renderValues()}});renderValues();document.getElementById('canvasPattern').value=state.pattern;document.getElementById('gridSpacing').value=state.spacing;document.getElementById('gridOpacity').value=state.opacity;document.getElementById('gridThickness').value=state.thickness;document.getElementById('gridVisible').checked=state.visible}
  function renderValues(){document.querySelectorAll('[data-color]').forEach(i=>{const k=i.dataset.color;const v=normalize(state.colors[k])||'#000000';i.value=v;const row=i.parentElement;row.querySelector('[data-format=hex]').value=v;row.querySelector('[data-format=rgb]').value='rgb('+parseInt(v.slice(1,3),16)+', '+parseInt(v.slice(3,5),16)+', '+parseInt(v.slice(5),16)+')';row.querySelector('[data-format=hsl]').value='hsl(0, 0%, '+Math.round((parseInt(v.slice(1,3),16)*.299+parseInt(v.slice(3,5),16)*.587+parseInt(v.slice(5),16)*.114)/255*100)+'%)'})}
  colors.addEventListener('change',e=>{if(!e.target.dataset.format)return;const v=normalize(e.target.value);if(v){state.colors[e.target.closest('.color-row').querySelector('[data-color]').dataset.color]=v;apply();renderValues()}else e.target.setCustomValidity('Use HEX, RGB or HSL color syntax.')})
  document.getElementById('themeToggle').onclick=()=>dialog.showModal();select.onchange=()=>{state.theme=select.value;state.colors={};render()};['canvasPattern','gridSpacing','gridOpacity','gridThickness','gridVisible'].forEach(id=>document.getElementById(id).oninput=e=>{const k={canvasPattern:'pattern',gridSpacing:'spacing',gridOpacity:'opacity',gridThickness:'thickness',gridVisible:'visible'}[id];state[k]=id==='gridVisible'?e.target.checked:id==='canvasPattern'?e.target.value:Number(e.target.value);apply()});document.getElementById('systemTheme').onclick=()=>{state.theme=matchMedia('(prefers-color-scheme:light)').matches?'Arctic White':'Midnight Black';state.colors={};select.value=state.theme;render()};document.getElementById('resetAppearance').onclick=()=>{state=JSON.parse(JSON.stringify(defaults));select.value=state.theme;render()};render()}
 return {init,apply}
})()
AppearanceManager.init()
const escapeStudioHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
function constructIdeShell(){
 const main=document.querySelector('main');if(!main||document.getElementById('ideFrame'))return
 const frame=document.createElement('div');frame.id='ideFrame';frame.className='ide-frame'
 const rail=document.createElement('aside');rail.id='componentRail';rail.className='component-rail'
 const libraryHeader=document.createElement('div');libraryHeader.className='component-drawer-heading';libraryHeader.innerHTML='<strong>Components</strong><button type="button" aria-label="Close component library">×</button>'
 rail.append(libraryHeader)
 const workspace=document.createElement('section');workspace.id='workspaceSurface';workspace.className='workspace-surface'
 const inspector=document.createElement('aside');inspector.id='inspectorRail';inspector.className='inspector-rail'
 const drawer=document.createElement('section');drawer.id='instrumentDrawer';drawer.className='instrument-drawer'
 const context=document.createElement('div');context.id='workspaceContext';context.className='workspace-context';context.innerHTML='<div><strong id="workspaceMode">Interactive workspace</strong><small id="workspaceModeHint">Shared project state</small></div><div class="context-actions"><button id="workspaceComponentsToggle" type="button">Components</button><button id="workspaceCanvasFocus" type="button">Focus canvas</button><button id="workspaceDrawerToggle" type="button">Tools</button></div>'
 const viewHost=document.createElement('div');viewHost.id='workspaceViews';viewHost.className='workspace-views'
 const reviewFindings=document.createElement('section')
 reviewFindings.id='reviewFindings'
 reviewFindings.className='review-findings'
 reviewFindings.hidden=true
 viewHost.append(reviewFindings)
 const reviewHero=document.createElement('section')
 reviewHero.id='reviewHero'
 reviewHero.className='review-hero'
 reviewHero.hidden=true
 reviewHero.innerHTML='<div id="reviewCircuitGraphic" class="review-circuit-graphic" aria-label="Current physical circuit"></div><div class="review-hero-copy"><small>LIVE CIRCUIT REVIEW</small><h2 id="reviewHeroTitle">Inspect your circuit</h2><p id="reviewHeroDescription"></p><button type="button" id="reviewInspectFindings">Inspect findings</button></div>'
 reviewFindings.append(reviewHero)
 reviewHero.querySelector('#reviewInspectFindings').onclick=()=>document.getElementById('findings')?.scrollIntoView({block:'start',behavior:'smooth'})
 const academyView=document.createElement('section')
 academyView.id='Academy'
 academyView.className='academy-view'
 academyView.hidden=true
 academyView.innerHTML='<div class="academy-intro"><small>ENGINEERING ACADEMY</small><h1>Learn by building.</h1><p>Practice with your current circuit and get grounded feedback from the engineering checks.</p><button type="button" data-go="Architect" class="primary">Open Circuit Studio</button></div>'
 viewHost.append(academyView)
 const prebuiltView=document.createElement('section');prebuiltView.id='Prebuilt';prebuiltView.hidden=true;viewHost.append(prebuiltView)
 const reviewIntro=document.createElement('section')
 reviewIntro.id='reviewIntro'
 reviewIntro.className='review-intro'
 reviewIntro.innerHTML='<div><small>ENGINEERING REVIEW</small><h1>Review your circuit</h1><p id="reviewProjectName"></p></div><button type="button" class="primary" data-go="Architect">Back to Studio</button>'
 workspace.append(reviewIntro)
 const reviewExtras=document.createElement('details')
 reviewExtras.id='reviewExtras'
 reviewExtras.className='review-extras'
 reviewExtras.innerHTML='<summary>More engineering tools</summary>'
 reviewFindings.append(reviewExtras)
 workspace.append(context,viewHost)
 const move=(id,target)=>{const node=document.getElementById(id);if(node)target.append(node)}
 move('circuits',rail);move('library',rail);move('mentorDock',inspector);move('scanProject',inspector);move('system',inspector);move('architecturePanel',workspace)
 const librarySection=rail.querySelector('#library>section')
 if(librarySection){
  const options=document.createElement('details');options.className='library-options';options.innerHTML='<summary>Filters and custom parts</summary>'
  for(const id of ['vendor','custom']){const node=librarySection.querySelector('#'+id);if(node)options.append(node)}
  librarySection.append(options)
 }
 const studio=document.getElementById('Studio')
 if(studio){const article=studio.querySelector('article');if(article){const panel=article.querySelector(':scope > div');const side=article.querySelector(':scope > aside');if(side)inspector.append(side);if(panel)studio.insertBefore(panel,studio.firstChild)}}
 const findingsCard=inspector.querySelector('#findings')?.closest('aside')
 if(findingsCard){
  const advanced=document.createElement('details')
  advanced.id='reviewAdvanced'
  advanced.className='review-advanced'
  advanced.innerHTML='<summary>Electrical intelligence and detailed evidence</summary>'
  findingsCard.insertBefore(advanced,findingsCard.querySelector('#electricalInspector'))
  for(const id of ['electricalInspector','stressInspector','reviewNote','coverage']){
   const node=findingsCard.querySelector('#'+id)
   if(node)advanced.append(node)
  }
  for(const detail of findingsCard.querySelectorAll(':scope > details')){
   if(detail.querySelector('summary')?.textContent.includes('Engineering coverage'))detail.open=false
  }
 }
 move('architect',workspace);move('sheets',inspector);move('simulationPanel',drawer)
 const selectedCard=document.createElement('section')
 selectedCard.id='studioSelectedCard'
 selectedCard.className='card studio-selection'
 selectedCard.hidden=true
 selectedCard.innerHTML='<header><h2 id="studioSelectedName"></h2><button type="button" id="studioInspectorClose" aria-label="Close component inspector">×</button></header><p id="studioSelectedPins"></p><details><summary>Pin names and mapping</summary><p>Point to a pin or focus its wire button to locate it on the canvas.</p><p id="studioInternalBusInfo" hidden></p><button type="button" id="studioFullPinMap">View full pin map</button><ul id="studioPinList"></ul></details><details id="studioSelectedEvidence" hidden><summary>Electrical intelligence</summary><div id="studioSelectedEvidenceBody"></div></details><div><button type="button" id="studioSelectedRemove">Delete component</button><button type="button" id="studioSelectedReview">Engineering Review</button></div>'
 inspector.prepend(selectedCard)
 selectedCard.querySelector('#studioInspectorClose').onclick=()=>{main.dataset.inspector='collapsed'}
 selectedCard.querySelector('#studioSelectedRemove').onclick=()=>document.getElementById('remove').click()
 const agreementNote=document.createElement('p')
 agreementNote.id='studioPinAgreement';agreementNote.setAttribute('role','status')
 selectedCard.querySelector('details').prepend(agreementNote)
 const passiveNote=document.createElement('p')
 passiveNote.id='studioBoardPassiveNote';passiveNote.hidden=true
 selectedCard.querySelector('details').append(passiveNote)
 let agreementRequest=0
 function refreshPinAgreement(){
  const request=++agreementRequest,load=d.loads[idx]
  if(!load){agreementNote.textContent='';return}
  const part=Parts.model(load)
  const illustration=window.CircuitMindPinAgreement.illustrationMatch(part)
  if(illustration){
   const link=document.createElement('a')
   link.href=illustration.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Annotated source image'
   agreementNote.replaceChildren('Pin labels and relative corners match the annotated image. PCB coordinates and hardware ratings remain unverified. ',link)
   return
  }
  agreementNote.textContent='Checking source drawing…'
  window.CircuitMindPinAgreement.load().then(index=>{
   if(request!==agreementRequest||d.loads[idx]!==load)return
   const drawing=window.CircuitMindPinAgreement.manufacturerDrawingMatch(index,part)
   if(drawing){
    const link=document.createElement('a')
    link.href=drawing.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Manufacturer drawing ↗'
    agreementNote.replaceChildren('Pin labels and positions match the pinned Adafruit Fritzing drawing. Physical PCB measurements and electrical ratings remain unverified. ',link)
   }else agreementNote.textContent=window.CircuitMindPinAgreement.describe(window.CircuitMindPinAgreement.match(index,part))
  }).catch(()=>{
   if(request===agreementRequest)agreementNote.textContent='Source comparison unavailable. Verify the physical pinout before wiring.'
  })
 }
 selectedCard.querySelector('details').addEventListener('toggle',()=>{if(selectedCard.querySelector('details').open)refreshPinAgreement()})
 selectedCard.addEventListener('pin-agreement-refresh',refreshPinAgreement)
 selectedCard.querySelector('#studioSelectedReview').onclick=()=>go('Review')
 const simulationPanel=document.getElementById('simulationPanel')
 if(simulationPanel){
  const summary=simulationPanel.querySelector('summary')
  const instrument=document.getElementById('instrumentKind')
  const readings=document.getElementById('simulationReadings')
  const mode=document.getElementById('multimeterMode')
  const title=document.createElement('span')
  const display=document.createElement('div')
  display.className='instrument-display'
  display.innerHTML='<small>Simulation</small><output aria-live="polite">—</output>'
  summary.replaceChildren(title)
  summary.after(display)
  const diagnostics=document.createElement('details')
  diagnostics.className='instrument-diagnostics'
  const diagnosticsLabel=document.createElement('summary')
  diagnosticsLabel.textContent='Numerical output'
  diagnostics.append(diagnosticsLabel)
  readings.before(diagnostics)
  diagnostics.append(readings)
  const update=()=>{
   const kind=instrument.value
   title.textContent=kind==='multimeter'?'Multimeter':instrument.selectedOptions[0]?.textContent||'Virtual instruments'
   display.querySelector('small').textContent=kind==='multimeter'?'Simulation / '+mode.selectedOptions[0]?.textContent:'Simulation'
   let reading
   try{const data=JSON.parse(readings.textContent);reading=data.measurement||data}catch{}
   display.querySelector('output').textContent=reading?.ok&&Number.isFinite(reading.value)?Number(reading.value.toPrecision(5))+' '+(reading.unit||''):'—'
  }
  for(const control of [instrument,mode])control.addEventListener('change',()=>{readings.replaceChildren();update()})
  new MutationObserver(update).observe(readings,{childList:true,subtree:true,characterData:true})
  update()
 }
 if(simulationPanel&&!document.getElementById('instrumentPanelControls')){
  const summary=simulationPanel.querySelector('summary'),controls=document.createElement('span');controls.id='instrumentPanelControls';controls.className='instrument-panel-controls';controls.innerHTML='<button type="button" data-instrument-action="minimize" aria-label="Minimize instruments">−</button><button type="button" data-instrument-action="close" aria-label="Close instruments">×</button>'
  summary?.append(' ',controls)
  const drawerState=()=>{try{return JSON.parse(localStorage.cmInstrumentPanel||'{}')}catch{return {}}}
  const saveDrawer=()=>{try{localStorage.cmInstrumentPanel=JSON.stringify({minimized:drawer.dataset.minimized==='true',hidden:drawer.hidden,left:drawer.style.left,top:drawer.style.top})}catch{}}
  const restoreDrawer=()=>{const state=drawerState();drawer.hidden=state.hidden!==false;if(state.left)drawer.style.left=state.left;if(state.top)drawer.style.top=state.top;if(state.left){drawer.style.right='auto';drawer.style.bottom='auto'}drawer.dataset.minimized=state.minimized?'true':'false'}
  restoreDrawer()
  controls.addEventListener('click',event=>{event.stopPropagation();const action=event.target.closest('[data-instrument-action]')?.dataset.instrumentAction;if(action==='minimize'){drawer.dataset.minimized=drawer.dataset.minimized==='true'?'false':'true';saveDrawer()}if(action==='close'){drawer.hidden=true;saveDrawer()}})
  let drag=null
  summary?.addEventListener('pointerdown',event=>{if(event.target.closest('button'))return;drag={x:event.clientX,y:event.clientY,left:drawer.getBoundingClientRect().left,top:drawer.getBoundingClientRect().top};summary.setPointerCapture?.(event.pointerId);event.preventDefault()})
  summary?.addEventListener('pointermove',event=>{if(!drag)return;const x=Math.max(8,Math.min(window.innerWidth-drawer.offsetWidth-8,drag.left+event.clientX-drag.x)),y=Math.max(8,Math.min(window.innerHeight-44,drag.top+event.clientY-drag.y));drawer.style.left=x+'px';drawer.style.top=y+'px';drawer.style.right='auto';drawer.style.bottom='auto'})
  summary?.addEventListener('pointerup',()=>{if(drag){drag=null;saveDrawer()}})
  drawer.__restoreInstrument=()=>{drawer.hidden=false;saveDrawer()}
 }
 const academyNode=document.getElementById('academy')
 if(academyNode)academyView.append(academyNode)
 for(const id of ['Overview','Studio','Power','Tutor','Firmware'])move(id,viewHost)
 const status=document.createElement('div');status.id='ideStatusbar';status.className='ide-statusbar';status.innerHTML='<span id="ideStatus">Ready</span><span>Components <b id="ideComponentCount">0</b></span><span>Connections <b id="ideConnectionCount">0</b></span><span class="status-spacer"></span><span>Offline-first · source-backed evidence</span>'
 frame.dataset.library='closed';main.dataset.inspector='collapsed';main.dataset.nav='collapsed'
 frame.append(rail,workspace,inspector,drawer,status);main.append(frame)
 const buildView=document.getElementById('Power')
 if(buildView){
  for(const id of ['architecturePanel','architect']){const node=document.getElementById(id);if(node)buildView.prepend(node)}
 }
 if(findingsCard)new MutationObserver(()=>{if(main.dataset.route==='Review')requestAnimationFrame(renderReviewHero)}).observe(findingsCard,{subtree:true,childList:true,characterData:true})
 const physicalMap=document.getElementById('map')
 if(physicalMap)new MutationObserver(()=>{if(main.dataset.route==='Learn')requestAnimationFrame(renderHomePreview)}).observe(physicalMap,{childList:true,subtree:true})
 const overview=document.getElementById('Overview')
 if(overview&&!document.getElementById('homeDashboard')){
  const home=document.createElement('section');home.id='homeDashboard';home.className='home-dashboard'
  home.innerHTML='<div class="home-kicker">WORKSPACE <span>/</span> SIGMA</div><div class="home-heading"><div><h1>What will you build?</h1><p>Start with an empty canvas or pick up a recent project.</p></div><button id="homeNewProject" class="primary" type="button">＋ New project</button></div><section class="home-recent"><div class="home-recent-copy"><small>RECENT PROJECT</small><h2 id="homeProjectName">Untitled project</h2><p><span>Circuit Studio</span><b>/</b><span id="homeProjectCount">0 components</span></p><button id="homeOpenProject" class="home-open" type="button">Open project</button></div><div class="home-preview" id="homePreview" aria-label="Current project circuit preview"></div></section><div class="home-shortcuts"><button type="button" data-home-route="Architect"><span>✦</span><strong>AI Architect</strong></button><button type="button" data-home-route="Build"><span>✓</span><strong>Hardware Advisor</strong></button><button type="button" data-home-route="Academy"><span>▦</span><strong>Academy</strong></button></div></section>'
  const guideButton=document.createElement('button')
  guideButton.type='button';guideButton.id='homeGuide';guideButton.className='home-guide-link';guideButton.textContent='Explore the guided demo'
  home.querySelector('.home-heading>div').append(guideButton)
  const guide=document.createElement('dialog')
  guide.id='workspaceGuide';guide.className='workspace-guide'
  guide.innerHTML='<header><div><small>CIRCUITMIND WORKSPACE</small><h2>Guided engineering demo</h2></div><button type="button" data-guide-close aria-label="Close guide">×</button></header><p>Explore the real tools using an independent sample project. Check source evidence before using a design in hardware.</p><ol><li><button type="button" data-guide-action="sample"><strong>Create the V4 sample</strong><span>Choose a project name to keep your existing work.</span></button></li><li><button type="button" data-guide-action="Architect"><strong>Open Circuit Studio</strong><span>Search, place and wire physical components.</span></button></li><li><button type="button" data-guide-action="Review"><strong>Review engineering findings</strong><span>Inspect CircuitGuard and run a project scan.</span></button></li><li><button type="button" data-guide-action="Simulate"><strong>Explore simulation</strong><span>Use the supported models and virtual instruments.</span></button></li><li><button type="button" data-guide-action="Code"><strong>Open Firmware Studio</strong><span>Generate supported code and export your work.</span></button></li><li><button type="button" data-guide-action="Academy"><strong>Visit Academy</strong><span>Practice with guided lessons.</span></button></li></ol>'
  document.body.append(guide)
  guideButton.onclick=()=>guide.showModal()
  guide.querySelector('[data-guide-close]').onclick=()=>guide.close()
  guide.querySelectorAll('[data-guide-action]').forEach(button=>button.onclick=()=>{
   const action=button.dataset.guideAction
   guide.close()
   if(action==='sample'){
    document.getElementById('newProject').click()
    const starter=document.getElementById('starter')
    starter.value='demo';starter.dispatchEvent(new Event('change'))
   }else go(action)
  })
  overview.prepend(home)
  home.querySelector('#homeNewProject')?.addEventListener('click',()=>document.getElementById('newProject')?.click())
  home.querySelector('#homeOpenProject')?.addEventListener('click',()=>go('Architect'))
  home.querySelectorAll('[data-home-route]').forEach(button=>button.addEventListener('click',()=>{
   const destination=button.dataset.homeRoute
   if(destination==='Academy'){
    go('Academy')
   }else if(destination==='Build'){
    go('Build')
    document.getElementById('architecturePanel').open=true
   }else{
    go('Build')
    const panel=document.getElementById('architecturePanel')
    panel.hidden=false
    panel.open=true
    panel.scrollIntoView({block:'start'})
   }
  }))
 }
 const header=document.querySelector('main>header')
 if(header&&!document.getElementById('navigationToggle')){
  const navToggle=document.createElement('button');navToggle.id='navigationToggle';navToggle.type='button';navToggle.className='header-icon';navToggle.setAttribute('aria-label','Expand navigation');navToggle.textContent='☰'
  navToggle.onclick=()=>{const expanded=main.dataset.nav==='expanded';main.dataset.nav=expanded?'collapsed':'expanded';navToggle.setAttribute('aria-label',expanded?'Expand navigation':'Collapse navigation')}
  header.prepend(navToggle)
 }
 if(header&&!document.getElementById('projectMenu')){
  const menu=document.createElement('details');menu.id='projectMenu';menu.className='project-menu';const summary=document.createElement('summary');summary.textContent='Project';menu.append(summary)
  const menuContent=document.createElement('div');menuContent.className='project-menu-content';menu.append(menuContent)
  for(const id of ['projectSearch','projectPick','newProject','duplicateProject','importProject','recoverProject','exportBtn','documentationBtn','toggleInspector','panelSize','themeToggle','account']){
   const node=document.getElementById(id);if(!node)continue
   const wrapper=id==='panelSize'?document.createElement('label'):null
   if(wrapper){wrapper.className='menu-range';wrapper.textContent='Inspector width ';wrapper.append(node);menuContent.append(wrapper)}else menuContent.append(node)
  }
  header.append(menu)
 }
 if(header&&!document.getElementById('studioQuickActions')){
  const quick=document.createElement('div');quick.id='studioQuickActions';quick.className='studio-quick-actions'
  quick.innerHTML='<button id="studioAdd" class="primary" type="button">＋ Add component</button><button id="studioUndo" type="button" aria-label="Undo">↶</button><button id="studioCanvasExpand" type="button" aria-pressed="false">Widen canvas</button><span class="studio-themes" role="group" aria-label="Theme"><button type="button" data-studio-theme="Soft Ivory">Light</button><button type="button" data-studio-theme="Midnight Black">Dark</button><button type="button" data-studio-theme="Nature Green">Nature</button></span><button type="button" data-studio-route="Simulate">Simulate</button><button type="button" data-studio-route="Code">Code</button><button type="button" data-studio-route="Review">Review</button>'
  header.append(quick)
  quick.querySelector('#studioAdd')?.addEventListener('click',()=>document.getElementById('add')?.click())
  quick.querySelector('#studioUndo')?.addEventListener('click',()=>document.getElementById('undo')?.click())
  quick.querySelectorAll('[data-studio-route]').forEach(button=>button.addEventListener('click',()=>go(button.dataset.studioRoute)))
  quick.querySelectorAll('[data-studio-theme]').forEach(button=>button.addEventListener('click',()=>{const dialog=document.getElementById('appearanceDialog'),select=document.getElementById('appearanceTheme');if(dialog&&!dialog.open)dialog.showModal();if(select){select.value=button.dataset.studioTheme;select.dispatchEvent(new Event('change',{bubbles:true}))}dialog?.close()}))
 }
 document.getElementById('workspaceCanvasFocus')?.addEventListener('click',()=>document.getElementById('map')?.scrollIntoView({block:'center'}))
 document.getElementById('workspaceDrawerToggle')?.addEventListener('click',()=>{const panel=document.getElementById('simulationPanel');if(panel){if(drawer.hidden){drawer.__restoreInstrument?.();return}panel.open=!panel.open}})
 document.getElementById('workspaceComponentsToggle')?.addEventListener('click',()=>{const open=frame.dataset.library!=='open';frame.dataset.library=open?'open':'closed';const library=document.getElementById('library');if(library)library.open=open})
 libraryHeader.querySelector('button').onclick=()=>{frame.dataset.library='closed';const library=document.getElementById('library');if(library)library.open=false}
 document.getElementById('library')?.addEventListener('toggle',event=>{frame.dataset.library=event.target.open?'open':'closed'})
}
constructIdeShell()
window.addEventListener('load', () => {
 const toolbar = document.getElementById('tools')
 if (!toolbar) return
 const more = document.createElement('details')
 more.className = 'canvas-more'
 const summary = document.createElement('summary')
 summary.textContent = 'Edit tools'
 more.append(summary)
 const menu=document.createElement('div');menu.className='canvas-menu-panel';more.append(menu)
 const essential=['zoomSelection']
 for (const id of essential) { const button=document.getElementById(id);if(button)toolbar.append(button) }
 for (const id of ['pick','rotatePart','detach','remove','resetView','undo','redo','snapToggle','duplicatePart','multiSelectToggle','lockPart','alignLeft','alignTop','distributeX','distributeY','highlightNet','clearNetHighlight']) {
  const button = document.getElementById(id)
  if (button) menu.append(button)
 }
 const colorLabel=document.createElement('label');colorLabel.className='wire-color-control';colorLabel.title='Signal wire colour';colorLabel.textContent='Wire '
 const color=document.createElement('input');color.type='color';color.id='wireColor';color.setAttribute('aria-label','Signal wire colour')
 try{color.value=localStorage.cmWireColor||getComputedStyle(document.documentElement).getPropertyValue('--wire-color').trim()||'#2f8f86'}catch{color.value='#2f8f86'}
 color.addEventListener('input',()=>{document.documentElement.style.setProperty('--wire-color',color.value);try{localStorage.cmWireColor=color.value}catch{};window.renderCanvas?.()})
 colorLabel.append(color);menu.append(colorLabel)
 const motionLabel=document.createElement('label'),motion=document.createElement('input')
 motion.type='checkbox';motion.id='wireMotion'
 try{motion.checked=localStorage.cmWireMotion!=='off'}catch{motion.checked=true}
 const applyWireMotion=()=>{document.body.dataset.wireMotion=motion.checked?'on':'off';try{localStorage.cmWireMotion=document.body.dataset.wireMotion}catch{}}
 applyWireMotion();motion.addEventListener('change',applyWireMotion)
 motionLabel.append(motion,document.createTextNode(' Animate wires'));menu.append(motionLabel)
 const replay=document.createElement('button');replay.type='button';replay.id='replayWires';replay.textContent='Replay wires';replay.title='Draw connected wires one at a time';replay.setAttribute('aria-pressed','false')
 replay.addEventListener('click',()=>{
  const playing=window.CircuitMindReplayWires?.()
  replay.textContent=playing?'Stop wire replay':'Replay wire drawing';replay.setAttribute('aria-pressed',String(Boolean(playing)))
  if(!playing&&!document.querySelector('#map [data-wire]'))document.getElementById('hint').textContent='Connect two terminals to replay wire drawing.'
  else if(!playing&&(motion.checked===false||window.matchMedia('(prefers-reduced-motion: reduce)').matches))document.getElementById('hint').textContent='Wire motion is disabled in your motion settings.'
 })
 window.addEventListener('circuitmind:wire-replay-stopped',()=>{replay.textContent='Replay wires';replay.setAttribute('aria-pressed','false')})
 motion.addEventListener('change',()=>{if(!motion.checked&&replay.getAttribute('aria-pressed')==='true')window.CircuitMindReplayWires?.()})
 toolbar.append(replay)
 toolbar.append(more)
})
function initializeFloatingInstrument(){
 const drawer=document.getElementById('instrumentDrawer'),panel=document.getElementById('simulationPanel'),summary=panel?.querySelector('summary')
 if(!drawer||!panel||!summary||document.getElementById('instrumentPanelControls'))return
 const controls=document.createElement('span');controls.id='instrumentPanelControls';controls.className='instrument-panel-controls';controls.innerHTML='<button type="button" data-instrument-action="minimize" aria-label="Minimize instruments">−</button><button type="button" data-instrument-action="close" aria-label="Close instruments">×</button>';summary.append(' ',controls)
 const save=()=>{try{localStorage.cmInstrumentPanel=JSON.stringify({minimized:drawer.dataset.minimized==='true',hidden:drawer.hidden,left:drawer.style.left,top:drawer.style.top})}catch{}}
 try{const state=JSON.parse(localStorage.cmInstrumentPanel||'{}');drawer.hidden=state.hidden!==false;drawer.dataset.minimized=state.minimized?'true':'false';if(state.left){drawer.style.left=state.left;drawer.style.right='auto'}if(state.top){drawer.style.top=state.top;drawer.style.bottom='auto'}}catch{drawer.hidden=true}
 controls.addEventListener('click',event=>{event.stopPropagation();const action=event.target.closest('[data-instrument-action]')?.dataset.instrumentAction;if(action==='minimize')drawer.dataset.minimized=drawer.dataset.minimized==='true'?'false':'true';if(action==='close')drawer.hidden=true;save()})
 let drag=null
 summary.addEventListener('pointerdown',event=>{if(event.target.closest('button'))return;const box=drawer.getBoundingClientRect();drag={x:event.clientX,y:event.clientY,left:box.left,top:box.top};summary.setPointerCapture?.(event.pointerId);event.preventDefault()})
 summary.addEventListener('pointermove',event=>{if(!drag)return;drawer.style.left=Math.max(8,Math.min(window.innerWidth-drawer.offsetWidth-8,drag.left+event.clientX-drag.x))+'px';drawer.style.top=Math.max(8,Math.min(window.innerHeight-44,drag.top+event.clientY-drag.y))+'px';drawer.style.right='auto';drawer.style.bottom='auto'})
 summary.addEventListener('pointerup',()=>{if(drag){drag=null;save()}})
 drawer.__restoreInstrument=()=>{drawer.hidden=false;save()}
}
window.addEventListener('load',()=>setTimeout(initializeFloatingInstrument,0))
const $=id=>document.getElementById(id)
function setupShellControls(){const main=document.querySelector('main'),inspector=$('toggleInspector'),size=$('panelSize'),canvasExpand=$('studioCanvasExpand');if(!main||!inspector)return;inspector.onclick=()=>{const collapsed=main.dataset.inspector==='collapsed';main.dataset.inspector=collapsed?'open':'collapsed';inspector.setAttribute('aria-pressed',String(!collapsed))};if(size)size.oninput=()=>main.style.setProperty('--inspector-width',size.value+'px');if(canvasExpand){const sync=()=>{const wide=main.dataset.inspector==='collapsed',label=wide?'Show inspector':'Widen canvas';canvasExpand.textContent=label;canvasExpand.setAttribute('aria-label',label);canvasExpand.title=label;canvasExpand.setAttribute('aria-pressed',String(wide))};canvasExpand.onclick=()=>inspector.click();new MutationObserver(sync).observe(main,{attributes:true,attributeFilter:['data-inspector']});sync()}}
window.addEventListener('load',()=>setTimeout(setupShellControls,0))
function setupDialogFocusManagement(){
 if(typeof MutationObserver!=='function')return
 const dialogs=[...document.querySelectorAll('dialog')]
 dialogs.forEach(dialog=>{
  let previous=null
  const focusFirst=()=>{const target=dialog.querySelector('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');target?.focus?.()}
  const observer=new MutationObserver(()=>{
   if(dialog.open){if(!previous)previous=document.activeElement;queueMicrotask(focusFirst)}
   else if(previous){const target=previous;previous=null;target.isConnected&&target.focus?.()}
  })
  observer.observe(dialog,{attributes:true,attributeFilter:['open']})
  dialog.addEventListener('close',()=>{if(previous){const target=previous;previous=null;target.isConnected&&target.focus?.()}})
   dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return
    const focusables=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(node=>node.getClientRects().length)
    if(!focusables.length)return
    const first=focusables[0],last=focusables[focusables.length-1]
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
   })
 })
}
// Deferred startup scripts execute after the document is parsed, so install
// focus management immediately instead of waiting for `load` (which can fire
// after startup has already exposed the controls to keyboard users).
setupDialogFocusManagement()
// These presentation/education modules are optional at startup. Keep their
// loading bounded and deduplicated so a stalled resource cannot hold the
// application in an unresolved state. A late Academy response still hydrates
// Learn; the other modules retain their existing graceful feature guards.
const studioOptionalLoads=new Map()
function loadStudioOptional(name,{ready=()=>{},failed=()=>{},timeoutMs=6000}={}){
 if(studioOptionalLoads.has(name)){
  const pending=studioOptionalLoads.get(name);if(ready||failed)pending.then(ready,failed);return pending
 }
 const script=document.createElement('script');script.src=name
 const pending=new Promise((resolve,reject)=>{
  let settled=false
  const finish=error=>{
   if(settled)return
   settled=true;clearTimeout(timer)
   script.onload=script.onerror=null
   if(error){script.remove();reject(error)}else resolve()
  }
  const timer=setTimeout(()=>finish(Error('Optional resource timed out: '+name)),timeoutMs)
  script.onload=()=>finish()
  script.onerror=()=>finish(Error('Optional resource unavailable: '+name))
  document.head.append(script)
 })
 studioOptionalLoads.set(name,pending)
 pending.then(ready,failed)
 return pending
}
if(!window.CircuitMindAcademy)loadStudioOptional('academy.js',{
 ready:()=>{if(typeof renderAcademy==='function')renderAcademy()},
 failed:()=>{const feedback=document.getElementById('lessonFeedback');if(feedback)feedback.textContent='Engineering Academy is unavailable for this session. Studio remains usable.'}
})
if(!window.CircuitMindMentorUI)loadStudioOptional('mentor-ui.js')
if(!window.CircuitMindHardwareAdvisor)loadStudioOptional('hardware-advisor.js')
if(!window.CircuitMindSimulation)loadStudioOptional('simulation.js')
const maxWorkspaceBytes=5*1024*1024,maxSnapshots=8
const validEmbeddedDefinitions=c=>window.CircuitMindSchema.validPortableCircuit(c)
const isValidWorkspace=value=>Boolean(value&&Array.isArray(value.projects)&&value.projects.length&&Number.isInteger(value.active)&&value.projects[value.active]&&value.projects.every(p=>p&&typeof p.name==='string'&&Array.isArray(p.circuits)&&p.circuits.length&&Number.isInteger(p.current)&&p.circuits[p.current]&&Array.isArray(p.links)&&p.circuits.every(c=>c&&typeof c.name==='string'&&Array.isArray(c.loads)&&validEmbeddedDefinitions(c)&&(c.ports==null||Array.isArray(c.ports)))))
const isValidProject=value=>Boolean(value&&typeof value.name==='string'&&Array.isArray(value.circuits)&&value.circuits.length&&Array.isArray(value.links)&&value.circuits.every(c=>c&&typeof c.name==='string'&&Array.isArray(c.loads)&&validEmbeddedDefinitions(c)&&(c.ports==null||Array.isArray(c.ports))))
let workspace=initialWorkspace(),storageOK=true,lastPersistedWorkspace=null
try{
 if(localStorage.cmWorkspace){
  const restored=decodeWorkspace(localStorage.cmWorkspace)
  if(!isValidWorkspace(restored)){
   throw Error('Invalid workspace structure')
  }
  workspace=restored;lastPersistedWorkspace=encodeWorkspace(workspace)
 }
 else if(localStorage.cmStudy){workspace=initialWorkspace(JSON.parse(localStorage.cmStudy,(k,v)=>v==='unknown'?NaN:v));lastPersistedWorkspace=encodeWorkspace(workspace)}
}catch{storageOK=false}
if(storageOK&&!lastPersistedWorkspace)lastPersistedWorkspace=encodeWorkspace(workspace)
if(storageOK&&lastPersistedWorkspace){try{if(!readSnapshots().length)localStorage.cmWorkspaceSnapshots=JSON.stringify([{at:new Date().toISOString(),reason:'initial',data:lastPersistedWorkspace}])}catch{} }
for(const savedProject of workspace.projects)for(const savedCircuit of savedProject.circuits)window.CircuitMindParts?.migrateCircuit?.(savedCircuit)
let project=workspace.projects[workspace.active],d=project.circuits[project.current],idx=0,version=0
let auditCacheVersion=-1,auditCache=null
let architectureDesigner=null,architectureDesignerProject=null
function mountArchitectWorkspace(){
 const host=$('architectureDesigner')||$('architectureMap')
 if(!host||!window.CircuitMindArchitect)return null
 if(architectureDesigner&&architectureDesignerProject===project)return architectureDesigner
 const initial=project.architecture||{version:1,nodes:[],edges:[],groups:[],camera:{x:0,y:0,scale:1}}
 architectureDesigner=window.CircuitMindArchitect.mountArchitecture(host,{initial,registry:window.CircuitMindPhysicalLibrary,context:{audit:typeof currentAudit==='function'?currentAudit():null},onChange(state){
  project.architecture=state
  try{persistWorkspace('architecture-edit')}catch(error){if($('status'))$('status').textContent='Architecture kept for this session: '+error.message}
  updateMentorContext()
 },placeCandidate(node,candidate){
  const profile=candidate?.profile||candidate
  if(typeof window.chooseHardware!=='function')return {status:'unavailable'}
  if(d.loads.some(load=>load.architectureNodeId===node.id||load.profile===profile.id))return {status:'duplicate'}
  const before=d.loads.length
  window.chooseHardware(profile)
  const placed=d.loads[before]
  if(!placed)return {status:'unplaced'}
  placed.architectureNodeId=node.id
  placed.architectureIdentity={id:profile.id,name:profile.name,source:profile.sourceName||profile.source||'registry'}
  edit()
  try{persistWorkspace('architecture-transfer')}catch{}
  return {status:'placed',load:placed}
 }})
 architectureDesignerProject=project
 window.CircuitMindArchitectureDesigner=()=>architectureDesigner
 return architectureDesigner
}
function readSnapshots(){
 try{const value=JSON.parse(localStorage.cmWorkspaceSnapshots||'[]');return Array.isArray(value)?value.filter(item=>item&&typeof item.data==='string'&&item.data.length<=maxWorkspaceBytes).slice(0,maxSnapshots):[]}catch{return []}
}
function writeWorkspaceSnapshot(previous,reason='autosave'){
 if(!storageOK||!previous)return
 try{
  const snapshots=readSnapshots();snapshots.unshift({at:new Date().toISOString(),reason,data:previous});localStorage.cmWorkspaceSnapshots=JSON.stringify(snapshots.slice(0,maxSnapshots))
 }catch{}
}
function persistWorkspace(reason='edit'){
 if(!storageOK)throw Error('Local storage unavailable')
 const encoded=encodeWorkspace(workspace)
 if(encoded.length>maxWorkspaceBytes)throw Error('Project is larger than the local 5 MB safety limit.')
 // Recovery snapshots must never prevent saving the current project. Storage
 // writes are atomic, so the previous project remains intact if this fails.
 const snapshots=readSnapshots()
 try{localStorage.cmWorkspace=encoded}catch(error){
  let saved=false
  for(let count=snapshots.length-1;count>=0;count--){
   try{
    if(count)localStorage.cmWorkspaceSnapshots=JSON.stringify(snapshots.slice(0,count))
    else localStorage.removeItem('cmWorkspaceSnapshots')
    localStorage.cmWorkspace=encoded;saved=true;break
   }catch{}
  }
  if(!saved){try{if(snapshots.length)localStorage.cmWorkspaceSnapshots=JSON.stringify(snapshots)}catch{};throw error}
 }
 const previous=lastPersistedWorkspace;lastPersistedWorkspace=encoded
 writeWorkspaceSnapshot(previous,reason)
}
function workspaceDirty(){
 if(!storageOK)return true
 try{return encodeWorkspace(workspace)!==lastPersistedWorkspace}catch{return true}
}
function ensureWorkspaceSaved(reason='switch'){
 if(!workspaceDirty())return true
 try{persistWorkspace(reason);return true}catch(error){$('status').textContent=error.message==='Local storage unavailable'?'Session only':error.message;return false}
}
window.addEventListener('beforeunload',event=>{
 if(!workspaceDirty())return
 event.preventDefault();event.returnValue=''
})
function uniqueProjectName(base){let name=String(base||'Untitled project').trim()||'Untitled project';for(let n=2;workspace.projects.some(item=>item.name.toLowerCase()===name.toLowerCase());n++)name=String(base||'Untitled project')+' '+n;return name}
window.CircuitMindStudio={getCircuit:()=>d,getProject:()=>project,getParts:()=>window.CircuitMindParts||null,importProject:incoming=>{
 if(!ensureWorkspaceSaved('import'))throw Error('Save the current project before importing another copy.')
 const source=incoming?.project&&typeof incoming.project==='object'?incoming.project:incoming
 if(!isValidProject(source))throw Error('Portable project must contain bounded circuits, loads, ports and links.')
 const encoded=JSON.stringify({...source,current:0});if(encoded.length>maxWorkspaceBytes)throw Error('Portable project exceeds the 5 MB safety limit.')
 const copy=decodeWorkspace(encoded);copy.name=uniqueProjectName(copy.name);copy.current=0;workspace.projects.push(copy);workspace.active=workspace.projects.length-1;project=copy;commitView();ensureWorkspaceSaved('import');return copy
}}
Object.assign(window.CircuitMindStudio,{isDirty:workspaceDirty,save:()=>ensureWorkspaceSaved('manual'),
 addVirtualSupply:(voltage,currentLimit)=>{
  if(!Number.isFinite(voltage)||voltage<0||voltage>60||!Number.isFinite(currentLimit)||currentLimit<=0||currentLimit>100)return false
  const part={name:'Virtual DC supply',type:'module',art:'physical',asset:'/assets/components/virtual-dc-supply.svg',w:160,h:100,
   assetStatus:'virtual-instrument',note:'Ideal virtual instrument · simulation only',
   pads:[{id:'positive',label:'+',kind:'power',x:20,y:76},{id:'negative',label:'GND',kind:'ground',x:140,y:76}]}
  window.chooseHardware(part)
  d.loads.at(-1).simulation={model:'dc-supply',voltageV:voltage,currentLimitA:currentLimit,terminals:['positive','negative'],provenance:'User-configured virtual instrument'}
  edit();return true
 },
 setIdealPassive:(index,kind,value)=>{
  const load=d.loads[index],p=load&&Parts.model(load)
  if(!load||!p||p.type==='board'||p.pads.length!==2||p.pads.some(a=>a.locked)||!['none','resistor','capacitor'].includes(kind))return false
  if(kind!=='none'&&(!Number.isFinite(value)||value<=0))return false
  if(load.simulation&&!['resistor','capacitor'].includes(load.simulation.model))return false
  remember()
  if(kind==='none')delete load.simulation
  else load.simulation={model:kind,[kind==='resistor'?'resistanceOhm':'capacitanceF']:value,terminals:p.pads.map(a=>a.id),provenance:'User-declared ideal passive model'}
  edit();return true
 },
 setVirtualSupply:(index,voltage,currentLimit)=>{
  const load=d.loads[index]
  if(load?.simulation?.model!=='dc-supply'||load.simulation.provenance!=='User-configured virtual instrument'||
   !Number.isFinite(voltage)||voltage<0||voltage>60||!Number.isFinite(currentLimit)||currentLimit<=0||currentLimit>100)return false
  remember();Object.assign(load.simulation,{voltageV:voltage,currentLimitA:currentLimit});edit();return true
 }
})
let simulationSession=null
 function setupSimulation(){const api=window.CircuitMindSimulation;if(!api||!$('simulationStart'))return;const status=$('simulationStatus'),readings=$('simulationReadings');const show=()=>{const state=simulationSession?.getState();status.textContent=state?state.status:'Idle';readings.textContent=state?.result?.ok?JSON.stringify(state.result.analysis==='transient'?state.result.state:state.result,null,2):(state?.result?.error||'')};$('simulationStart').onclick=()=>{simulationSession=api.createSimulationSession(d,Parts);simulationSession.configure({analysis:$('simulationAnalysis').value});simulationSession.start();show();window.CircuitMindWarningUI?.evaluate('simulation-readiness')};$('simulationPause').onclick=()=>{simulationSession?.pause();show()};$('simulationResume').onclick=()=>{simulationSession?.resume();show()};$('simulationStop').onclick=()=>{simulationSession?.stop();show()};$('simulationReset').onclick=()=>{simulationSession?.reset();show()};$('instrumentRead').onclick=()=>{const result=simulationSession?.getState().result;if(!result){status.textContent='Start a simulation before reading.';return}const kind=$('instrumentKind').value,node=$('instrumentNode')?.value||$('probePositive')?.value||'',branch=$('instrumentBranch')?.value||'',config={node,branch};if($('instrumentRange')?.value)config.range=Number($('instrumentRange').value);try{readings.textContent=JSON.stringify(api.measure(result,api.createInstrument(kind,config)),null,2)}catch(error){readings.textContent=error.message}}}
window.addEventListener('load',()=>setTimeout(setupSimulation,0))
const applyElectricalEvidence=window.CircuitMindElectricalBridge?.applyElectricalEvidence||(()=>{})
function auditStudioCircuit(circuit,index,result=verifyCircuit(project,index,circuit)){
 let topology
 if(typeof inspectElectricalSafety==='function'){
  try{
   topology=studioSafetyTopology(circuit,Parts.electricalEdges(circuit),endpoint=>Parts.ref(circuit,endpoint)?.pad)
   result.safety=inspectElectricalSafety(topology)
   result.issues.push(...result.safety.findings.map(f=>[f.severity,f.message,f]))
  }catch(error){
   console.error('CircuitGuard topology audit failed',error)
   result.issues.push(['Unknown','CircuitGuard topology checks are unavailable for this circuit.'])
  }
 }
 result.supporting=typeof reviewCircuit==='function'?reviewCircuit(circuit,4,topology,undefined,component=>Parts.model(component).pads):[]
 return result
}
const currentAudit=()=>{
 if(auditCacheVersion===version&&auditCache)return auditCache
 d.loads.forEach(applyElectricalEvidence)
 auditCache=auditStudioCircuit(d,project.current)
 auditCacheVersion=version
 return auditCache
}
let warningCoordinator=null,warningContext=null,warningReport=null
function warningAdvisor(){
 const factory=window.CircuitMindHardwareAdvisor?.createHardwareAdvisor
 if(typeof factory!=='function')return null
 try{return factory({inspectElectricalSafety:window.inspectElectricalSafety,analyzePowerTree:window.analyzePowerTree,resolveDependencies:window.resolveDependencies,registry:window.CircuitMindPhysicalLibrary,profiles:window.CircuitMindElectricalProfiles,planVoltageDivider:window.CircuitMindCorrections?.planVoltageDivider})}catch{return null}
}
function warningInput(){return {project,circuit:d,profiles:window.CircuitMindElectricalProfiles||{},registry:window.CircuitMindPhysicalLibrary}}
function warningCircuitReport(input){
 const circuit=input?.circuit||d,index=project.circuits.indexOf(circuit),advisor=warningAdvisor(),base=advisor?.analyze?.({circuit,profiles:input?.profiles||window.CircuitMindElectricalProfiles||{}})||{},audit=index===project.current?currentAudit():auditStudioCircuit(circuit,index)
 const safetyFindings=audit?.safety?.findings||[],supporting=(audit?.supporting||[]).map(item=>({...item,rule:item.rule||item.kind||'CM-SUPPORTING-001',severity:item.severity||'Warning',message:item.message||item.reason||('Verify '+(item.kind||'supporting requirement')+'.'),affected:item.affected||item.component||null}))
 return {...base,findings:[...(base.findings||[]),...safetyFindings,...supporting],coverage:base.coverage||audit?.safety?.coverage||{status:'unknown'}}
}
function ensureWarningCoordinator(){
 const api=window.CircuitMindWarningCoordinator
 if(!api?.createWarningCoordinator)return null
 if(warningCoordinator&&warningContext?.project===project&&warningContext?.circuit===d)return warningCoordinator
 const advisor=warningAdvisor()
 warningCoordinator=api.createWarningCoordinator({advisor,evaluateCircuit:warningCircuitReport,evaluatePurchase:input=>input?.report||advisor?.analyzePurchase?.(input)||{prePurchaseFindings:[],coverage:{status:'unknown'}}})
 warningContext={project,circuit:d}
 warningReport=null
 return warningCoordinator
}
function warningSeverityClass(value){return String(value||'unknown').toLowerCase().replace(/[^a-z]/g,'')}
function locateWarning(item){
 const component=item?.affected?.components?.[0],match=String(component||'').match(/(?:instance:|#)?(\d+)$/)
 if(match){idx=Number(match[1]);edit();$('map')?.scrollIntoView({block:'center'})}
 const pin=item?.affected?.terminals?.[0],node=pin&&$('map')?.querySelector('[data-pad="'+String(pin).replace(/"/g,'')+'"]');node?.focus?.();node?.scrollIntoView?.({block:'center',inline:'center'})
}
function renderWarningReport(result){
 warningReport=result
 const summary=$('warningSummary'),status=$('warningStatus'),host=$('warningList');if(!host)return
 const active=result?.warnings||[],resolved=result?.resolved||[]
 if(summary)summary.textContent=active.length?`${active.length} active · ${active.filter(item=>item.severity==='CRITICAL').length} critical`:(resolved.length?`resolved ${resolved.length}`:'no active warnings')
 if(status)status.textContent=result?.coverage?.status==='incomplete'?'Evaluation is incomplete; missing wiring or specifications are not treated as safe.':active.length?'Review the affected nets, evidence and recommended actions before approving changes.':'No active deterministic warnings in the current evidence.'
 host.replaceChildren()
 const add=(item,resolvedItem=false)=>{const details=document.createElement('details');details.className='warning-item '+warningSeverityClass(item.severity)+(resolvedItem?' resolved':'');const head=document.createElement('summary');head.textContent=(resolvedItem?'Resolved · ':'')+item.severity+' · '+(item.ruleId||'Engineering review');details.append(head);const body=document.createElement('div');body.className='warning-item-body';const explanation=document.createElement('strong');explanation.textContent=item.explanation||'The available engineering evidence requires review.';body.append(explanation);const affected=[...(item.affected?.components||[]),...(item.affected?.terminals||[]),...(item.affected?.nets||[])];if(affected.length){const line=document.createElement('span');line.textContent='Affected: '+affected.join(', ');body.append(line)}const evidence=document.createElement('span');evidence.textContent='Evidence: '+(item.evidence?.kind||'unknown')+' · confidence '+(item.evidence?.confidence||'unknown');body.append(evidence);for(const rec of item.recommendations||[]){const line=document.createElement('span');line.textContent=(rec.mandatory?'Mandatory: ':'Recommended: ')+rec.text;body.append(line)}if(!resolvedItem){const actions=document.createElement('section');const locate=document.createElement('button');locate.type='button';locate.textContent='Locate affected item';locate.onclick=()=>locateWarning(item);actions.append(locate);if(item.recommendations?.length){const preview=document.createElement('button');preview.type='button';preview.textContent='Preview corrections';preview.onclick=()=>$('reviewChanges')?.click();actions.append(' ',preview)}body.append(actions)}details.append(body);host.append(details)}
 active.forEach(item=>add(item));resolved.slice(0,4).forEach(item=>add(item,true))
 if(!active.length&&!resolved.length)host.textContent='No warnings have been reported for this context.'
 const context=warningInput();context.warningReport=result;window.CircuitMindMentorUI?.updateMentorContext(context)
}
function evaluateWarnings(lifecycle='final-review',detail={}){
 const coordinator=ensureWarningCoordinator();if(!coordinator)return Promise.resolve(null)
 const input=lifecycle==='pre-purchase'?{...(detail.input||{}),report:detail.report}:warningInput()
 if(lifecycle!=='pre-purchase'&&lifecycle!=='selection')$('warningStatus').textContent='Checking committed circuit changes…'
 return coordinator.schedule(input,lifecycle,60).then(result=>{if(!result||result.cancelled)return result;renderWarningReport(result);return result}).catch(error=>{if($('warningStatus'))$('warningStatus').textContent='Warning evaluation unavailable: '+error.message;return null})
}
window.CircuitMindWarningUI={evaluate:evaluateWarnings,getReport:()=>warningReport,render:renderWarningReport}
window.addEventListener('circuitmind:pre-purchase',event=>evaluateWarnings('pre-purchase',event.detail||{}))
window.addEventListener('circuitmind:warning-lifecycle',event=>evaluateWarnings(event.detail?.lifecycle||'final-review',event.detail||{}))
if(window.CircuitMindStudio)Object.assign(window.CircuitMindStudio,{getAudit:()=>currentAudit(),reassess:()=>{
 auditCacheVersion=-1;auditCache=null
 const audit=currentAudit();edit();evaluateWarnings('final-review');return audit
}})
function reviewLine(parent,title,detail){
 const line=document.createElement('div'),head=document.createElement('b'),body=document.createElement('small')
 head.textContent=title;body.textContent=detail;line.append(head,body);$(parent).append(line)
}
$('reviewChanges').onclick=()=>{
 const revision=version
 $('library').open=false;const frame=$('ideFrame');if(frame)frame.dataset.library='closed'
 const dependencyFindings=currentAudit().supporting
 const {before,after,candidate,changes}=planCorrections(project,project.current)
 $('delta').textContent=d.name+' · Findings '+before.issues.length+' → '+after.issues.length
 $('proposed').replaceChildren();$('remaining').replaceChildren()
 if(!candidate)$('proposed').textContent='No automatic change would reduce findings. Review missing ratings, hardware limits and available pins manually.'
 changes.forEach((change,i)=>reviewLine('proposed','Change '+(i+1),change))
 const physical=$('physicalCorrection'),sourceSelect=$('correctionSource'),targetSelect=$('correctionTarget'),groundSelect=$('correctionGround'),approve=$('approvePhysicalCorrection')
 if(physical&&dependencyFindings.some(f=>f.kind==='voltage-divider')){
  physical.hidden=false;const boardPads=Parts.model(d,true).pads.map(p=>({i:-1,pad:p.id,label:d.name+' · '+p.label}));const terminals=boardPads.concat(d.loads.flatMap((l,i)=>Parts.model(l).pads.map(p=>({i,pad:p.id,label:l.name+' · '+p.label}))))
  const options=terminals.filter(x=>x.pad).map(x=>new Option(x.label,JSON.stringify({i:x.i,pad:x.pad})))
  for(const s of [sourceSelect,targetSelect,groundSelect])s.replaceChildren(...options.map(o=>new Option(o.textContent,o.value)))
  physical.querySelector('[data-divider-evidence]')?.remove()
  const evidenceInputs=document.createElement('details'), heading=document.createElement('summary')
  evidenceInputs.dataset.dividerEvidence='true'
  heading.textContent='Documented electrical limits'
  evidenceInputs.append(heading)
  physical.append(evidenceInputs)
  const fields={}
  const input=(key,name,type)=>{
   const label=document.createElement('label'), control=document.createElement('input')
   control.type=type
   if(type==='number'){control.step='any';if(key!=='inputMin')control.min='0'}
   if(type==='text')control.maxLength=500
   label.append(name+' ',control)
   evidenceInputs.append(label)
   fields[key]=control
  }
  for(const [key,name] of Object.entries(window.CircuitMindCorrections.dividerInputs))input(key,name,'number')
  input('source','Sources and pages for limits, conditions and resistor ratings','text')
  input('unidirectional','Confirmed unidirectional push-pull signal, nonnegative levels and common return','checkbox')
  input('sequenceSafe','Documented power sequence keeps both devices within their input limits','checkbox')
  const stale=version
  const refresh=()=>{
   const evidence=Object.fromEntries(Object.entries(fields).map(([key,control])=>[
    key,control.type==='checkbox'?control.checked:control.type==='number'?control.valueAsNumber:control.value
   ]))
   const plan=window.CircuitMindCorrections.planVoltageDivider(d,{edges:Parts.edges(d),
    source:JSON.parse(sourceSelect.value||'null'),target:JSON.parse(targetSelect.value||'null'),
    ground:JSON.parse(groundSelect.value||'null'),evidence})
   $('correctionValues').textContent=plan.values
    ? 'Preview: '+plan.values.rTop+' Ω / '+plan.values.rBottom+' Ω · worst-case high '+plan.values.minimumHigh.toFixed(2)+'–'+plan.values.maximumHigh.toFixed(2)+' V.'
    : plan.reason
   approve.disabled=!plan.values||stale!==version
   approve.onclick=()=>{
    if(stale!==version||!plan.values)return
    plan.approved=true
    if(window.approveVoltageDividerCorrection(plan).status==='applied')$('corrections').close()
   }
  }
  for(const control of Object.values(fields))control.oninput=refresh
  for(const select of [sourceSelect,targetSelect,groundSelect])select.onchange=refresh
  $('rejectPhysicalCorrection').onclick=()=>{physical.hidden=true;approve.onclick=null}
  refresh()
 }else if(physical)physical.hidden=true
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
window.addEventListener('mentor:correction-preview',()=>{$('reviewChanges')?.click()})
$('cancelFix').onclick=()=>$('corrections').close()
function field(parent,obj,key,title){
 const label=document.createElement('label'),input=document.createElement('input')
 label.textContent=title
 input.type='number';input.min=0;input.step='any';input.value=Number.isFinite(obj[key])?obj[key]:''
 input.oninput=()=>{remember();obj[key]=input.valueAsNumber;draw();window.CircuitMindWarningUI?.evaluate('value-change')}
 label.append(input);$(parent).append(label)
}
function observation(parent,obj,key,title,yes,no){
 const label=document.createElement('label'),select=document.createElement('select')
 label.textContent=title
 for(const [value,text] of [['','Unknown'],['present',yes],['missing',no]])select.add(new Option(text,value))
 select.value=obj[key]||''
 select.onchange=()=>{remember();obj[key]=select.value;edit();window.CircuitMindWarningUI?.evaluate(key==='converter'||key==='ground'?'power-source-change':'value-change')}
 label.append(select);$(parent).append(label)
}
function renderStressInspector(load){
 const host=$('stressInspector')
 const wasOpen=host.querySelector('details')?.open
 host.replaceChildren()
 if(!load)return
 const details=document.createElement('details'), summary=document.createElement('summary')
 details.open=Boolean(wasOpen)
 summary.textContent='Component ratings and operating conditions'
 details.append(summary)
 host.append(details)
 const profile=load.stressRatings||{}, operating=load.stressOperating||{}
 const pads=Parts.model(load).pads
 const field=(parent,label,type,value='')=>{
  const row=document.createElement('label'), input=document.createElement('input')
  row.textContent=label+' '
  input.type=type
  if(type==='number')input.step='any'
  if(type==='text')input.maxLength=300
  input.value=value
  row.append(input)
  parent.append(row)
  return input
 }
 const option=(parent,label,choices,value)=>{
  const row=document.createElement('label'), select=document.createElement('select')
  row.textContent=label+' '
  select.append(new Option('Unspecified',''),...choices.map(([id,title])=>new Option(title,id)))
  select.value=value||''
  row.append(select)
  parent.append(row)
  return select
 }
 const kind=option(details,'Component type',Object.keys(stressFields).map(key=>[key,key]),profile.kind)
 const form=document.createElement('form')
 details.append(form)
 const labelFor=key=>key.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())
 const drawForm=()=>{
  form.replaceChildren()
  const source=field(form,'Rating source and page (for new or replaced ratings)','text')
  const choices=pads.map(pad=>[pad.id,pad.label||pad.id])
  const first=option(form,'First terminal (+ / anode / drain)',choices,profile.pins?.[0])
  const second=option(form,'Second terminal (− / cathode / source)',choices,profile.pins?.[1])
  const role=field(form,'Documented supporting component role','text',load.supportingRole?.kind)
  const roleValue=field(form,'Documented supporting component value','text',load.supportingRole?.rating)
  const roleSource=field(form,'Source and page for the supporting role','text',load.supportingRole?.source)
  const availableRequirements=load.supportingRequirements||load.electricalEvidence?.supportingRequirements||[]
  const requirements=typeof bindSupportingPads==='function'?bindSupportingPads(load,availableRequirements,pads):availableRequirements
  const mappings=requirements.map(requirement=>{
   const group=document.createElement('fieldset'), legend=document.createElement('legend')
   legend.textContent=requirement.kind+' required connections'
   group.append(legend)
   form.append(group)
   return [requirement,option(group,'First documented pad',choices,requirement.requiredPads?.[0]),
    option(group,'Second documented pad',choices,requirement.requiredPads?.[1]),
    field(group,'Source and page for this pad pair','text',requirement.padPairSource)]
  })
  const gate=kind.value==='mosfet'?option(form,'MOSFET gate terminal',choices,profile.pins?.[2]):null
  const ratings={}
  if(kind.value)for(const key of [...stressFields[kind.value],'junctionMaximumC','thermalResistanceCPerW',
   'transientImpedanceCPerW','thermalPulseDurationS']){
   const type=['chemistry','chargeMethod'].includes(key)?'text':'number'
   ratings[key]=field(form,labelFor(key)+' (documented rating)',type,profile[key]?.value)
   if(profile[key]?.source)ratings[key].title=profile[key].source
  }
  const thermalRatingCondition=field(form,'Documented thermal mounting condition','text',profile.thermalResistanceCPerW?.condition)
  const transientRatingCondition=field(form,'Documented transient thermal pulse and mounting conditions','text',profile.transientImpedanceCPerW?.condition)
  const resistanceRatingCondition=field(form,'Documented on-resistance condition','text',profile.onResistanceOhms?.condition)
  const soaRatingCondition=kind.value==='mosfet'?field(form,'Documented SOA conditions (temperature, single or repetitive pulse)','text',profile.soaCurrentMaxA?.condition):null
  const clearingRatingCondition=kind.value==='fuse'?field(form,'Documented fuse clearing test conditions','text',profile.clearingTimeMaxS?.condition):null
  const withstandRatingCondition=kind.value==='fuse'?field(form,'Documented downstream withstand test conditions','text',profile.downstreamWithstandTimeS?.condition):null
  const pathSource=['fuse','protection-switch'].includes(kind.value)
   ?field(form,'Source for the documented series current path','text',profile.pathSource):null
  const switchState=kind.value==='protection-switch'?option(form,'Documented protection conduction in this scenario',[
   ['open','Open in both directions'],['closed-bidirectional','Closed in both directions'],
   ['conducts-first-to-second','Conducts from first terminal to second'],
   ['conducts-second-to-first','Conducts from second terminal to first']
  ],operating.switchState):null
  const driverRatingCondition=kind.value==='motor-driver'?field(form,'Documented driver test conditions (cooling and pulse duty)','text',
   profile.peakCurrentMaxA?.condition||profile.continuousCurrentMaxA?.condition):null
  const resistorRatingCondition=kind.value==='resistor'?field(form,'Documented resistor power rating conditions','text',profile.powerWatts?.condition):null
  const diodeSurgeCondition=kind.value==='diode'?field(form,'Documented diode surge waveform, temperature and repetition','text',profile.surgeCurrentMaxA?.condition):null
  const reference=field(form,'Common voltage reference identifier','text',operating.reference)
  const voltages=pads.map(pad=>[pad.id,field(form,(pad.label||pad.id)+' operating voltage (V)','number',operating.terminalVoltages?.[pad.id]?.volts)])
  const inputLimits=pads.map(pad=>[pad.id,field(form,(pad.label||pad.id)+' documented input maximum (V)','number',profile.inputLimits?.[pad.id]?.value)])
  const signalLimits=document.createElement('details'), signalSummary=document.createElement('summary')
  signalSummary.textContent='ADC bounds and digital logic states'
  signalLimits.append(signalSummary)
  const roleHelp=document.createElement('small')
  roleHelp.textContent='For wire checks, use uart-tx or uart-rx, or a role such as spi-sck-out, spi-mosi-in, spi-miso-out or spi-cs-in. Use -in or -out for the pin direction.'
  signalLimits.append(roleHelp)
  form.append(signalLimits)
  const pinChecks=pads.map(pad=>{
   const group=document.createElement('fieldset'), title=document.createElement('legend')
   title.textContent=pad.label||pad.id
   group.append(title)
   signalLimits.append(group)
   const controls={}
   for(const [key,label] of Object.entries({adcMinimum:'ADC minimum (V)',adcMaximum:'ADC maximum (V)',
    logicHighMinimum:'Logic-high minimum (V)',logicLowMaximum:'Logic-low maximum (V)',
    unpoweredMaximum:'Maximum input voltage while receiver is unpowered (V)',
    spiClockMaximumHz:'Maximum SPI clock input (Hz)',pwmMaximumHz:'Maximum hardware PWM frequency (Hz)'})){
    controls[key]=field(group,label,'number',profile.pinLimits?.[pad.id]?.[key]?.value)
   }
   const capabilities=profile.pinCapabilities?.[pad.id]
   return [pad.id,controls,option(group,'Operating logic state',[['high','High'],['low','Low']],
    operating.terminalVoltages?.[pad.id]?.logicState),
    field(group,'Active functions in this scenario (comma separated)','text',operating.pinFunctions?.[pad.id]?.join(', ')),
    field(group,'Documented supported functions (comma separated)','text',capabilities?.allowed?.join(', ')),
    option(group,'Documented boot sensitivity',[['yes','Boot-sensitive']],capabilities?.bootSensitive?'yes':''),
    field(group,'Operating output frequency (Hz)','number',operating.pinFrequencyHz?.[pad.id]),
    field(group,'Assigned shared-frequency PWM timer','text',capabilities?.pwmTimer),
    field(group,'Assigned PWM channel','text',capabilities?.pwmChannel),
    field(group,'Documented concurrent groups (comma-separated functions, groups separated by “;”)','text',
     capabilities?.concurrent?.map(group=>group.join(', ')).join('; ')),
    field(group,'Documented balancing tap index (0 = pack negative)','number',profile.balanceTaps?.byPad?.[pad.id])]
  })
  const conditions={}
  let shuntRegulating=null
  if(load.electricalEvidence?.shuntReference){
   const section=document.createElement('details'),title=document.createElement('summary')
   title.textContent='Optional shunt operating conditions';section.append(title);form.append(section)
   conditions.shuntCathodeCurrentA=field(section,'Actual cathode current (A)','number',operating.shuntCathodeCurrentA)
   shuntRegulating=option(section,'Operating mode',[['yes','Regulating']],operating.shuntRegulating?'yes':'')
  }
  if(load.electricalEvidence?.clockGuidance){
   const section=document.createElement('details'),title=document.createElement('summary')
   title.textContent='Optional controller clock';section.append(title);form.append(section)
   conditions.cpuClockHz=field(section,'CPU clock (Hz)','number',operating.cpuClockHz)
  }
  const regulatorLabels={boardExternalOutputCurrentA:'External load on board output (A)',regulatorOutputCurrentA:'Total regulator output current (A)',regulatorGroundCurrentA:'Regulator ground current (A)',
   regulatorThermalResistanceCPerW:'Effective regulator thermal resistance (°C/W)',regulatorThermalCondition:'Regulator thermal model conditions'}
  let regulatorDetails=null
  if(load.electricalEvidence?.boardPowerPath?.regulatorLimits){
   regulatorDetails=document.createElement('details');const title=document.createElement('summary'),help=document.createElement('p')
   title.textContent='Optional regulator operating estimates'
   help.textContent='Use actual total regulator output and ground currents. Thermal estimates require an effective resistance and its mounting conditions.'
   regulatorDetails.append(title,help);form.append(regulatorDetails)
  }
  for(const key of [...(stressOperatingFields[kind.value]||[]),'ambientC','totalDissipationW','thermalCondition',
   'onResistanceCondition','thermalPulsePowerW','thermalPulseDurationS','initialJunctionC','thermalPulseCondition',
   ...(load.electricalEvidence?.boardPowerPath?.regulatorLimits?['regulatorOutputCurrentA','regulatorGroundCurrentA',
    'regulatorThermalResistanceCPerW','regulatorThermalCondition',
    ...(load.electricalEvidence.boardPowerPath.regulatorLimits.externalOutputGuidance?['boardExternalOutputCurrentA']:[])]:[])]){
   if(key==='gateDrivePolarity')conditions[key]=option(form,'Documented on-state gate drive polarity',
    [['positive','Positive VGS'],['negative','Negative VGS']],operating[key])
   else conditions[key]=field(regulatorLabels[key]?regulatorDetails:form,regulatorLabels[key]||
    (kind.value==='diode'&&key==='forwardCurrentA'?'Average rectified forward current (A)':labelFor(key)+' (operating input)'),
    key.endsWith('Condition')||key.endsWith('Source')?'text':'number',operating[key])
  }
  const charging=option(form,'Charging scenario',[['yes','Charging']],operating.charging?'yes':'')
  const powerState=option(form,'Receiver power in this scenario',[['on','Powered'],['off','Unpowered']],operating.powerState)
  const protection=option(form,'Documented external battery protection',[['required','Required']],profile.externalProtection?.value)
  const protectionStatus=option(form,'External protection in this circuit',[['absent','Confirmed absent'],['present','Present, connection or rating needs review']],operating.protectionStatus)
  const balancing=option(form,'Documented cell balancing',[['required','Required']],profile.balancingRequirement?.value)
  const balancingStatus=option(form,'Cell balancing in this circuit',[['absent','Confirmed absent'],['present','Present, connection or rating needs review']],operating.balancingStatus)
  const polarized=option(form,'Documented capacitor polarity',[['yes','Polarized']],profile.polarized?'yes':'')
  const save=document.createElement('button'), message=document.createElement('p')
  save.textContent='Save electrical inputs'
  message.setAttribute('role','status')
  form.append(save,message)
  const value=input=>input.value.trim()===''?undefined:input.type==='number'?input.valueAsNumber:input.value.trim()
  form.onsubmit=event=>{
   event.preventDefault()
   const next={kind:kind.value,pins:[first.value,second.value],polarized:polarized.value==='yes',
    inputLimits:Object.create(null),pinLimits:Object.create(null),pinCapabilities:Object.create(null)}
   if(gate?.value){
    if(next.pins.includes(gate.value)){message.textContent='Choose a separate physical gate terminal.';return}
    next.pins.push(gate.value)
   }
   if(pathSource&&value(pathSource)){
    next.pathSource=value(pathSource)
    next.pathConflict=profile.pathSource===next.pathSource&&profile.pathConflict===true
   }
   const splitFunctions=text=>[...new Set(text.split(',').map(mode=>mode.trim().toLowerCase()).filter(Boolean))]
   const pinFunctions=Object.create(null), pinFrequencyHz=Object.create(null)
   const balanceTaps=Object.create(null)
   for(const [pad,,,requested,allowed,boot,frequency,timer,channel,groups,tap] of pinChecks){
    const index=value(tap)
    if((kind.value==='battery'||kind.value==='balancer')&&index!==undefined){
     if(!Number.isInteger(index)||index<0||index>64){message.textContent='Enter a whole tap index from 0 to 64.';return}
     balanceTaps[pad]=index
    }
    const hz=value(frequency)
    if(hz!==undefined){
     if(!(hz>0)){message.textContent='Operating frequency must be positive.';return}
     pinFrequencyHz[pad]=hz
    }
    const active=splitFunctions(requested.value), supported=splitFunctions(allowed.value)
    const concurrent=groups.value.split(';').map(splitFunctions).filter(group=>group.length)
    if(concurrent.some(group=>group.length<2||group.some(mode=>!supported.includes(mode)))){
     message.textContent='Each concurrent group needs at least two documented supported functions.';return
    }
    if(active.length)pinFunctions[pad]=active
    const pwmTimer=value(timer), pwmChannel=value(channel)
    if(Boolean(pwmTimer)!==Boolean(pwmChannel)){message.textContent='Enter both PWM timer and channel for a PWM allocation.';return}
    if(!supported.length&&!boot.value&&!pwmTimer)continue
    const previous=profile.pinCapabilities?.[pad]
    const bootSensitive=boot.value==='yes'
    if(previous && JSON.stringify(previous.allowed)===JSON.stringify(supported)&&previous.bootSensitive===bootSensitive&&
       previous.pwmTimer===pwmTimer&&previous.pwmChannel===pwmChannel&&
       JSON.stringify(previous.concurrent||[])===JSON.stringify(concurrent)){
     next.pinCapabilities[pad]=previous
    }else if(value(source)){
     next.pinCapabilities[pad]={allowed:supported,bootSensitive,pwmTimer,pwmChannel,concurrent,source:value(source)}
    }else{message.textContent='Enter a documented source and page for pin capabilities.';return}
   }
   if(Object.keys(balanceTaps).length){
    const previous=profile.balanceTaps
    if(previous&&JSON.stringify(previous.byPad)===JSON.stringify(balanceTaps))next.balanceTaps=previous
    else if(value(source))next.balanceTaps={byPad:balanceTaps,source:value(source)}
    else{message.textContent='Enter the documented source and page for the balancing tap order.';return}
   }
   for(const [pad,controls] of pinChecks)for(const [key,control] of Object.entries(controls)){
    const volts=value(control)
    if(volts===undefined)continue
    const previous=profile.pinLimits?.[pad]?.[key]
    if(previous?.value!==volts && !value(source)){message.textContent='Enter a documented source and page for ADC and logic limits.';return}
    const limits=next.pinLimits[pad]||=(Object.create(null))
    limits[key]=previous?.value===volts?previous:{value:volts,source:value(source)}
   }
   for(const [pad,control] of inputLimits){
    const maximum=value(control)
    if(maximum===undefined)continue
    const previous=profile.inputLimits?.[pad]
    if(previous?.value===maximum)next.inputLimits[pad]=previous
    else if(value(source))next.inputLimits[pad]={value:maximum,source:value(source)}
    else{message.textContent='Enter a source and page for the terminal input maximum.';return}
   }
   if(kind.value==='battery' && protection.value){
    next.externalProtection=profile.externalProtection||{value:protection.value,source:value(source)}
    if(!next.externalProtection.source){message.textContent='Enter a source and page for the external protection requirement.';return}
   }
   if(kind.value==='battery' && balancing.value){
    next.balancingRequirement=profile.balancingRequirement||{value:balancing.value,source:value(source)}
    if(!next.balancingRequirement.source){message.textContent='Enter a source and page for the balancing requirement.';return}
   }
   if(first.value && first.value===second.value){message.textContent='Choose two distinct terminals.';return}
   if(value(role)&&(!first.value||!second.value||!value(roleSource))){
    message.textContent='A supporting role needs both mapped terminals and a documented source.';return
   }
   const mapped=[]
   for(const [requirement,a,b,provenance] of mappings){
    if((a.value||b.value)&&(!a.value||!b.value||a.value===b.value||!value(provenance))){
     message.textContent='A supporting requirement needs two distinct pads and a documented source.';return
    }
    mapped.push({...requirement,requiredPads:a.value?[a.value,b.value]:undefined,padPairSource:value(provenance)})
   }
   if(next.polarized){
    next.polaritySource=profile.polarized?profile.polaritySource||value(source):value(source)
    if(!next.polaritySource){message.textContent='Enter a source for the capacitor polarity.';return}
   }
   for(const [key,input] of Object.entries(ratings)){
    const measured=value(input)
    if(measured===undefined)continue
    const conditionInputs={thermalResistanceCPerW:thermalRatingCondition,transientImpedanceCPerW:transientRatingCondition,
     onResistanceOhms:resistanceRatingCondition,
     soaCurrentMaxA:soaRatingCondition,clearingTimeMaxS:clearingRatingCondition,
     downstreamWithstandTimeS:withstandRatingCondition,powerWatts:resistorRatingCondition,surgeCurrentMaxA:diodeSurgeCondition}
    if(kind.value==='motor-driver')for(const key of ['continuousCurrentMaxA','peakCurrentMaxA','peakDurationMaxS']){
     conditionInputs[key]=driverRatingCondition
    }
    const condition=conditionInputs[key]?value(conditionInputs[key]):undefined
    const previous=profile[key]
    if(kind.value===profile.kind && previous?.value===measured &&
       (!conditionInputs[key]||previous.condition===condition))next[key]=previous
    else if(value(source))next[key]={value:measured,source:value(source),condition}
    else{message.textContent='Enter a source and page for each new or changed documented rating.';return}
   }
   const scenario={reference:value(reference),charging:charging.value==='yes',powerState:powerState.value,pinFunctions,pinFrequencyHz,
    protectionStatus:protectionStatus.value,balancingStatus:balancingStatus.value,switchState:switchState?.value,
    terminalVoltages:Object.create(null)}
   for(const [key,input] of Object.entries(conditions))scenario[key]=value(input)
   if(scenario.cpuClockHz!==undefined&&(!Number.isFinite(scenario.cpuClockHz)||scenario.cpuClockHz<=0)){
    message.textContent='CPU clock must be a positive frequency.';return
   }
   if(shuntRegulating){
    scenario.shuntRegulating=shuntRegulating.value==='yes'
    if(scenario.shuntCathodeCurrentA!==undefined&&scenario.shuntCathodeCurrentA<0){
     message.textContent='Cathode current must be nonnegative.';return
    }
   }
   if(scenario.boardExternalOutputCurrentA!==undefined&&(!Number.isFinite(scenario.boardExternalOutputCurrentA)||scenario.boardExternalOutputCurrentA<0)){
    message.textContent='External output load must be a nonnegative current.';return
   }
   if(Number.isFinite(scenario.boardExternalOutputCurrentA)&&Number.isFinite(scenario.regulatorOutputCurrentA)&&
      scenario.boardExternalOutputCurrentA>scenario.regulatorOutputCurrentA){
    message.textContent='External load cannot exceed the declared total regulator output current.';return
   }
   for(const [pad,input] of voltages){
    const volts=value(input)
    if(volts===undefined)continue
    if(!scenario.reference){message.textContent='Enter a common reference for terminal voltages.';return}
    scenario.terminalVoltages[pad]={volts,reference:scenario.reference}
   }
   for(const [pad,,control] of pinChecks)if(control.value){
    if(!scenario.terminalVoltages[pad]){message.textContent='Enter an operating voltage for each selected logic state.';return}
    scenario.terminalVoltages[pad].logicState=control.value
   }
   remember()
   load.stressRatings=kind.value||Object.keys(next.inputLimits).length||Object.keys(next.pinLimits).length||
    Object.keys(next.pinCapabilities).length?next:undefined
   load.stressOperating=scenario
   load.supportingRole=value(role)?{kind:value(role).toLowerCase(),rating:value(roleValue),
    source:value(roleSource),pins:[first.value,second.value]}:undefined
   if(mapped.length)load.supportingRequirements=mapped
    // Reassess the complete circuit and persist the electrical profile after
    // an inspector submission.  Calling only edit() refreshed the form but
    // left CircuitGuard findings and cmWorkspace stale until the next reload.
    draw();edit()
  }
 }
 kind.onchange=drawForm
 drawForm()
}
function edit(){
 $('pick').replaceChildren(...d.loads.map((l,i)=>new Option(l.name+' #'+(i+1),i)))
 $('pick').selectedIndex=idx
 const l=d.loads[idx]
 const selection=$('studioSelectedCard')
 if(selection){
  selection.hidden=!l
  if(l){
   const physical=Parts.model(l),terminals=physical?.pads?.length||0
   window.CircuitMindComponentPreview?.render(physical)
   window.CircuitMindIdealModelsUI?.refresh(l,physical,idx)
   const passiveNote=$('studioBoardPassiveNote'),passive=window.CircuitMindBoardPassiveLookup?.find(physical)
   passiveNote.hidden=!passive
   passiveNote.replaceChildren()
   if(passive){
    const link=document.createElement('a')
    link.href=passive.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Manufacturer PCB source'
    passiveNote.append('Partial simulation · '+passive.elements.length+' documented passive connections. Active circuitry remains unmodeled. ',link)
   }
   if(selection.querySelector('details').open)selection.dispatchEvent(new Event('pin-agreement-refresh'))
   const pinMapIndex=idx
   $('studioFullPinMap').onclick=()=>window.CircuitMindPinMap?.open(physical,{art:p=>HardwareArt.art(p),locate:pad=>window.CircuitMindLocateTerminal?.(pinMapIndex,pad)})
   $('studioFullPinMap').disabled=!physical?.pads?.length
   $('studioSelectedName').textContent=l.name
   $('studioSelectedPins').textContent=(Parts.isController(l)?'Controller':'Component')+' · '+(terminals?terminals+' physical terminals':'Terminal mapping unavailable')+(physical?.assetStatus==='source-shared-illustration'?' · Shared source drawing — verify physical board and pinout':'')+(physical?.assetStatus==='source-shared-module-artwork'?' · Shared source board artwork — verify revision':'')+(physical?.assetStatus==='source-package-adapter'?' · Shared '+physical.packageArtwork.package+' adapter drawing — verify pinout':'')+(physical?.sourceReview?' · Source mapping requires review: '+physical.sourceReview:'')+(physical?.identityConflict?' · Conflicting source pin counts — verify exact variant':'')+(physical?.profileKind==='module-package'?' · Module footprint — generated view, verify board':physical?.profileKind==='footprint-template'?' · Footprint template — pad numbers only; no device functions':physical?.assetStatus==='illustrated-provisional'?' · Provisional illustration — verify pin locations':!physical?.asset&&physical?.art!=='physical'?' · Illustrated artwork':'')
   if(physical?.geometryStatus==='illustrative-unverified')$('studioSelectedPins').textContent+=' · Illustrative layout — physical pin positions unverified'
   if(physical?.geometryStatus==='manufacturer-illustration')$('studioSelectedPins').textContent+=' · Header positions from manufacturer illustration; PCB geometry unverified'
   let headerLink=$('studioHeaderSource')
   if(!headerLink){
    headerLink=document.createElement('a');headerLink.id='studioHeaderSource'
    $('studioSelectedPins').insertAdjacentElement('afterend',headerLink)
   }
   const header=physical?.headerDocumentation
   headerLink.hidden=!header
   if(header){
    headerLink.href=header.source;headerLink.target='_blank';headerLink.rel='noopener noreferrer'
    headerLink.textContent=header.matched+'/'+header.expected+' header functions match manufacturer guide · '+header.revision+' · positions unverified'
   }
   let artworkLink=$('studioBoardArtworkSource')
   if(!artworkLink){
    artworkLink=document.createElement('a');artworkLink.id='studioBoardArtworkSource'
    $('studioSelectedPins').insertAdjacentElement('afterend',artworkLink)
   }
   artworkLink.hidden=!physical?.artworkSource
   if(physical?.artworkSource){
    artworkLink.href=physical.artworkSource;artworkLink.target='_blank';artworkLink.rel='noopener noreferrer'
    artworkLink.textContent=physical.artworkCredit||'Manufacturer artwork source'
   }
   const busInfo=$('studioInternalBusInfo')
   if(busInfo){
    const evidence=physical?.internalBusEvidence
    busInfo.hidden=!evidence
    busInfo.replaceChildren()
    if(evidence){
     busInfo.append('Source declares '+(physical.internal||[]).length+' internal connection groups. ')
     if(/^https:\/\//i.test(evidence.source||'')){
      const link=document.createElement('a');link.href=evidence.source;link.target='_blank';link.rel='noopener noreferrer'
      link.textContent='View source ↗';busInfo.append(link,' · ')
     }
     busInfo.append('Verify the exact board revision.')
    }
   }
   $('studioPinList').replaceChildren(...(physical?.pads||[]).map(pin=>{
    const item=document.createElement('li')
    item.dataset.pinId=pin.id
    const label=document.createElement('span'),select=document.createElement('button'),locate=document.createElement('button'),componentIndex=idx
    const name=document.createElement('strong'),note=document.createElement('small')
    const formatted=globalThis.CircuitMindPinLabel?.format(pin.label)
    name.textContent=formatted?.text||pin.label||'Name unknown'
    note.textContent='source ID '+pin.id+(pin.label?.includes('~{')?' · active low (source '+pin.label+')':'')+' · '+(pin.headerDocumentation?.status==='function-matched'?'Function matches manufacturer guide':pin.headerDocumentation?.status==='conflict'?'Conflicting header function':pin.electricalType||'electrical role unverified')+(pin.headerDocumentation?.note?' · '+pin.headerDocumentation.note:'')+(pin.positionEvidence?' · '+(pin.positionEvidence.status==='board-position-matched'?'Position matches manufacturer PCB':'Net matches PCB; position unverified')+' · '+pin.positionEvidence.boardPad:' · manufacturer position unverified')+(pin.positionEvidence?.seriesPath?' · via '+pin.positionEvidence.seriesPath.element+' to '+pin.positionEvidence.seriesPath.toNet:'')
    if(pin.illustrationPosition?.status==='source-image-center-matched')note.textContent=note.textContent.replace('manufacturer position unverified','center matches manufacturer illustration; PCB position unverified')
    const packagePinout=l.electricalEvidence?.packagePinout,documentedFunction=l.electricalEvidence?.fields?.pinFunctions?.value?.[pin.id]
    if(packagePinout?.scope==='manufacturer-package-pinout'&&typeof documentedFunction==='string')
     note.textContent='source ID '+pin.id+' · '+documentedFunction+' · manufacturer pinout matched; land pattern unverified'
    label.append(name,note)
    select.type='button';select.textContent='Wire from pin'
    select.disabled=Boolean(pin.locked)
    if(pin.locked){select.title='Reserved or unavailable terminal';note.textContent+=' · reserved / unavailable'}
    select.onclick=()=>window.CircuitMindSelectTerminal?.(componentIndex,pin.id)
    locate.type='button';locate.textContent='Locate'
    locate.setAttribute('aria-label','Locate '+(pin.label||'unknown pin')+', source ID '+pin.id)
    locate.onclick=()=>window.CircuitMindLocateTerminal?.(componentIndex,pin.id)
    for(const event of ['pointerenter','focusin'])item.addEventListener(event,()=>window.CircuitMindSpotlightTerminal?.(componentIndex,pin.id))
    for(const event of ['pointerleave','focusout'])item.addEventListener(event,()=>window.CircuitMindSpotlightTerminal?.(componentIndex,null))
    item.append(label,locate,select)
    return item
   }))
   $('studioSelectedRemove').textContent=Parts.isController(l)?'Delete controller':'Delete component'
   $('studioSelectedRemove').disabled=Boolean(l.locked)
  }
 }
 const main=document.querySelector('main')
 if(main&&l)main.dataset.inspector='open'
 const evidencePanel=$('studioSelectedEvidence'),evidenceBody=$('studioSelectedEvidenceBody')
 if(evidencePanel&&evidenceBody){
  const evidence=l?.electricalEvidence
  evidencePanel.hidden=!evidence
  evidenceBody.replaceChildren()
  if(evidence){
     const status=document.createElement('p')
     status.textContent=evidence.status==='verified'?'Fully reviewed manufacturer evidence':'Source-backed · Partial evidence · Check the exact hardware revision.'
     evidenceBody.append(status)
     const identity=document.createElement('p')
     identity.textContent='Exact variant: '+String(evidence.variant||l.variant||l.name||'Unknown')+' · Revision: '+String(evidence.verification?.revision||evidence.revision||evidence.documentRevision||'Unknown / not stated in source')
     evidenceBody.append(identity)
     const checked=document.createElement('p')
     checked.textContent='Checked fields: '+(Object.keys(evidence.fields||{}).length?Object.keys(evidence.fields).join(', '):'None')
     evidenceBody.append(checked)
     if(evidence.verification?.reviewed&&evidence.verification.scope==='manufacturer-device-profile'){
      const review=document.createElement('details'),title=document.createElement('summary'),list=document.createElement('ul')
      title.textContent='Manufacturer profile review · '+evidence.verification.revision
      review.append(title,list)
      for(const [key,check] of Object.entries(evidence.verification.checks||{})){
       const item=document.createElement('li')
       item.textContent=key.replace(/([a-z])([A-Z])/g,'$1 $2')+' · '+check.section+' · '+check.detail
       if(/^https:\/\//i.test(check.source||'')){
        const link=document.createElement('a');link.href=check.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent=' Source ↗';item.append(link)
       }
       list.append(item)
      }
      const scope=document.createElement('p');scope.textContent='This review covers the documented device and generated package projection. Verify the actual circuit, assembly and cooling separately.'
      if(evidence.verification.leadOverlap){
       const overlap=evidence.verification.leadOverlap,note=document.createElement('p')
       note.textContent='Centered lead overlap · '+overlap.minimumAcrossMm+' mm across, '+overlap.minimumAlongMm+' mm along. Land pattern and assembly tolerances require separate review.'
       if(/^https:\/\/www\.(ti|onsemi)\.com\//i.test(overlap.source||'')){
        const link=document.createElement('a');link.href=overlap.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent=' Package drawing ↗';note.append(link)
       }
       review.append(note)
      }
      review.append(scope);evidenceBody.append(review)
     }

   const fieldLinks=[]
     const fieldLabel=key=>{
      const words=String(key).replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(' ')
      const acronyms={adc:'ADC',io:'I/O',i2c:'I²C',spi:'SPI',gpio:'GPIO',gpios:'GPIOs',pwm:'PWM'}
      return words.map((word,i)=>acronyms[word.toLowerCase()]||(i===0?word[0].toUpperCase()+word.slice(1):word.toLowerCase())).join(' ')
     }
   for(const [key,field] of Object.entries(evidence.fields||{})){
    if(key==='pinFunctions')continue
    if(field.value&&typeof field.value==='object'&&!Array.isArray(field.value)){
     const details=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ul')
     const entries=Object.entries(field.value)
     summary.textContent=fieldLabel(key)+' · '+entries.length+' entries';details.append(summary,list)
     for(const [name,value] of entries){
      const item=document.createElement('li')
      item.textContent=name+' · '+(key==='controllerGpios'&&Number.isInteger(value)?'GPIO'+value:
       typeof value==='object'?JSON.stringify(value):String(value??'Unknown'))
      list.append(item)
     }
     evidenceBody.append(details)
    }else{
     const row=document.createElement('p')
     row.textContent=fieldLabel(key)+': '+(Array.isArray(field.value)?field.value.map(v=>typeof v==='object'?JSON.stringify(v):String(v)).join(', '):String(field.value??'Unknown'))
     evidenceBody.append(row)
    }
      if(field.ratingType){const rating=document.createElement('small');rating.textContent=fieldLabel(field.ratingType.replaceAll('-',' '));evidenceBody.append(rating)}
    if(field.condition){const condition=document.createElement('small');condition.textContent=field.condition;evidenceBody.append(condition)}
    if(/^https:\/\//i.test(field.source||'')&&field.source!==evidence.source){
     const link=document.createElement('a');link.href=field.source;link.target='_blank';link.rel='noopener noreferrer'
       link.textContent=fieldLabel(key)+' source ↗';fieldLinks.push(link)
    }
   }
   for(const condition of evidence.conditions||[]){const row=document.createElement('p');row.textContent=condition;evidenceBody.append(row)}
     if(evidence.unknownFields?.length){
      const unknown=document.createElement('p')
      unknown.textContent='Still unverified: '+evidence.unknownFields.join(', ')
      evidenceBody.append(unknown)
     }
     if(evidence.conflicts?.length){
      const conflict=document.createElement('p')
      conflict.textContent='Conflicting evidence requires review: '+evidence.conflicts.map(String).join(', ')
      evidenceBody.append(conflict)
     }
   if(/^https:\/\//i.test(evidence.source||'')){
    const link=document.createElement('a');link.href=evidence.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Manufacturer guide ↗';evidenceBody.append(link)
   }
   evidenceBody.append(...fieldLinks)
  }
 }
 renderStressInspector(l)
 if(typeof window.setElectricalInspectorLoad==='function')window.setElectricalInspectorLoad(l);else window.__circuitmindPendingLoad=l
 $('fields').replaceChildren();$('rail').replaceChildren()
 $('source').replaceChildren()
 if(!l){
 $('source').textContent='Empty circuit · Use Components or Circuit Architect to add your first part.'
 }else if(l.signals){
 for(const signal of l.signals)field('fields',signal,'pin',signal.name+' GPIO')
 if(Array.isArray(l.evidence?.rows)){
  const evidence=document.createElement('button')
  evidence.textContent='Review source · '+l.evidence.rows.length+' lines'
  evidence.onclick=()=>showEvidence(l.evidence)
  $('source').append(evidence)
 }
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
function removeSelectedComponents(){
 const selection=window.CircuitMindCanvasSelection
 const requested=selection&&selection.size?[...selection]:[idx]
 const targets=[...new Set(requested)].filter(i=>Number.isInteger(i)&&i>=0&&i<d.loads.length)
 if(!targets.length)return
 const locked=targets.filter(i=>d.loads[i]?.locked)
 if(locked.length){$('hint').textContent='Unlock the selected component'+(locked.length===1?'':'s')+' before deleting.';return}
 const before=snapshot()
 targets.sort((a,b)=>b-a).forEach(i=>Parts.detach(d,i,true))
 Parts.syncControllerMetadata?.(d)
 if(selection)selection.clear()
 idx=Math.min(idx,d.loads.length-1)
 if(idx<0)idx=0
 remember(before);edit();window.CircuitMindWarningUI?.evaluate('removal')
 $('hint').textContent=targets.length+' component'+(targets.length===1?'':'s')+' deleted.'
}
window.CircuitMindStudioRemoveSelected=removeSelectedComponents
// Explicit approval boundary for physical corrections. Callers must provide a
// conditional plan with documented source/target/ground terminals.
window.approveVoltageDividerCorrection=plan=>{
 if(!plan||plan.approved!==true)return {status:'approval-required'}
 const previous=snapshot()
 let result
 try {
  result=window.CircuitMindCorrections.applyCorrection(d,plan,Parts)
 } catch(error) {
  $('correctionValues').textContent=error.message
  return {status:'rejected'}
 }
 remember(previous)
 idx=result.inserted[0]
 edit()
 fit()
 return {status:'applied',result}
}
function appendFindingEvidence(container,record,loads,locate){
 const metadata=document.createElement('div');metadata.className='finding-evidence'
 const row=(label,value)=>{
  if(value==null||value==='')return
  const line=document.createElement('div'),title=document.createElement('span')
  title.className='finding-evidence-label';title.textContent=label;line.append(title,' ',value);metadata.append(line)
 }
 const sourceLink=(url,label)=>{
  if(typeof url!=='string'||!/^https:\/\//i.test(url))return null
  const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label;return link
 }
 row('Rule',record.rule||record.kind||'CircuitGuard')
 row('Evidence',record.classification||record.verification||'deterministic')
 const source=sourceLink(record.source,'Manufacturer or specification source ↗')
 if(source)metadata.append(source)
 const describe=(component,pin)=>{
  const match=String(component||'').match(/^instance:(\d+)$/),load=match?loads[Number(match[1])]:null
  const pad=load?.definition?.pads?.find(p=>p.id===pin)
  const repeated=pad&&load.definition.pads.filter(p=>p.label===pad.label).length>1
  return [load?.name||component,pad?.label?(pad.label+(repeated?' ('+pad.id+')':'')):pin].filter(Boolean).join(' · ')
 }
 row('Affected',Array.isArray(record.affected)?record.affected.map(c=>describe(c)).join(', '):null)
 row('Terminals',Array.isArray(record.terminals)?record.terminals.map(t=>describe(t.component||t.id,t.pin||t.pad)).filter(Boolean).join(', '):null)
 row('Consequence',record.consequence);row('Recommended solution',record.recommendation||record.correction)
 if(record.calculation&&typeof record.calculation==='object'){
  const calculation=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('dl')
  calculation.className='finding-calculation';summary.textContent='Calculation details';calculation.append(summary,list)
  const label=key=>String(key).replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())
  const format=value=>typeof value==='number'?new Intl.NumberFormat(undefined,{maximumSignificantDigits:6}).format(value):
   typeof value==='object'?JSON.stringify(value):String(value)
  for(const [key,value] of Object.entries(record.calculation)){
   if(value==null)continue
   const term=document.createElement('dt'),description=document.createElement('dd');term.textContent=label(key)
   if(key==='sources'&&Array.isArray(value)){
    value.forEach((url,i)=>{const link=sourceLink(url,'Source '+(i+1)+' ↗');if(link)description.append(link,' ')})
   }else description.textContent=format(value)
   list.append(term,description)
  }
  metadata.append(calculation)
 }
 container.append(metadata)
 if(record.terminals?.length||record.affected?.length){
  const button=document.createElement('button');button.type='button';button.className='finding-locate';button.textContent='Locate on canvas';button.onclick=()=>locate(record);container.append(button)
 }
}
function draw(){
 $('apply').hidden=true;$('proposal').textContent='';version++;dashboard();$('reply').textContent=''
 project.circuits[project.current]=d
 if($('ideComponentCount'))$('ideComponentCount').textContent=String(d.loads.length)
 if($('ideConnectionCount'))$('ideConnectionCount').textContent=String(typeof Parts!=='undefined'?Parts.edges(d).length:(d.wires||[]).length)
 refreshWorkspace()
 try{persistWorkspace('edit');$('status').textContent='● Saved locally'}catch(error){$('status').textContent=error.message==='Local storage unavailable'?'Session only':error.message}
 const {issues:baseIssues,total,checks,safety,supporting:dependencyFindings}=currentAudit()
 const issues=[...baseIssues]
 const findingRecords=[...(safety?.findings||[]),...dependencyFindings]
 for(const finding of dependencyFindings)issues.push([finding.severity||'Review',(finding.component||'Component')+': '+finding.reason+' Add or verify '+finding.kind+'.',finding])
 $('reviewNote').textContent=''
 $('checks').replaceChildren()
 for(const check of checks)reviewLine('checks',check.item+' · '+check.status,check.detail)
 const critical=issues.filter(([k])=>k==='Critical').length
 const open=issues.filter(([k])=>['Unknown','Unverified','Review'].includes(k)).length
 $('checkStatus').textContent='Critical '+critical+' · Missing evidence '+open+' · Other '+(issues.length-critical-open)
 $('checkStatus').title='Missing evidence means the selected variants or operating conditions are not fully documented; it is separate from verified unsafe circuit findings.'
 $('num').textContent=issues.length+' findings'
 if($('coverageStats'))$('coverageStats').textContent='Components analyzed: '+d.loads.length+' · Requirements evaluated: '+(checks.length+dependencyFindings.length)+' · Power transitions: '+(safety?.powerTree?.coverage?.transitions||0)+' · Source-backed profiles: '+Object.keys(window.CircuitMindElectricalProfiles||{}).length+' · Unknowns remain unresolved.'
 if($('missingBom')&&typeof engineeringBom==='function'){$('missingBom').replaceChildren();for(const item of engineeringBom([...dependencyFindings.filter(f=>f.missing!==false),...safetyBomRequirements(safety?.findings)])){const line=document.createElement('p');line.textContent=item.quantity+'× '+item.kind+' · '+item.severity+' · '+item.reasons.join('; ');$('missingBom').append(line)}if(!$('missingBom').children.length)$('missingBom').textContent='No additional BOM items identified by the current evidence.'}
 $('findings').replaceChildren()
 const locateFinding=finding=>{const terminal=finding?.terminals?.[0];const match=String(terminal?.component||'').match(/instance:(\d+)/);if(match){idx=Number(match[1]);edit()}if(terminal?.pin){const node=$('map')?.querySelector('[data-node="'+(match?Number(match[1]):0)+'"][data-pad="'+terminal.pin+'"]');node?.focus();node?.scrollIntoView?.({block:'center',inline:'center'})}else $('map')?.scrollIntoView({block:'center'})}
 const seenIssues=new Set(), evidenceGroups=new Map()
 for(const [type,msg,entry] of issues){const el=document.createElement('div'),p=document.createElement('p');const record=entry||findingRecords.find(f=>f.severity===type&&((f.message||'').includes(msg.split(': ').pop())||String(f.reason||'').includes(msg.split(': ').pop())));const key=JSON.stringify([type,msg,record]);if((type==='Unknown'||type==='Unverified')&&seenIssues.has(key))continue;seenIssues.add(key)
  el.className='issue '+type;const badge=document.createElement('strong');badge.textContent=type;el.append(badge);p.textContent=msg;el.append(p);if(record)appendFindingEvidence(el,record,d.loads,locateFinding)
  if(type==='Unknown'||type==='Unverified'){
   const category=(record?.classification||record?.verification||record?.kind||'Component specifications')+' · '+(record?.rule||record?.kind||'Specifications')
   if(!evidenceGroups.has(category))evidenceGroups.set(category,[])
   evidenceGroups.get(category).push(el)
  }else $('findings').append(el)
 }
 if(evidenceGroups.size){
  const group=document.createElement('details'),heading=document.createElement('summary');heading.textContent='Missing evidence · '+[...evidenceGroups.values()].reduce((n,rows)=>n+rows.length,0)+' findings';group.append(heading)
  for(const [rule,rows] of evidenceGroups){const section=document.createElement('details'),title=document.createElement('summary');title.textContent=rule+' ('+rows.length+')';section.append(title,...rows);group.append(section)}
  $('findings').append(group)
 }
 if(!issues.length)$('findings').textContent='No conflicts found in modeled signals.'
 $('power').textContent=(Number.isFinite(total)?+total.toFixed(3):'?')+' mA listed / '+(Number.isFinite(d.budget)?d.budget:'?')+' mA available'
 $('gauge').value=d.budget>0&&Number.isFinite(total)?Math.min(total/d.budget,1):0
 renderCanvas()
 evaluateWarnings('final-review')
 window.dispatchEvent(new Event('circuitmind:project-changed'))
}
$('pick').onchange=e=>{idx=e.target.selectedIndex;edit()}
$('add').onclick=()=>{go('Studio');$('library').open=true;$('filter').focus()}
$('remove').onclick=removeSelectedComponents

function setupDocumentationExports(){
 const dialog=$('documentationDialog'),button=$('documentationBtn'),preview=$('documentationPreview');
 if(!dialog||!button||!preview||!window.CircuitMindDocumentation)return;
 const make=()=>window.CircuitMindDocumentation.build(project,{simulation:simulationSession?.getState?.().result?{status:'Simulation result included in the active session.'}:undefined});
 const render=()=>{const doc=make();preview.textContent=JSON.stringify({overview:doc.overview,risks:doc.risks,inventory:doc.inventory.slice(0,8)},null,2)};
 button.onclick=()=>{render();dialog.showModal()};
 const save=(name,data,type)=>{const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
 document.querySelectorAll('[data-export]').forEach(control=>control.onclick=()=>{const doc=make(),kind=control.dataset.export;if(kind==='report')return save('circuitmind-engineering-report.pdf',window.CircuitMindDocumentation.pdf(doc),'application/pdf');if(kind==='bom')return save('circuitmind-bom.csv',window.CircuitMindDocumentation.bomCsv(doc),'text/csv');if(kind==='wiring')return save('circuitmind-wiring.csv',window.CircuitMindDocumentation.wiringCsv(doc),'text/csv');if(kind==='svg')return save('circuitmind-diagram.svg',window.CircuitMindDocumentation.svg(doc),'image/svg+xml');save('circuitmind-project-portable.json',JSON.stringify({schemaVersion:1,project,documentation:doc},null,2),'application/json')});
}
window.addEventListener('load',()=>setTimeout(setupDocumentationExports,50))

$('exportBtn').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(reportFor(project),null,2)],{type:'application/json'}))
 a.download='circuitmind-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function exportPortableProject(value=project){
 const payload={schemaVersion:1,project:structuredClone(value)}
 const data=JSON.stringify(payload,null,2);if(data.length>maxWorkspaceBytes)throw Error('Project exceeds the 5 MB export safety limit.')
 const safe=String(value.name||'circuitmind-project').replace(/[^a-z0-9_-]+/gi,'-').replace(/^-+|-+$/g,'')||'circuitmind-project'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=safe+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function duplicateActiveProject(){
 if(!ensureWorkspaceSaved('duplicate'))return
 const copy=structuredClone(project);copy.name=uniqueProjectName(project.name+' copy');copy.current=Math.min(project.current,copy.circuits.length-1);workspace.projects.push(copy);workspace.active=workspace.projects.length-1;project=copy;commitView();$('status').textContent='● Duplicated as '+copy.name
 ensureWorkspaceSaved('duplicate')
}
function populateRecovery(){
 const pick=$('snapshotPick'),snapshots=readSnapshots();if(!pick)return snapshots
 pick.replaceChildren(...snapshots.map((item,i)=>new Option(new Date(item.at).toLocaleString()+' · '+item.reason,i)))
 $('restoreSnapshot').disabled=!snapshots.length
 $('recoveryStatus').textContent=snapshots.length?snapshots.length+' local snapshot'+(snapshots.length===1?'':'s')+' available.':'No local snapshots are available yet.'
 return snapshots
}
$('duplicateProject')?.addEventListener('click',duplicateActiveProject)
$('exportBtn').onclick=()=>{try{exportPortableProject()}catch(error){$('status').textContent=error.message}}
$('importProject')?.addEventListener('click',()=>$('projectFile')?.click())
$('projectFile')?.addEventListener('change',async event=>{
 const file=event.target.files?.[0];event.target.value='';if(!file)return
 try{
  if(file.size>maxWorkspaceBytes)throw Error('Choose a project JSON smaller than 5 MB.')
  const text=await file.text();if(text.length>maxWorkspaceBytes)throw Error('Project JSON exceeds the 5 MB safety limit.')
  const incoming=JSON.parse(text);window.CircuitMindStudio.importProject(incoming);$('status').textContent='● Imported '+project.name+' as an independent copy'
 }catch(error){$('status').textContent='Import rejected: '+(error.message||'invalid project file')}
})
$('recoverProject')?.addEventListener('click',()=>{populateRecovery();$('recoveryDialog')?.showModal()})
$('cancelRecovery')?.addEventListener('click',()=>$('recoveryDialog')?.close())
$('recoveryForm')?.addEventListener('submit',event=>{
 event.preventDefault();try{const snapshots=readSnapshots(),item=snapshots[Number($('snapshotPick').value)];if(!item)throw Error('Choose a saved snapshot.');const restored=decodeWorkspace(item.data);if(!isValidWorkspace(restored))throw Error('Snapshot failed workspace validation.');const source=restored.projects[restored.active];window.CircuitMindStudio.importProject(source);$('recoveryDialog').close();$('status').textContent='● Restored snapshot as '+project.name}catch(error){$('recoveryStatus').textContent='Recovery rejected: '+error.message}
})
function localAiOrigin(){
 let candidate='http://localhost:11434'
 try{candidate=window.localStorage?.cmOllamaEndpoint||candidate}catch{}
 try{
  const url=new URL(candidate)
  if(!['http:','https:'].includes(url.protocol)||!['localhost','127.0.0.1','[::1]','::1'].includes(url.hostname))throw Error()
  return url.origin
 }catch{return 'http://localhost:11434'}
}
async function local(path,body){
 const res=await fetch(localAiOrigin()+'/api/'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)})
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

const icons={Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',Studio:'M5 5h14v14H5z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3M9 9h6v6H9z',Power:'M14 2L4 14h7l-1 8 10-12h-7z',Tutor:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z',Issues:'M12 3L2 21h20z M12 9v5m0 2v1',Pins:'M3 6h18M3 12h18M3 18h18M7 3v6m9 0v6m-7 0v6',Learn:'M4 5h16v14H4z M8 3v4m8-4v4m-8 7h8m-8 3h5',Architect:'M4 4h6v6H4z M14 14h6v6h-6z M10 7h4v10h-4z',Build:'M3 7h18v13H3z M7 7V4h10v3',Simulate:'M4 4h16v16H4z M7 15l3-4 2 2 4-6',Code:'M8 6L3 12l5 6m8-12 5 6-5 6m-3-16-4 20',Review:'M5 4h14v16H5z M8 8h8m-8 4h8m-8 4h5'}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
icons.Academy='M4 5h7v15H4z M13 5h7v15h-7z M8 9h1m8 0h1M8 13h1m8 0h1'
icons.Firmware='M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21'
icons.Prebuilt='M3 5h18v14H3z M7 9v6H7z M15 9h3m-3 4h3'
const workspaceRoutes={Learn:'Overview',Architect:'Studio',Build:'Power',Simulate:'Studio',Code:'Firmware',Review:'Overview',Academy:'Academy',Prebuilt:'Prebuilt'}
const pages=Object.keys(workspaceRoutes)
const legacyRoutes={Overview:'Learn',Studio:'Architect',Firmware:'Code',Power:'Build',Tutor:'Learn',
 dashboard:'Learn',home:'Learn',main:'Learn',academy:'Academy','pre-built-studio':'Prebuilt','prebuilt-studio':'Prebuilt',circuit:'Architect','circuit-studio':'Architect',
 electrical:'Review',simulator:'Simulate','firmware-studio':'Code'}
const routeKey=value=>{
 const raw=decodeURIComponent(String(value||'')).trim().replace(/^#+/,'').replace(/^\/+|\/+$/g,'').split(/[?#]/)[0]
 const match=pages.find(page=>page.toLowerCase()===raw.toLowerCase())
 if(match)return match
 const old=Object.keys(legacyRoutes).find(key=>key.toLowerCase()===raw.toLowerCase())
 return old?legacyRoutes[old]:'Learn'
}
const navLabels={Learn:'Home',Architect:'Circuit Studio',Build:'Build Planner',Simulate:'Simulation Lab',Code:'Firmware Studio',Review:'Engineering Review',Academy:'Academy',Prebuilt:'Pre-built Studio'}
$('nav').innerHTML='<strong aria-label="CircuitMind AI">⌘</strong>'+pages.map(k=>'<button aria-label="'+k+'" data-go="'+k+'" title="'+navLabels[k]+'">'+icon(k)+'<span>'+navLabels[k]+'</span></button>').join('')
function go(k){
 if($('projectMenu'))$('projectMenu').open=false
 if(document.querySelector('.canvas-more'))document.querySelector('.canvas-more').open=false
 k=routeKey(k)
 const route=workspaceRoutes[k]
 if(k==='Prebuilt')window.CircuitMindPrebuiltUI?.show()
 for(const page of ['Overview','Studio','Firmware','Power','Tutor','Academy','Prebuilt'])$(page).hidden=page!==route
 for(const btn of $('nav').querySelectorAll('button'))btn.classList.toggle('active',btn.dataset.go===k)
 const labels={Learn:'Home',Architect:'Architect · Circuit Studio',Build:'Build · Circuit construction',Simulate:'Simulate · Numerical instruments',Code:'Code · Firmware Studio',Review:'Review · Engineering checks',Academy:'Academy · Guided learning',Prebuilt:'Pre-built Studio'}
 $('title').textContent=labels[k]
 $('workspaceHint').textContent={Learn:'Current project and workspace shortcuts.',Architect:'Choose physical variants and build topology on the shared canvas.',Build:'Construct the circuit on the shared canvas; power analysis stays in the inspector.',Simulate:'Start the numerical engine and connect virtual instruments to nodes or branches.',Code:'Generate, review and export firmware from the current topology.',Review:'Inspect deterministic findings, evidence and unresolved requirements.',Academy:'Practice engineering on the shared project.'}[k]
 if($('workspaceMode'))$('workspaceMode').textContent=labels[k]
 if($('workspaceModeHint'))$('workspaceModeHint').textContent=$('workspaceHint').textContent
 const headerTitle=document.querySelector('main>header>strong')
 if(headerTitle)headerTitle.textContent=({Learn:'Home',Architect:'Circuit Studio',Build:'Build Planner',Simulate:'Simulation Lab',Code:'Firmware Studio',Review:'Engineering Review',Academy:'Academy',Prebuilt:'Pre-built Studio'})[k]||k
 if($('ideComponentCount'))$('ideComponentCount').textContent=d.loads.length
 if($('ideConnectionCount'))$('ideConnectionCount').textContent=String(typeof Parts!=='undefined'?Parts.edges(d).length:(d.wires||[]).length)
 if($('ideStatus'))$('ideStatus').textContent='Ready · '+k
 const frame=$('ideFrame')
 if(frame)frame.dataset.library=k==='Architect'?'open':'closed'
 const main=document.querySelector('main')
 if(main)main.dataset.route=k
 if(main)main.dataset.nav=['Learn','Review','Prebuilt'].includes(k)?'expanded':'collapsed'
 if(k!=='Simulate')$('instrumentDrawer').hidden=true
 const findingsPanel=$('findings')?.closest('aside')
 if(findingsPanel){
  const inReview=k==='Review'
  $('reviewFindings').hidden=!inReview
  if(inReview)$('reviewFindings').insertBefore(findingsPanel,$('reviewExtras'))
  else if(findingsPanel.parentElement!==$('inspectorRail')){
   const inspector=$('inspectorRail'),sheet=$('sheets')
   if(sheet?.parentElement===inspector)inspector.insertBefore(findingsPanel,sheet)
   else inspector.append(findingsPanel)
  }
  if(inReview)$('Overview').hidden=true
 }
 for(const id of ['scanProject','system','sheets','mentorDock']){
  const node=$(id)
  if(!node)continue
  if(k==='Review')id==='scanProject'?$('reviewFindings').insertBefore(node,$('reviewExtras')):$('reviewExtras').append(node)
  else if(node.parentElement===$('reviewExtras')||node.parentElement===$('reviewFindings')){
   if(id==='mentorDock')$('inspectorRail').prepend(node)
   else $('inspectorRail').append(node)
  }
 }
 if(main)main.dataset.inspector=['Review','Build'].includes(k)||(!['Learn','Academy','Prebuilt'].includes(k)&&Boolean(d.loads?.[idx]))?'open':'collapsed'
 if($('architect'))$('architect').hidden=k!=='Build'
 if($('architecturePanel')){$('architecturePanel').hidden=k!=='Build';if(k!=='Build')$('architecturePanel').open=false}
 if($('system'))$('system').hidden=!['Build','Review'].includes(k)
 if($('library'))$('library').hidden=['Code','Review'].includes(k)
 if($('library'))$('library').open=k==='Architect'
 if(k==='Architect'&&typeof library==='function')library()
 if(k==='Firmware'||k==='Code'){openEditor();$('title').textContent='Code · Firmware Studio'}
 if(k==='Simulate'){$('simulationPanel')?.setAttribute('open','');$('instrumentDrawer')?.__restoreInstrument?.()}
 if(k==='Review')$('reviewIntro').querySelector('h1')?.setAttribute('tabindex','-1')
 if(k==='Review')setTimeout(renderReviewHero,0)
 if(k==='Academy')setTimeout(renderAcademy,0)
 if(k==='Learn')requestAnimationFrame(renderHomePreview)
 document.title='CircuitMind AI · '+k
 window.scrollTo(0,0)
 if(location.hash.toLowerCase()!=='#'+k.toLowerCase())history.replaceState(null,'','#'+k.toLowerCase())
}
window.addEventListener('hashchange',()=>go(location.hash))
function clonePhysicalCircuit(host){
 const source=$('map')?.querySelector('svg'),partCount=$('map')?.querySelectorAll('[data-part]')?.length||0
 if(!host||!source||partCount===0){host?.replaceChildren();return 0}
 const copy=source.cloneNode(true)
 // The miniature is read-only. Canvas hit areas depend on #map styles
 // and would otherwise render as large black circles outside the editor.
 copy.querySelectorAll('.contact-hit,.wire-hit,.terminal-label,.terminal-leader,.wire-preview,.wire-crosshair,.selection-box').forEach(node=>node.remove())
 copy.removeAttribute('id')
 copy.setAttribute('aria-hidden','true')
 copy.style.pointerEvents='none'
 copy.style.width='100%'
 copy.style.height='100%'
 copy.style.display='block'
 host.replaceChildren(copy)
 return partCount
}
function renderHomePreview(){
 const host=$('homePreview')
 if(!host)return
 if(!clonePhysicalCircuit(host)){
  const placeholder=document.createElement('span')
  placeholder.className='home-preview-empty'
  placeholder.textContent='Your circuit will appear here'
  host.append(placeholder)
 }
}
function renderReviewHero(){
 const hero=$('reviewHero'),graphic=$('reviewCircuitGraphic')
 if(!hero||!graphic)return
 hero.hidden=clonePhysicalCircuit(graphic)===0
 if(hero.hidden)return
 const findingCount=parseInt($('num')?.textContent||'',10)
 const introTitle=$('reviewIntro')?.querySelector('h1')
 if(introTitle)introTitle.textContent=Number.isFinite(findingCount)&&findingCount>0?(findingCount===1?'One connection to check':findingCount+' connections to check'):'Review your circuit'
 $('reviewHeroTitle').textContent=Number.isFinite(findingCount)&&findingCount>0?(findingCount===1?'One finding to review':findingCount+' findings to review'):'Inspect the physical circuit'
 $('reviewHeroDescription').textContent=Number.isFinite(findingCount)&&findingCount>0?'CircuitGuard found items that need inspection. Select a finding below to see its evidence and recommended action.':'Review the actual placed components and documented terminals before connecting hardware.'
}
function renderAcademy(){const academy=window.CircuitMindAcademy,pick=$('lessonPick');if(!academy||!pick)return;if(!pick.options.length)pick.replaceChildren(...academy.lessons.map(l=>new Option(l.title,l.id)));const lesson=academy.lessons.find(l=>l.id===pick.value)||academy.lessons[0];pick.value=lesson.id;$('lessonBody').innerHTML='<small>'+escapeStudioHtml(lesson.domain)+' · Requirements</small><p>'+lesson.requirements.map(escapeStudioHtml).join(' · ')+'</p>';$('lessonHint').onclick=()=>{$('lessonFeedback').textContent='Hint: '+lesson.hints[Math.min(lesson.hints.length-1,Number($('lessonFeedback').dataset.hint||0))];$('lessonFeedback').dataset.hint=String(Number($('lessonFeedback').dataset.hint||0)+1)};$('lessonEvaluate').onclick=()=>{let audit={};try{audit=currentAudit()}catch(error){audit={issues:[['Unknown','CircuitGuard audit unavailable: '+error.message]]}}let mentor=null;try{mentor=window.CircuitMindMentor?.buildMentorResponse?.({prompt:'Engineering Academy '+lesson.title,circuit:d,registry:window.CircuitMindPhysicalLibrary,audit})||null}catch{}let advisor=null;try{const factory=window.CircuitMindHardwareAdvisor?.createHardwareAdvisor;if(typeof factory==='function'){const instance=factory({inspectElectricalSafety:window.inspectElectricalSafety,analyzePowerTree:window.analyzePowerTree,resolveDependencies:window.resolveDependencies,registry:window.CircuitMindPhysicalLibrary,profiles:window.CircuitMindElectricalProfiles});advisor=instance?.analyze?.({circuit:d,profiles:window.CircuitMindElectricalProfiles})||null}}catch{}const result=academy.evaluate(lesson.id,d,{audit,mentor,advisor});$('lessonFeedback').textContent=result.message};pick.onchange=()=>{delete $('lessonFeedback').dataset.hint;renderAcademy()}}
document.addEventListener('click',e=>{const target=e.target.closest('[data-go]');if(target)go(target.dataset.go)})
const fmt=n=>Number.isFinite(n)?String(+n.toFixed(2)):'?'
function rows(){
 $('list').replaceChildren();$('breakdown').replaceChildren()
 d.loads.forEach((l,i)=>{
 const pin=l.signals?l.signals.map(s=>s.name+' GPIO '+fmt(s.pin)).join(' / '):l.bus?'SDA '+fmt(l.pin)+' / SCL '+fmt(l.clock):'GPIO '+fmt(l.pin)
 const line=l.signals?l.name:l.name+' · '+fmt(l.count)+' × '+fmt(l.ma)+' mA'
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
 if(!window.CircuitMindRuntime?.canUseServer?.()){$('result').textContent='Open CircuitMind through its web server to use the cloud tutor.';return}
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
$('detach').onclick=()=>{const load=d.loads[idx];if(!load)return;remember();if(load.signals)load.signals.forEach(s=>s.pin=NaN);else load.pin=NaN;if(load.bus)load.clock=NaN;edit()}
document.addEventListener('keydown',e=>{
 if(!['Delete','Backspace'].includes(e.key)||$('Studio')?.hidden)return
 if(e.target?.matches?.('input,textarea,select,[contenteditable="true"]'))return
 e.preventDefault();removeSelectedComponents()
})
document.addEventListener('keydown',e=>{
 if($('Studio').hidden||e.target.matches('input,select')||!(e.ctrlKey||e.metaKey))return
 const key=e.key.toLowerCase()
 if(['z','y'].includes(key)){e.preventDefault();$(key==='y'||e.shiftKey?'redo':'undo').click()}
})
const catalog=['Sonar echo','PIR sensor','Push button','Limit switch','Hall sensor','IR receiver','Light sensor','Tilt switch','Encoder A','Reed switch','Pulse sensor','Touch sensor','LED chain','Servo signal','Buzzer input','Relay input','PWM dimmer','Status LED',...Object.keys(profiles)]
const map=$('map')
const view={x:0,y:0,w:760,h:430}
const studioClamp=(v,a,b)=>Math.max(a,Math.min(b,v))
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
 const physical=window.CircuitMindPhysicalLibrary
 if(!physical&&typeof window.loadCircuitMindScript==='function'){
  if($('partNote'))$('partNote').textContent='Loading the physical component registry…'
  const load=window.loadCircuitMindCatalog||(()=>window.loadCircuitMindScript('catalog.js'))
  load().then(()=>{if($('library').open)library()}).catch(()=>{if($('partNote'))$('partNote').textContent='Physical registry unavailable. Reopen the library to retry.'})
  return
 }
 if(physical){
  const counts=physical.stats||{}
  if($('size'))$('size').textContent=(counts.searchIndexedDefinitions||0)+' components · '+(counts.footprintTemplateDefinitions||0)+' footprint templates'
  const query=$('filter').value||'', source=$('vendor').value==='built'?'':$('vendor').value
  const includeTemplates=Boolean($('includeFootprintTemplates')?.checked)
  const modulesOnly=Boolean($('onlyModuleBoards')?.checked)
  let offset=0
  const pageSize=30
  const renderPhysical=()=>{
   const result=physical.page?physical.page(query,{source,offset,limit:pageSize,includeTemplates,modulesOnly}):{items:physical.search(query,{source,offset,limit:pageSize,includeTemplates,modulesOnly}),total:physical.count?physical.count(query,{source,includeTemplates,modulesOnly}):0}
   const boardQuery=norm(query)
   const builtinBoards=(!source||source==='')?(Parts?.definitions||[]).filter(p=>p.type==='board'&&(!boardQuery||norm(p.name+' '+(p.target||'')+' '+(p.sku||'')).includes(boardQuery))):[]
   const batch=[...builtinBoards,...result.items].filter((part,index,all)=>all.findIndex(other=>other.id&&part.id?other.id===part.id:other.name===part.name)===index)
   batch.forEach(p=>{
    const btn=document.createElement('button');btn.className='hardwareCard physical-card';btn.type='button';btn.draggable=true
    // Only request assets that the application server can actually serve. A
    // source archive path is provenance, not a browser URL; using it directly
    // produced broken-image glyphs before the fallback could run.
    const rawImage=p.thumbnail||p.asset
    const image=typeof rawImage==='string'&&(/^(?:data:image\/|\/assets\/|assets\/)/i.test(rawImage))
      ?(rawImage.startsWith('assets/')?'/'+rawImage:rawImage):null
    btn.innerHTML='<img loading="lazy" decoding="async" alt=""><span><b></b><small></small><em class="physical-evidence-badge"></em></span>'
    const img=btn.querySelector('img');
    img.alt=p.name+' physical artwork'
    const fallback='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><text x="60" y="36" fill="#708597" font-size="12" text-anchor="middle">Artwork</text><text x="60" y="52" fill="#708597" font-size="12" text-anchor="middle">unavailable</text></svg>')
    img.onerror=()=>{img.onerror=null;img.removeAttribute('src');img.src=fallback}
    // Reuse the same clearly illustrative artwork as the canvas for built-in
    // boards without a source image. Quarantined physical assets stay unavailable.
    let illustration=null
    if(!image&&p.art!=='physical'&&Number.isFinite(p.w)&&p.w>0&&Number.isFinite(p.h)&&p.h>0&&typeof HardwareArt!=='undefined'){
     const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+p.w+' '+p.h+'">'+HardwareArt.defs+HardwareArt.art(p)+'</svg>'
     illustration='data:image/svg+xml,'+encodeURIComponent(svg)
    }
    img.src=image||illustration||fallback
    btn.querySelector('b').textContent=p.name
    const kindLabels={'complete-module':'Complete module','bare-ic':'Bare IC/package','controller':'Controller','schematic-symbol':'Schematic symbol','supplier-reference':'Supplier reference','discrete-component':'Discrete component','footprint-template':'Footprint template','module-package':'Module footprint','physical-component':'Physical component'}
    const profileKind=p.profileKind||(p.type==='board'?'controller':'physical')
    const dimension=Number.isFinite(p.widthMM)&&Number.isFinite(p.heightMM)?' · '+p.widthMM.toFixed(1)+'×'+p.heightMM.toFixed(1)+' mm':''
    const sameName=result.items.filter(other=>other.name===p.name).length>1
    btn.querySelector('small').textContent=p.pads.length+' terminals · '+(kindLabels[profileKind]||'Physical component')+' · '+(p.manufacturer||'CircuitMind registry')+' · '+(p.sourceName||'CircuitMind board registry')+(sameName?' · ID '+p.id.replace(/^physical:/,'').slice(0,12):'')
    const evidenceBadge=btn.querySelector('.physical-evidence-badge')
    const incomplete=profileKind==='bare-ic'||profileKind==='schematic-symbol'||String(p.license||'').toUpperCase().includes('UNVERIFIED')||p.electricalStatus==='incomplete'
    evidenceBadge.textContent=p.geometryStatus==='illustrative-unverified'?'Illustrative board · physical pin positions unverified':p.assetStatus==='source-shared-illustration'?'Shared source drawing · verify physical board and pinout':p.assetStatus==='source-shared-module-artwork'?'Shared source board artwork · verify revision':p.assetStatus==='source-package-adapter'?'Shared '+p.packageArtwork.package+' adapter drawing · verify pinout':profileKind==='module-package'?'Module footprint · generated view, verify board':profileKind==='footprint-template'?'Package geometry only · no device pin functions':profileKind==='bare-ic'?'Bare IC/package · module not included':incomplete?'Evidence incomplete':p.assetStatus==='source-backed-illustration'?'Source illustration · verify board revision':p.assetStatus==='generated-package'?'Generated package view · verify pinout':p.asset?'Source artwork · electrical limits require evidence':p.type==='board'?'Illustrated board · verify layout':'Artwork unavailable'
    if(p.sourceReview)evidenceBadge.textContent='Source mapping requires review · artwork withheld'
    if(p.boardLayoutEvidence)evidenceBadge.textContent=p.boardLayoutEvidence.assembledUnverifiedPinIds?.length?'Module artwork · PCB pad view available · some assembled positions unverified':'Module artwork · PCB pad view available'
    if(p.identityConflict)evidenceBadge.textContent='Conflicting source pin counts · verify exact variant'
    evidenceBadge.dataset.status=incomplete||!['source-backed-physical-artwork','source-pcb-layout'].includes(p.assetStatus)?'incomplete':'documented-artwork'
    btn.title=(p.variant||p.name)+' · '+(p.license||'source tracked')+dimension+(profileKind==='bare-ic'?' · bare package, not a complete converter/module':'')
    btn.dataset.profileId=p.id
     btn.ondragstart=e=>e.dataTransfer.setData('application/x-physical',p.id)
    btn.onclick=()=>{ if(typeof window.chooseHardware==='function')window.chooseHardware(p) }
    $('parts').append(btn)
   })
   offset+=batch.length
   $('parts').querySelector('.library-more')?.remove()
   if(batch.length===pageSize){
    const more=document.createElement('button');more.className='library-more';more.type='button';more.textContent='Load more physical components';more.onclick=()=>{more.remove();renderPhysical()};$('parts').append(more)
   }
   const matching=result.total
   if($('partNote'))$('partNote').textContent=(source?source+' · ':'')+(query?matching+' matching · ':'')+'Showing '+Math.min(offset,matching)+' of '+matching+' physical components · thumbnails load on demand'+(query&&matching&&result.items.every(p=>p.profileKind==='bare-ic')?' · Only bare ICs found. A complete module needs its own documented definition.':'' )
  }
  renderPhysical()
 }
 if(!$('onlyModuleBoards')?.checked)catalog.forEach((name,i)=>{
 if(!['','built'].includes($('vendor').value)||!matchesPart(name,$('filter').value))return
 const btn=document.createElement('button')
 btn.textContent=(i>=18?'I²C · ':i<12?'← ':'→ ')+name
 btn.draggable=true
 btn.ondragstart=e=>e.dataTransfer.setData('application/x-circuit',String(i))
 btn.onclick=()=>insert(i)
 $('parts').append(btn)
 })
 // Online discovery is demand-driven. Re-running it on every library repaint
 // added avoidable supplier-index work while switching workspaces.
 if(typeof window.discover==='function' && ($('filter').value||'').trim())discover()
}
let libraryRefreshTimer
// Coalesce bursts of keystrokes without rebuilding sixty cards for each
// character. A bounded delay keeps deliberate searches responsive while
// making keyboard entry one registry repaint rather than one per key.
if($('includeFootprintTemplates'))$('includeFootprintTemplates').onchange=()=>{if($('includeFootprintTemplates').checked&&$('onlyModuleBoards'))$('onlyModuleBoards').checked=false;library()}
if($('onlyModuleBoards'))$('onlyModuleBoards').onchange=()=>{if($('onlyModuleBoards').checked&&$('includeFootprintTemplates'))$('includeFootprintTemplates').checked=false;library()}
$('filter').oninput=()=>{clearTimeout(libraryRefreshTimer);libraryRefreshTimer=setTimeout(library,80)}
map.ondragover=e=>e.preventDefault()
map.ondrop=e=>{
 e.preventDefault()
 const value=e.dataTransfer.getData('application/x-circuit')
 if(value!=='')insert(Number(value),point(e))
 const physicalId=e.dataTransfer.getData('application/x-physical')
 if(physicalId&&window.CircuitMindPhysicalLibrary?.get){
  const profile=window.CircuitMindPhysicalLibrary.get(physicalId)
  if(profile)chooseHardware(profile,point(e))
 }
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
const boards=['',evBoard,'ESP32-S3','ESP32-P4','RP2040','RP2350','Arduino Uno','STM32','Custom']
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
 $('boardChoice').parentElement.hidden=mode==='project'
 $('pinList').parentElement.hidden=mode==='project'
 $('customLabel').hidden=true
 $('boardChoice').value=settings?(boards.includes(d.board)?d.board:(d.board?'Custom':'')):''
 $('customName').value=settings?(d.board||''):''
 $('boardChoice').onchange()
 if(settings)$('pinList').value=(d.ports||[]).join(', ')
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
 $('pinList').disabled=!model||mode==='project'&&$('starter').value!=='demo'
 $('pinList').value=!model?'':(model===evBoard||model==='ESP32-P4'?[2,3,4,5,6,8,20,21,22,23]:model==='Arduino Uno'?[18,19,2,3,4,5,6,7,8,9]:model.startsWith('RP')?[4,5,8,9,12,13,16,17,20,21]:standardPorts).join(', ')
}
$('starter').onchange=()=>{
 const sample=$('starter').value==='demo'
 $('boardChoice').parentElement.hidden=mode==='project'&&!sample
 $('pinList').parentElement.hidden=mode==='project'&&!sample
 $('boardChoice').disabled=$('pinList').disabled=false
 if(sample){$('boardChoice').value='ESP32-S3';$('boardChoice').onchange()}
 else if(mode==='project'){$('boardChoice').value='';$('boardChoice').onchange()}
}
function commitView(){
 past.length=future.length=0
 idx=0;gesture=null
 d=project.circuits[project.current]
 Parts.migrateCircuit?.(d)
 $('brief').oninput();$('search').value=''
 $('system').open=false;$('architect').open=false;$('library').open=false
 $('sheets').open=false;$('filter').value='';$('vendor').value='';$('partForm').hidden=true
 library();edit();fit();go('Studio')
}
function selectCircuit(i){
 if(i===project.current)return
 if(!ensureWorkspaceSaved('circuit-switch'))return
 project.current=i;commitView();ensureWorkspaceSaved('circuit-switch')
}
function refreshProjectPicker(){
 const pick=$('projectPick');if(!pick)return
 const query=String($('projectSearch')?.value||'').trim().toLowerCase()
 const matches=workspace.projects.map((p,i)=>({p,i})).filter(({p})=>!query||p.name.toLowerCase().includes(query))
 pick.replaceChildren(...matches.map(({p,i})=>{const option=new Option(p.name,String(i));option.dataset.projectIndex=String(i);return option}))
 const active=matches.findIndex(({i})=>i===workspace.active)
 pick.selectedIndex=active>=0?active:0
}
$('projectPick').onchange=()=>{
 const option=$('projectPick').selectedOptions[0]
 const next=Number(option?.dataset.projectIndex??$('projectPick').selectedIndex)
 if(next===workspace.active)return
 if(!ensureWorkspaceSaved('project-switch')){refreshProjectPicker();return}
 workspace.active=next
 project=workspace.projects[workspace.active]
 commitView();ensureWorkspaceSaved('project-switch')
}
$('projectSearch')?.addEventListener('input',refreshProjectPicker)
$('projectForm').onsubmit=e=>{
 e.preventDefault()
 try{
 if(!ensureWorkspaceSaved(mode==='project'?'project-switch':'circuit-edit'))throw Error('Save the current project before switching context.')
 const title=$('projectName').value.trim(),name=$('circuitName').value.trim()
 const board=$('boardChoice').value==='Custom'?$('customName').value.trim():$('boardChoice').value||null
 const ports=board?parsePorts($('pinList').value):[]
 if(!name||!title)throw Error('Enter a project and circuit name.')
 const same=(a,b)=>a.toLowerCase()===b.toLowerCase()
 if(workspace.projects.some(p=>(mode==='project'||p!==project)&&same(p.name,title)))throw Error('Use a distinct project name.')
 if(mode!=='project'&&project.circuits.some(c=>(mode!=='settings'||c!==d)&&same(c.name,name)))throw Error('Use a distinct circuit name.')
 if(mode==='settings'){
 if(d.board!==board)delete d.boardEvidence
 project.name=title
 if(board)Object.assign(d,{name,board,ports})
 else {delete d.board;delete d.ports;delete d.limit;delete d.outputHigh;d.name=name}
 Parts.syncControllerMetadata?.(d)
 }else{
 const c=makeCircuit(name,board,ports,$('starter').value==='demo'?demo():null)
 if(mode==='project'){
 project={name:title,current:0,links:[],circuits:[c]}
 workspace.active=workspace.projects.push(project)-1
 }else project.current=project.circuits.push(c)-1
 }
 $('manager').close();commitView();ensureWorkspaceSaved(mode==='project'?'project-switch':'circuit-edit');window.CircuitMindWarningUI?.evaluate(mode==='settings'?'controller-change':'placement')
 }catch(err){$('formError').textContent=err.message}
}
function connectionPins(select,field){
 const circuit=project.circuits[Number($(select).value)]
 $(field).replaceChildren(...(circuit.ports||[]).map(n=>new Option(n,n)))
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
function workspaceReport(){
 // A normal Studio edit has one circuit. Reusing its already computed
 // CircuitGuard result avoids running the legacy project scan a second time
 // during every placement, drag or field edit. Multi-circuit projects still
 // use the complete report path so cross-circuit links remain covered.
 if(project.circuits.length===1&&typeof dependencies==='function'){
  const audit=currentAudit()
  return {scope:'GPIO allocation, high-level overvoltage comparisons and partial 5 V estimates. No physical verification or safety certification.',project,audits:[{circuit:d.name,j1:j1Map(d),...audit,scan:dependencies(d,audit,reservations(project,project.current).length)}]}
 }
 return reportFor(project)
}
function refreshWorkspace(){
 const controllerLabel=d.board||'No controller placed'
 const main=document.querySelector('main'),empty=!d.loads.length&&!((d.wires||[]).length)
 if(main)main.dataset.emptyCircuit=empty?'true':'false'
 const header=document.querySelector('main>header')
 if(header){header.dataset.projectName=project.name||'Untitled project';header.dataset.savedLabel=$('status')?.textContent||'Saved locally'}
 if($('homeProjectName'))$('homeProjectName').textContent=project.name||'Untitled project'
 if($('reviewProjectName'))$('reviewProjectName').textContent=(project.name||'Untitled project')+' / '+d.name
 if($('homeProjectCount'))$('homeProjectCount').textContent=d.loads.length+' component'+(d.loads.length===1?'':'s')
 $('breadcrumb').textContent=d.name+' / '+controllerLabel+(d.board?' · '+(d.boardEvidence?'Provisional map':d.board===evBoard?'J1 subset':'Verified registry map'):' · passive circuit ready')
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
 refreshProjectPicker()
 const circuits=project.circuits
 $('circuitTabs').replaceChildren()
 $('systemReview').replaceChildren()
 const report=workspaceReport()
 let total=0
 circuits.forEach((c,i)=>{
 const tab=document.createElement('button')
 tab.textContent=c.name+' · '+(c.board||'No controller')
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
 renderArchitecture(circuits)
 updateMentorContext()
}
 function updateMentorContext(){window.CircuitMindMentorUI?.updateMentorContext({project:{name:project.name,active:project.current},circuit:d,workspace:'CircuitMind',brief:[project.name,d.name,d.board].filter(Boolean).join(' '),audit:currentAudit(),architecture:architectureDesigner?.designer?.mentorContext?.()||project.architecture||null,registry:window.CircuitMindPhysicalLibrary,profiles:window.CircuitMindElectricalProfiles,simulation:simulationSession?.getState?.().result||null})}
 window.addEventListener('mentor:ready',updateMentorContext)
function renderArchitecture(circuits){const host=$('architectureMap');if(!host)return;host.replaceChildren();circuits.forEach((c,i)=>{const node=document.createElement('button');node.className='architecture-node';node.innerHTML='<strong>'+escapeStudioHtml(c.name)+'</strong><small>'+Number(c.loads.length||0)+' loads · '+Number((c.ports||[]).length)+' ports</small>';node.onclick=()=>{selectCircuit(i);go('Architect')};host.append(node)});if(!project.links.length){const note=document.createElement('small');note.className='architecture-link';note.textContent='No subsystem links yet. Add one below to create a shared architecture relationship.';host.append(note)}else project.links.forEach(link=>{const line=document.createElement('div');line.className='architecture-link';const from=circuits[link.from],to=circuits[link.to];line.textContent=from&&to?from.name+' TX '+link.tx+' → '+to.name+' RX '+link.rx:'Unresolved subsystem link · review circuit assignments';host.append(line)});mountArchitectWorkspace()}


