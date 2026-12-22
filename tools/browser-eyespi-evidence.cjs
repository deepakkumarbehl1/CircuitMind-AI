const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const id=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit EYESPI Breakout Board').find(p=>p.libraryElectricalEvidence)?.id)
  assert.ok(id)
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('Adafruit EYESPI Breakout Board')
  await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  const panel=page.locator('#studioSelectedEvidence');await panel.waitFor({state:'visible'})
  if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').click()
  await panel.getByText(/Display connector passthrough/).waitFor()
  assert.match(await panel.locator('a').first().getAttribute('href'),/^https:\/\/learn\.adafruit\.com\/adafruit-eyespi-breakout-board\/pinouts/)
  const result=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].electricalEvidence)
  assert.equal(result.fields.operatingVoltage,undefined)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/eyespi-evidence';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/inspector.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.ok(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].electricalEvidence.fields.passThrough))
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({source:result.source,passThrough:true,voltageNotInferred:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
