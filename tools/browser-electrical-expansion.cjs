const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],results=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const query of ['SHT31-D','BMP280','MCP4725','INA219','PCF8523','MAX31856','TCA9548A']){
   const p=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence),query)
   assert.ok(p,query+' missing')
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   await page.locator('#studioComponentPreview image[data-artwork-loaded="true"]').waitFor()
   const panel=page.locator('#studioSelectedEvidence')
   await panel.waitFor({state:'visible'})
   if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').click()
   assert.equal(await panel.getByRole('link',{name:'Manufacturer guide ↗'}).getAttribute('href'),p.libraryElectricalEvidence.source)
   assert.match(await panel.innerText(),/operatingVoltage/)
   const load=await page.evaluate(id=>window.CircuitMindStudio.getCircuit().loads.find(l=>l.profile===id),p.id)
   assert.equal(load.electricalEvidence.source,p.libraryElectricalEvidence.source)
   results.push({query,id:p.id,source:load.electricalEvidence.source,minimumVoltage:load.minimumVoltage,maximumVoltage:load.maximumVoltage})
  }
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.filter(l=>l.electricalEvidence?.source).length)
  assert.ok(saved>=results.length);assert.deepEqual(errors,[])
  const out='competition/verification/visual-usability/production-followup/electrical-expansion'
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(out+'/browser-report.json',JSON.stringify({results,persistence:true,errors},null,2)+'\n')
  console.log('Verified',results.length,'placed and persisted source-backed profiles in browser')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
