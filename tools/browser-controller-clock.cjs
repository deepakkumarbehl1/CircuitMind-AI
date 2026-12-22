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
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('ATMEGA328P-PU')
  await page.locator('[data-profile-id="physical:d4830455fe537033ec91"]:visible').first().click()
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced')
  if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByText('Optional controller clock',{exact:true}).click()
  await stress.getByLabel('CPU clock (Hz)').fill('16000000')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.cpuClockHz),16000000)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/controller-clock';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/controller-clock.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.cpuClockHz),16000000)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({device:'ATMEGA328P-PU',clockHz:16000000,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
