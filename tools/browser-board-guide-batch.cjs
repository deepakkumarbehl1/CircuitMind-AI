const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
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
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/board-guide-batch';fs.mkdirSync(out,{recursive:true})
  const queries=process.env.CIRCUITMIND_BOARD_QUERIES?JSON.parse(process.env.CIRCUITMIND_BOARD_QUERIES):
   ['Adafruit APDS-9960','Adafruit DRV8871','MAX98357A I2S 3W Class D Amplifier','Adafruit SHT31-D','Adafruit TSL2591 High Dynamic Range Digital Light Sensor']
  for(const query of queries){
   const p=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence),query)
   assert.ok(p,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   const panel=page.locator('#studioSelectedEvidence');await panel.waitFor({state:'visible'})
   if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').click()
   const source=await panel.locator('a').first().getAttribute('href')
   assert.equal(source,p.libraryElectricalEvidence.source)
   const load=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.at(-1))
   assert.equal(load.electricalEvidence.source,source)
   await page.screenshot({path:out+'/board-'+results.length+'.png'})
   results.push({name:p.name,variant:p.variant,source,inspector:true})
  }
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.filter(l=>l.electricalEvidence?.source).length),queries.length)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({results,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
