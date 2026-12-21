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
  await page.evaluate(()=>{
   const nav=document.querySelector('#nav'),brand=document.createElement('div');brand.className='preview-brand';brand.innerHTML='CircuitMind<small>ENGINEERING</small>';nav.append(brand)
   const label=document.createElement('div');label.className='preview-nav-label';label.textContent='WORKSPACES';nav.insertBefore(label,nav.querySelector('button'))
   const foot=document.createElement('div');foot.className='preview-nav-foot';foot.textContent='CircuitMind AI · Design preview';nav.append(foot)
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
  await page.locator('#nav [data-go="Review"]').click();await crumb('WORKSPACE / ENGINEERING REVIEW')
  await page.screenshot({path:out+'/03-review.png'})
  await page.locator('#nav [data-go="Code"]').click();await crumb('WORKSPACE / FIRMWARE STUDIO')
  await page.screenshot({path:out+'/04-firmware.png'})
  for(const [route,label,file] of [['Build','BUILD PLANNER','05-build.png'],['Simulate','SIMULATION LAB','06-simulation.png'],['Academy','ACADEMY','07-academy.png']]){
   await page.locator('#nav [data-go="'+route+'"]').click()
   await crumb('WORKSPACE / '+label)
   await page.screenshot({path:out+'/'+file})
  }
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

