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
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('Adafruit Micro USB Breakout')
  await page.locator('[data-profile-id]:visible').filter({hasText:'Adafruit Micro USB Breakout'}).first().click()
  const details=page.locator('#studioSelectedCard details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
  const link=page.getByRole('link',{name:'Manufacturer drawing ↗'})
  await link.waitFor()
  assert.match(await link.getAttribute('href'),/^https:\/\/github\.com\/adafruit\/Fritzing-Library\/blob\/[a-f0-9]{40}\/parts\//)
  assert.match(await page.locator('#studioPinAgreement').innerText(),/electrical ratings remain unverified/)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/manufacturer-drawing';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/inspector.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.length),1)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({search:true,placement:true,sourceLink:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
