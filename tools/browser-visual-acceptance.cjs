const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const handler=createServer('').listeners('request')[0]
 const out=path.join(__dirname,'..','.review','visual');fs.mkdirSync(out,{recursive:true})
 const results=[]
 let recording, capture, pending = Promise.resolve()
 async function open(viewport){
  const page=await browser.newPage({viewport});
  const responses=[],errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('http://127.0.0.1:4178/**',async route=>{
   const request=new URL(route.request().url()),response={headers:{}}
   const result=await new Promise(resolve=>{response.setHeader=(k,v)=>response.headers[k]=v;response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)})
   responses.push({url:request.pathname,status:result.status});await route.fulfill(result)
  })
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  return {page,responses,errors}
 }
 async function shot(page,name){await page.screenshot({path:path.join(out,name+'.png'),fullPage:false})}
 try{
  const desktop=await open({width:1366,height:768}),page=desktop.page
  if(process.env.CIRCUITMIND_RECORD){
   recording=await browser.newPage()
   await recording.goto('about:blank')
   await recording.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=1366;canvas.height=768
    const stream=canvas.captureStream(12), recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    window.drawFrame=async data=>{
     const img=new Image();img.src='data:image/jpeg;base64,'+data
     await img.decode();canvas.getContext('2d').drawImage(img,0,0,1366,768)
    }
    window.finish=()=>new Promise(resolve=>{
     recorder.onstop=async()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}))}
     recorder.stop()
    })
    recorder.start()
   })
   let busy=false
   capture=setInterval(()=>{
    if(busy)return
    busy=true
    pending=page.screenshot({type:'jpeg',quality:72}).then(bytes=>recording.evaluate(data=>window.drawFrame(data),bytes.toString('base64'))).finally(()=>{busy=false})
   },120)
  }
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await shot(page,'visual-home');
  if(!(await page.locator('#nav .preview-brand').isVisible())||!(await page.locator('#homeGuide').isVisible()))throw Error('Approved workspace navigation or guide missing');
  if(!(await page.locator('#homePreview .home-preview-empty').isVisible()))throw Error('Empty Home project shows invented component artwork')
  await page.getByRole('button',{name:'Academy',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#lessonPick')?.options.length>0);await shot(page,'visual-academy');
  if(await page.locator('#Academy').isHidden()||await page.locator('#academy').isHidden())throw Error('Dedicated Academy route did not render: '+JSON.stringify(await page.evaluate(()=>({route:document.querySelector('main')?.dataset.route,viewHidden:document.querySelector('#Academy')?.hidden,academyHidden:document.querySelector('#academy')?.hidden,parents:[...document.querySelectorAll('#academy')].map(n=>n.parentElement?.id)}))));
  await page.locator('#lessonEvaluate').click();
  if(!(await page.locator('#lessonFeedback').innerText()).trim())throw Error('Academy did not evaluate the shared circuit');
  await page.locator('#nav button[data-go="Learn"]').click();
  if(!(await page.locator('#homeDashboard').isVisible())||await page.locator('#academy').isVisible())throw Error('Home still contains the Academy panel');
  await page.getByRole('button',{name:'Build',exact:true}).click();await page.waitForTimeout(80);await shot(page,'visual-build-planner');
  if(!(await page.locator('#Power').isVisible())||!(await page.locator('#architecturePanel').isVisible()))throw Error('Build Planner did not open its dedicated view');
  await page.locator('#architect>summary').click();await page.locator('#draft').click();
  if(!(await page.locator('#proposal').innerText()).trim())throw Error('Build Planner architect action did not respond');
  await page.getByRole('button',{name:'Simulate',exact:true}).click();await page.waitForTimeout(80);await shot(page,'visual-simulation-lab');
  if(!(await page.locator('#map').isVisible())||!(await page.locator('#simulationPanel').isVisible()))throw Error('Simulation Lab lacks its circuit or instrument controls');
  await page.locator('#simulationStart').click();await page.waitForFunction(()=>document.querySelector('#simulationStatus')?.textContent!=='Idle');
  results.push({state:'simulation-layout',...(await page.evaluate(()=>({drawer:document.querySelector('#instrumentDrawer')?.getBoundingClientRect(),panel:document.querySelector('#simulationPanel')?.getBoundingClientRect(),surface:document.querySelector('#workspaceSurface')?.getBoundingClientRect()})))})
  await page.getByRole('button',{name:'Code',exact:true}).click();await page.waitForTimeout(80);await shot(page,'visual-firmware-studio');
  if(!(await page.locator('#Firmware').isVisible())||!(await page.locator('#sketch').isVisible()))throw Error('Firmware Studio did not open its editor');
  if(await page.locator('#targetName').innerText()!=='No controller selected'||await page.locator('#compileCode').isEnabled())throw Error('Empty project presents an invalid build target')
  if(await page.locator('#instrumentDrawer').isVisible())throw Error('Simulation instruments cover Firmware Studio');
  await page.getByRole('button',{name:'Architect',exact:true}).click();await page.waitForTimeout(120)
  const base=await page.evaluate(()=>({nav:document.querySelector('main>nav')?.getBoundingClientRect().width,canvas:document.querySelector('#map')?.getBoundingClientRect(),drawer:document.querySelector('#componentRail')?.getBoundingClientRect(),inspector:document.querySelector('#inspectorRail')?.getBoundingClientRect(),instrumentHidden:document.querySelector('#instrumentDrawer')?.hidden,empty:document.querySelector('main')?.dataset.emptyCircuit,library:document.querySelector('#ideFrame')?.dataset.library,overflow:document.documentElement.scrollWidth>innerWidth}))
  await shot(page,'visual-empty-studio');results.push({state:'empty-studio',...base})
  if(base.library!=='open')throw Error('Studio did not open its component drawer')
  if(!base.instrumentHidden)throw Error('Instrument drawer is visible before the user opens it')
  await page.getByRole('button',{name:'Close component library'}).click();
  if(await page.locator('#componentRail').isVisible())throw Error('Component drawer did not close')
  await page.getByRole('button',{name:'Add component'}).click();await page.waitForTimeout(350)
  const images=await page.locator('#parts img').evaluateAll(nodes=>nodes.slice(0,20).map(img=>({src:img.currentSrc||img.src,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,complete:img.complete})))
  const imageFailures=images.filter(x=>!x.complete||x.naturalWidth===0)
  await shot(page,'visual-library-open');results.push({state:'library-open',imageCount:images.length,imageFailures,drawerOpen:await page.locator('#ideFrame').getAttribute('data-library')})
  const board=page.getByRole('button',{name:/ESP32-S3-DevKitC-1-N8 v1.1/}).first();if(await board.count())await board.click();await page.waitForTimeout(250)
  await page.getByRole('button',{name:'Add component'}).click()
  await page.locator('#filter').fill('HC-SR04');await page.waitForFunction(()=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.textContent.includes('HC-SR04')))
  await page.locator('#parts .physical-card').filter({hasText:'HC-SR04'}).first().click();await page.waitForTimeout(150)
  await page.getByRole('button',{name:'Add component'}).click();await page.waitForTimeout(80)
  const categoryJourneys=[['Resistor','resistor'],['LED','LED'],['Push button','switch'],['DC motor','motor'],['Battery','battery']]
  const categoryResults=[]
  for(const [query,label] of categoryJourneys){
   if(!(await page.locator('#filter').isVisible())){await page.getByRole('button',{name:'Add component'}).click();await page.waitForTimeout(80)}
   await page.locator('#filter').fill(query);await page.waitForTimeout(120)
   const card=query==='LED'?page.locator('#parts .physical-card').filter({hasText:/LED/i}).filter({hasNotText:/LCD/i}).first():page.locator('#parts .physical-card').first();const available=await card.count()
   if(!available)throw Error('No searchable physical definition for '+label)
   if(!(await card.innerText()).toLowerCase().includes(query.toLowerCase().split(' ')[0]))throw Error('Search returned an unrelated first variant for '+label)
   await card.click();await page.waitForTimeout(100);categoryResults.push({label,placed:true})
  }
  const populated=await page.evaluate(()=>({loads:document.querySelectorAll('#parts .hardwareCard').length,svg:document.querySelector('#map svg')?.getBoundingClientRect(),parts:[...document.querySelectorAll('#map [data-part]')].length,empty:document.querySelector('main')?.dataset.emptyCircuit}))
  if(populated.parts<7)throw Error('The multi-category Studio journey did not place all requested generic components')
  await page.locator('.canvas-more').evaluate(el=>{el.open=true})
  const wireControl=page.locator('#wireColor');if(!(await wireControl.count()))throw Error('Studio toolbar is missing direct wire colour control')
  await wireControl.evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))},'#276f67');await page.waitForTimeout(40)
  if((await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--wire-color').trim()))!=='#276f67')throw Error('Wire colour control did not update the shared canvas palette')
  await page.locator('.canvas-more > summary').click();await page.locator('#fit').click()
  await shot(page,'visual-populated-studio');results.push({state:'populated-studio',...populated,categoryResults})
  const firstPart=page.locator('#map [data-part]').first();if(await firstPart.count())await firstPart.click();await page.waitForTimeout(80);await shot(page,'visual-selected-controller')
  await page.locator('#studioSelectedCard').waitFor({state:'visible'})
  if(!(await page.locator('#studioSelectedPins').innerText()).includes('physical terminals'))throw Error('Controller terminal summary missing')
  await page.locator('#studioInspectorClose').click()
  await page.locator('#studioSelectedCard').waitFor({state:'hidden'})
  await page.locator('button[aria-label="Review"]').click();await page.waitForTimeout(100);await shot(page,'visual-engineering-review')
  results.push({state:'review-layout',...(await page.evaluate(()=>({advancedParent:document.querySelector('#electricalInspector')?.parentElement?.id,advancedOpen:document.querySelector('#reviewAdvanced')?.open,findingsVisible:!!document.querySelector('#reviewFindings:not([hidden]) #findings'),scanVisible:!!document.querySelector('#reviewFindings #scanProject')})))})
  if(!(await page.locator('#reviewHero').isVisible())||!(await page.locator('#reviewCircuitGraphic svg [data-part]').count()))throw Error('Review does not show the actual placed circuit')
  await page.locator('#nav button[data-go="Learn"]').click();
  await page.waitForFunction(()=>document.querySelector('#homePreview svg [data-part]'),null,{timeout:1500})
  await page.locator('#nav button[data-go="Review"]').click();
  if(!(await page.locator('#reviewHero .preview-review-meter').isVisible()))throw Error('Finding breakdown missing');
  await page.locator('#reviewAdvanced>summary').click();
  if(!(await page.locator('#electricalInspector').isVisible()))throw Error('Electrical intelligence disclosure did not open');
  await page.locator('#reviewExtras>summary').click();
  if(!(await page.locator('#mentorDock').isVisible())||!(await page.locator('#sheets').isVisible()))throw Error('Engineering tools were lost from Review');
  await page.getByRole('button',{name:'Simulate',exact:true}).click();await page.waitForTimeout(100);await page.locator('#simulationPanel').evaluate(el=>{el.open=true});if(!(await page.locator('#simulationPanel .preview-lab-advanced').count()))throw Error('Instrument settings were not grouped');await page.waitForTimeout(80);await shot(page,'visual-instrument-expanded');if(!(await page.locator('#simulationPanel').isVisible()))throw Error('Simulation instruments did not remain available from the dedicated workspace');await page.getByRole('button',{name:'Architect',exact:true}).click();await page.waitForTimeout(100)
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  for(const [label,name] of [['Soft Ivory','visual-light'],['Midnight Black','visual-dark'],['Nature Green','visual-nature']]){await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click();await page.locator('#appearanceTheme').selectOption({label});await page.locator('#appearanceDialog button[value=cancel]').click();if(await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click();await shot(page,name)}
  await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click()
  await page.locator('#appearanceAdvanced>summary').click()
  await page.locator('#appearanceDialog [data-color="accent"]').fill('#227788')
  await page.locator('#appearanceDialog button[value=cancel]').click()
  const custom=await page.evaluate(()=>({active:document.body.dataset.customPalette,accent:getComputedStyle(document.querySelector('main')).getPropertyValue('--accent').trim()}))
  if(custom.active!=='true'||custom.accent!=='#227788')throw Error('Custom theme colors not applied: '+JSON.stringify(custom))
  if(await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click()
  const viewportChecks=await page.evaluate(()=>({canvas:document.querySelector('#map')?.getBoundingClientRect(),bodyWidth:document.body.scrollWidth,viewport:innerWidth,header:document.querySelector('main>header')?.getBoundingClientRect(),nav:document.querySelector('main>nav')?.getBoundingClientRect()}));results.push({state:'desktop-layout',...viewportChecks})
  const scaleResults=await page.evaluate(()=>{
   const saved=d.loads,board=d.board,fixture=saved.find(load=>/resistor/i.test(load.name)),result=[]
   if(!fixture)throw Error('Missing physical resistor fixture for overview checks')
   try{
    delete d.board;d.loads=[]
    const profile=Parts.model(fixture)
    for(let n=1;n<=100;n++){
     d.loads.push({...fixture,...gridPlacement(profile),angle:0,instanceId:'scale-'+n})
     if(![1,2,5,10,25,50,100].includes(n))continue
     fit()
     const box=map.getBoundingClientRect(),parts=[...map.querySelectorAll('.part-hit')].map(el=>el.getBoundingClientRect())
     if(parts.length!==n||parts.some(b=>b.width<=0||b.left<box.left-1||b.right>box.right+1||b.top<box.top-1||b.bottom>box.bottom+1))throw Error('Fit all clipped physical geometry at '+n)
     result.push({count:n,minWidth:Math.min(...parts.map(b=>b.width)),maxWidth:Math.max(...parts.map(b=>b.width))})
    }
   }finally{d.loads=saved;if(board!==undefined)d.board=board;fit()}
   return result
  })
  results.push({state:'overview-size-checks',sizes:scaleResults})
  if(recording){
   clearInterval(capture);await pending
   fs.writeFileSync(path.join(out,'studio-demo.webm'),Buffer.from(await recording.evaluate(()=>window.finish()),'base64'))
   await recording.close()
  }
  await page.close()
  const controllerJourney=await open({width:1366,height:768}), cp=controllerJourney.page
  await cp.locator('#nav [data-go="Architect"]').click()
  async function addDocumentedBoard(){
   if(!(await cp.locator('#filter').isVisible()))await cp.locator('#studioAdd').click()
   await cp.locator('#filter').fill('ESP32-S3-DevKitC-1-N8')
   await cp.locator('#parts button').filter({hasText:/ESP32-S3-DevKitC-1-N8 v1\.1/}).first().click()
  }
  await addDocumentedBoard()
  await cp.locator('#nav [data-go="Code"]').click()
  const singleTarget=await cp.locator('#targetName').innerText()
  if(!singleTarget.includes('esp32:esp32:esp32s3')||!(await cp.locator('#compileCode').isEnabled()))throw Error('Documented controller was not build-ready: '+singleTarget)
  await cp.locator('#nav [data-go="Architect"]').click()
  await addDocumentedBoard()
  await cp.locator('#nav [data-go="Code"]').click()
  const multiTarget=await cp.locator('#targetName').innerText()
  if(!multiTarget.includes('2 controllers')||await cp.locator('#compileCode').isEnabled())throw Error('Multiple-controller ambiguity not reported')
  await cp.locator('#nav [data-go="Architect"]').click()
  await cp.locator('.canvas-more>summary').click()
  await cp.locator('#pick').selectOption('1')
  await cp.locator('#remove').click()
  if(await cp.locator('#map [data-part]').count()!==1)throw Error('Selected controller removal failed')
  await cp.locator('#undo').click()
  await cp.reload();await cp.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await cp.locator('#nav [data-go="Architect"]').click()
  if(await cp.locator('#map [data-part]').count()!==2)throw Error('Controller restore did not survive reopening')
  const gpios=await cp.evaluate(()=>CircuitMindStudio.getCircuit().loads.map(load=>load.ports.length))
  if(gpios.some(n=>!n))throw Error('Documented GPIO map missing after reload')
  await cp.evaluate(()=>{const c=CircuitMindStudio.getCircuit();c.loads=[{controller:true,name:'Unmapped revision',board:'Unmapped revision',definition:{}}];c.board='Unmapped revision'})
  await cp.locator('#nav [data-go="Code"]').click()
  if(!(await cp.locator('#targetName').innerText()).includes('Unsupported build target')||await cp.locator('#compileCode').isEnabled())throw Error('Unmapped target offered compilation')
  results.push({state:'firmware-controller-journey',singleTarget,multiTarget,gpios,unsupportedTarget:await cp.locator('#targetName').innerText()})
  if(controllerJourney.errors.length)throw Error(controllerJourney.errors.join('\n'))
  await cp.close()
  const compactDesktop=await open({width:1280,height:720});await compactDesktop.page.getByRole('button',{name:'Architect',exact:true}).click();await compactDesktop.page.waitForTimeout(100);await shot(compactDesktop.page,'visual-1280x720');results.push({state:'compact-desktop',...(await compactDesktop.page.evaluate(()=>({width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()})))});await compactDesktop.page.close()
  const tablet=await open({width:1024,height:768});await tablet.page.getByRole('button',{name:'Architect',exact:true}).click();await tablet.page.waitForTimeout(100);await shot(tablet.page,'visual-tablet');results.push({state:'tablet',...(await tablet.page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()}))) });await tablet.page.close()
  const mobile=await open({width:390,height:844});await mobile.page.getByRole('button',{name:'Workspace navigation'}).click();await mobile.page.locator('#nav [data-go="Architect"]').click();await mobile.page.waitForTimeout(100);await shot(mobile.page,'visual-mobile');results.push({state:'mobile',...(await mobile.page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()}))) });await mobile.page.close()
  const bad=desktop.responses.filter(r=>r.status>=400&&!['/session','/health'].includes(r.url));if(bad.length)throw Error('HTTP asset failures: '+JSON.stringify(bad.slice(0,10)))
  if(desktop.errors.length)throw Error('Frontend runtime errors: '+JSON.stringify(desktop.errors))
  console.log(JSON.stringify({screenshots:out,results},null,2))
 }finally{clearInterval(capture);await pending.catch(()=>{});await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
