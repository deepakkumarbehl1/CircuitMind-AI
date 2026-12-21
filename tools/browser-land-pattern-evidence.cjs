const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('LM324ADR')
  await page.locator('[data-profile-id="physical:83b05c89de74fa622035"]:visible').first().click()
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const panel=page.locator('#studioSelectedEvidence')
  await panel.locator('summary').click()
  const comparison=panel.getByText(/Land pattern comparison: Differs from TI example/)
  await comparison.waitFor({state:'visible'})
  assert.ok(await panel.getByRole('link',{name:'Land pattern comparison source ↗'}).isVisible())
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/land-pattern-evidence'
  fs.mkdirSync(out,{recursive:true});await comparison.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/inspector.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].definition.variant),
   'digikey-kicad:Texas Instruments:LM324ADR:digikey-footprints:SOIC-14_W3.9mm')
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({variant:'LM324ADR',comparisonVisible:true,sourceLinkVisible:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
