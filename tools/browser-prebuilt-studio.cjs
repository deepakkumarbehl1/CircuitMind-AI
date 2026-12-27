// Real local browser acceptance for Pre-built Studio.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.join(process.cwd(),'.review','prebuilt-studio')
 fs.mkdirSync(out,{recursive:true})
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser;const errors=[],results=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  await page.goto('http://'+process.env.CIRCUITMIND_HOST,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const original=await page.evaluate(()=>window.CircuitMindStudio.getProject().name)
  const nav=page.locator('#nav [data-go=Prebuilt]')
  assert.equal(await nav.evaluate(el=>el.previousElementSibling.dataset.go),'Academy')
  await page.locator('#nav [data-go=Academy]').click();await nav.click()
  await page.locator('#Prebuilt').waitFor({state:'visible'})
  await page.locator('#Prebuilt .prebuilt-card img').evaluateAll(async imgs=>{for(const img of imgs)await img.decode()})
  const layout=await page.evaluate(()=>{const hero=document.querySelector('.prebuilt-hero').getBoundingClientRect(),levels=document.querySelector('.prebuilt-levels').getBoundingClientRect(),head=document.querySelector('.prebuilt-section-head').getBoundingClientRect();return {heroWidth:hero.width,heroBottom:hero.bottom,levelsTop:levels.top,levelsBottom:levels.bottom,headTop:head.top}})
  assert.ok(layout.heroWidth>800&&layout.levelsTop>=layout.heroBottom&&layout.headTop>=layout.levelsBottom,'Gallery sections must stack across the workspace')
  await page.screenshot({path:path.join(out,'gallery.png')})
  if(!await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click()
  await page.locator('#appearanceTheme').selectOption({label:'Midnight Black'});await page.locator('#appearanceDialog button[value=cancel]').click()
  assert.equal(await page.locator('body').getAttribute('data-theme'),'Midnight Black')
  await page.locator('#projectMenu>summary').click();
  await page.screenshot({path:path.join(out,'gallery-dark.png')})
  if(!await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click()
  await page.locator('#appearanceTheme').selectOption({label:'Soft Ivory'});await page.locator('#appearanceDialog button[value=cancel]').click()
  await page.getByLabel('Search pre-built projects').fill('humidity')
  assert.ok(await page.locator('[data-prebuilt-project=humidity]').isVisible());assert.equal(await page.locator('[data-prebuilt-project=divider]').count(),0)
  await page.getByLabel('Search pre-built projects').fill('')
  const projects=[['Beginner','climate'],['Beginner','humidity'],['Beginner','divider'],['Intermediate','dual-climate'],['Intermediate','distance'],['Advanced','range-hub'],['Advanced','analog-loop']]
  for(const [level,id] of projects){
   if(!await page.locator('#Prebuilt').isVisible())await nav.click()
   await page.locator('#Prebuilt [data-level="'+level+'"]').click()
   const card=page.locator('[data-prebuilt-project="'+id+'"]')
   await card.waitFor()
   await card.locator('img').evaluateAll(async imgs=>{for(const img of imgs)await img.decode()})
   await card.click();await page.locator('.prebuilt-dialog[open]').waitFor()
   if(id==='climate')await page.screenshot({path:path.join(out,'project-details.png')})
   assert.ok(await page.locator('.prebuilt-dialog .prebuilt-steps li').count()>=3)
   await page.locator('.prebuilt-open').click()
   await page.waitForFunction(id=>window.CircuitMindStudio?.getCircuit()?.prebuilt?.id===id,id,{timeout:90000})
   const state=await page.evaluate(id=>{
    const c=window.CircuitMindStudio.getCircuit(),parts=window.CircuitMindParts
    const valid=c.wires.every(w=>w.every(n=>Boolean(parts.ref(c,n)?.pad&&!parts.ref(c,n).pad.locked)))
    const fw=window.CircuitMindFirmware.generateSketch(c)
    const sim=id==='divider'?window.CircuitMindSimulation?.simulateDC(c,parts):null
    return {name:window.CircuitMindStudio.getProject().name,loads:c.loads.length,wires:c.wires.length,valid,firmware:Boolean(fw.code),firmwareErrors:fw.errors,simulation:sim?{ok:sim.ok,voltages:sim.voltages}:null}
   },id)
   assert.ok(state.valid,id+' has invalid terminals')
   assert.ok(state.wires>=3,id+' missing physical wires')
   if(['climate','humidity','dual-climate'].includes(id))assert.ok(state.firmware,id+' firmware: '+state.firmwareErrors.join('; '))
   if(['distance','range-hub','analog-loop'].includes(id))assert.equal(state.firmware,false,'Unsupported drivers must be blocked')
   if(id==='divider'){
    assert.ok(state.simulation?.ok,'DC simulation failed')
    assert.ok(Object.values(state.simulation.voltages).some(v=>Math.abs(v-1.5)<1e-8))
   }
   if(id==='divider'){
    await page.locator('#fit').click()
    const wire=await page.evaluate(()=>{
     for(const g of document.querySelectorAll('#map [data-wire]')){
      const path=g.querySelector('.wire-visible'),pt=path.getPointAtLength(path.getTotalLength()/2).matrixTransform(path.getScreenCTM())
      if(document.elementFromPoint(pt.x,pt.y)?.closest('[data-wire]')===g)return {x:pt.x,y:pt.y,index:Number(g.dataset.wire),ends:window.CircuitMindStudio.getCircuit().wires[Number(g.dataset.wire)]}
     }return null
    })
    assert.ok(wire,'A visible wire must be selectable')
    await page.mouse.click(wire.x,wire.y)
    await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
    for(const end of wire.ends){
     const point=await page.evaluate(n=>{
      const c=window.CircuitMindStudio.getCircuit(),p=window.CircuitMindParts.model(c.loads[n.i]),j=p.pads.findIndex(a=>a.id===n.pad)
      const el=document.querySelector('#map [data-node="'+n.i+'"][data-pad="'+j+'"]')
      if(!el)return null
      const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:v.x,y:v.y}
     },end)
     assert.ok(point,'Physical terminal must be visible');await page.mouse.click(point.x,point.y)
    }
    await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
    await page.locator('#nav [data-go=Simulate]').click();await page.locator('#simulationStart').click()
    await page.waitForFunction(()=>document.getElementById('simulationStatus')?.textContent.includes('Simulation ready'))
    await page.locator('#simulationStop').click()
    state.pointerRewired=true;state.simulationUi=true
   }
   results.push({id,...state})
  }
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const persisted=await page.evaluate(()=>({active:window.CircuitMindStudio.getProject().name,id:window.CircuitMindStudio.getCircuit().prebuilt?.id,wires:window.CircuitMindStudio.getCircuit().wires.length,stored:JSON.parse(localStorage.cmWorkspace).projects.map(p=>p.name)}))
  assert.equal(persisted.id,'analog-loop');assert.ok(persisted.wires>=9)
  assert.ok(persisted.stored.includes(original),'Original project was not preserved')
  const savedDivider=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects.find(p=>p.name==='DC voltage divider')?.circuits[0].wires.length)
  assert.equal(savedDivider,3,'Rewired divider must survive reload')
  await page.locator('#nav [data-go=Architect]').click()
  await page.locator('#map [data-part]').first().waitFor()
  assert.deepEqual(errors,[])
  const report={projects:results,persistence:{active:persisted.active,id:persisted.id,wires:persisted.wires,storedProjects:persisted.stored.length,originalPreserved:true},errors}
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify(report,null,2))
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1})
