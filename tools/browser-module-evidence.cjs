// Browser acceptance of source-backed electrical evidence in the real Studio.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reservation=net.createServer()
 await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 const results=[],out=path.resolve('.review/module-evidence-browser')
 fs.mkdirSync(out,{recursive:true})
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  for(const query of ['BME280','VL53L0X','ADS1115']){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
   const p=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(x=>x.libraryElectricalEvidence),query)
   assert.ok(p,query+' exact record missing: '+JSON.stringify(await page.evaluate(()=>({moduleEvidence:!!window.CircuitMindModuleEvidence,stats:window.CircuitMindPhysicalLibrary?.stats?.distinctDocumentedElectricalProfiles})))+' errors: '+errors.join('; '))
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   await page.waitForFunction(id=>window.CircuitMindStudio.getCircuit().loads.some(l=>l.profile===id&&l.electricalEvidence?.source),p.id)
   const load=await page.evaluate(id=>window.CircuitMindStudio.getCircuit().loads.find(l=>l.profile===id),p.id)
   assert.equal(load.electricalEvidence.source,p.libraryElectricalEvidence.source)
   assert.ok(Number.isFinite(load.minimumVoltage)&&Number.isFinite(load.maximumVoltage))
   const panel=page.locator('#studioSelectedEvidence')
   await panel.waitFor({state:'visible'})
   if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').click()
   const inspector=await panel.innerText()
   assert.match(inspector,/operatingVoltage/)
   assert.equal(await panel.locator('a').getAttribute('href'),load.electricalEvidence.source)
   await page.screenshot({path:path.join(out,query+'.png')})
   results.push({query,id:p.id,source:load.electricalEvidence.source,minimumVoltage:load.minimumVoltage,maximumVoltage:load.maximumVoltage,inspector:true})
  }
  // Wire a second ADC to the same physical bus with the mouse.
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('ADS1115')
  const adc=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('ADS1115').find(p=>p.libraryElectricalEvidence))
  await page.locator('[data-profile-id="'+adc.id+'"]:visible').first().click()
  await page.locator('#fit').click()
  const terminals=await page.evaluate(id=>{
   const loads=window.CircuitMindStudio.getCircuit().loads
   return loads.flatMap((load,i)=>load.profile===id?[Object.fromEntries(['SDA','SCL'].map(label=>{
    const index=load.definition.pads.findIndex(p=>p.label===label)
    const hit=document.querySelector('#map [data-node="'+i+'"][data-pad="'+index+'"]')
    const pt=new DOMPoint(Number(hit.getAttribute('cx')),Number(hit.getAttribute('cy'))).matrixTransform(hit.getScreenCTM())
    return [label,{x:pt.x,y:pt.y}]
   }))]:[])
  },adc.id)
  assert.equal(terminals.length,2)
  for(const label of ['SDA','SCL'])for(const part of terminals)await page.mouse.click(part[label].x,part[label].y)
  await page.waitForFunction(()=>window.CircuitMindStudio.getAudit().safety?.findings?.some(f=>f.rule==='CM-I2C-002'))
  assert.deepEqual(errors,[])
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({results,mouseWiredDefaultAddressReview:true,errors},null,2))
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
