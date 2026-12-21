// Local design proposal. This does not change production styles.
const fs=require('node:fs'),net=require('node:net'),path=require('node:path'),{chromium}=require('playwright')
const out=path.resolve('competition/verification/visual-usability/design-proposal')
async function main(){
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch({channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:'+port);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.addStyleTag({path:out+'/proposal.css'})
  await page.evaluate(require('../competition/verification/visual-usability/design-proposal/preview.js'))
  await page.evaluate(()=>{
   const nav=document.querySelector('#nav'),brand=document.createElement('div');brand.className='preview-brand';brand.innerHTML='CircuitMind<small>ENGINEERING</small>';nav.append(brand)
   const label=document.createElement('div');label.className='preview-nav-label';label.textContent='WORKSPACES';nav.insertBefore(label,nav.querySelector('button'))
   const foot=document.createElement('div');foot.className='preview-nav-foot';foot.textContent='CircuitMind AI · Design preview';nav.append(foot)
   const main=document.querySelector('main'),menu=document.createElement('button')
   menu.type='button';menu.className='preview-mobile-menu';menu.textContent='☰';menu.setAttribute('aria-label','Workspace navigation');menu.setAttribute('aria-expanded','false')
   document.querySelector('main>header').prepend(menu)
   const close=()=>{main.classList.remove('preview-nav-open');menu.setAttribute('aria-expanded','false')}
   menu.onclick=()=>{if(main.classList.contains('preview-nav-open'))close();else{main.classList.add('preview-nav-open');menu.setAttribute('aria-expanded','true')}}
   nav.addEventListener('click',e=>{if(e.target.closest('button[data-go]'))close()})
   document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
  })
  const crumb=async label=>page.evaluate(label=>{const t=document.querySelector('main>header strong');t.setAttribute('data-preview-crumb','WORKSPACE');t.textContent=label.split(' / ').pop().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())},label)
  await crumb('WORKSPACE / HOME');await page.screenshot({path:out+'/01-home.png'})
  await page.locator('#nav [data-go="Architect"]').click();await crumb('WORKSPACE / CIRCUIT STUDIO')
  const place=async q=>{
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(q)
   const id=await page.evaluate(q=>{const matches=window.CircuitMindPhysicalLibrary.search(q,{limit:30});return (matches.find(p=>p.profileKind==='complete-module'&&p.assetStatus==='source-backed-physical-artwork')||matches[0])?.id},q); const card=page.locator('#parts [data-profile-id="'+id+'"]:visible').first();await card.waitFor();await card.click()
  }
  for(const q of ['XL6009','HC-SR04','Adafruit ESP32-S3 Reverse TFT Feather'])await place(q)
  await page.locator('#fit').click()
  const endpoints=await page.evaluate(()=>{
   const circuit=window.CircuitMindStudio.getCircuit()
   return circuit.loads.map((load,i)=>({i,p:window.CircuitMindParts.model(load)})).map(({i,p})=>({i,ground:p.pads.findIndex(a=>a.label==='GND')}))
  })
  const board=endpoints[2],sensor=endpoints[1]
  if(board.ground>=0&&sensor.ground>=0){
   const clickPin=async e=>{const box=await page.locator('#map [data-node="'+e.i+'"][data-pad="'+e.ground+'"]').boundingBox();if(box)await page.mouse.click(box.x+box.width/2,box.y+box.height/2)}
   await clickPin(sensor);await clickPin(board)
  }
  await crumb('WORKSPACE / CIRCUIT STUDIO');await page.screenshot({path:out+'/02-studio.png'})
  await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('HC-SR04')
  await page.locator('#parts .physical-card:visible').filter({hasText:'HC-SR04'}).first().waitFor()
  await page.screenshot({path:out+'/11-component-library.png'})
  await page.locator('.component-drawer-heading button').click()
  await page.getByText('Pin names and mapping',{exact:true}).click()
  await page.evaluate(()=>window.previewPinInspector())
  await page.screenshot({path:out+'/12-pin-inspector.png'})
  await page.getByText('Pin names and mapping',{exact:true}).click()
  await page.locator('#nav [data-go="Review"]').click();await crumb('WORKSPACE / ENGINEERING REVIEW')
  await page.evaluate(()=>window.previewCircuitGuardSummary())
  await page.screenshot({path:out+'/03-review.png'})
  await page.locator('#nav [data-go="Code"]').click();await crumb('WORKSPACE / FIRMWARE STUDIO')
  await page.screenshot({path:out+'/04-firmware.png'})
  for(const [route,label,file] of [['Build','BUILD PLANNER','05-build.png'],['Simulate','SIMULATION LAB','06-simulation.png'],['Academy','ACADEMY','07-academy.png']]){
   await page.locator('#nav [data-go="'+route+'"]').click()
   await crumb('WORKSPACE / '+label)
   if(route==='Build')await page.evaluate(()=>window.previewBuildControls())
   await page.screenshot({path:out+'/'+file})
  }
  await page.locator('#nav [data-go="Learn"]').click()
  await page.evaluate(()=>document.querySelector('[data-studio-theme="Midnight Black"]').click())
  await page.waitForFunction(()=>document.body.dataset.theme==='Midnight Black')
  await crumb('WORKSPACE / HOME');await page.screenshot({path:out+'/08-dark-home.png'})
  await page.evaluate(()=>document.querySelector('[data-studio-theme="Soft Ivory"]').click())
  await page.waitForFunction(()=>document.body.dataset.theme==='Soft Ivory')
  await page.setViewportSize({width:390,height:844})
  await crumb('WORKSPACE / HOME');await page.screenshot({path:out+'/09-mobile-home.png'})
  await page.getByRole('button',{name:'Workspace navigation'}).click()
  await page.locator('#nav [data-go="Architect"]').click()
  await crumb('WORKSPACE / CIRCUIT STUDIO')
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await page.screenshot({path:out+'/10-mobile-studio.png'})
  await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('HC-SR04')
  await page.locator('#parts .physical-card:visible').filter({hasText:'HC-SR04'}).first().waitFor()
  await page.screenshot({path:out+'/13-mobile-library.png'})

 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

