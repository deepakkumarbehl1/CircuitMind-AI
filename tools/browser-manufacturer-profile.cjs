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
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/manufacturer-profile';fs.mkdirSync(out,{recursive:true})
  for(const [query,id] of [['SN74HC00N','physical:d5e7f4ce2226a50a4fa5'],['SN74HC04N','physical:1cecf9e6aa1a5f7998f5'],['NE555P','physical:27d764b6a757a2c36ca2'],['SN74HC08N','physical:02734db0489704292b37'],['LM358P','physical:bd0aa1b8cce05bb495cc']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
   const panel=page.locator('#studioSelectedEvidence');await panel.waitFor({state:'visible'})
   if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').first().click()
   const review=panel.locator('details').filter({hasText:'Manufacturer profile review'}).first()
   if(!(await review.evaluate(el=>el.open)))await review.locator('summary').click()
   assert.equal(await review.locator('li').count(),10)
   assert.equal(await review.locator('a').count(),10)
   assert.ok((await review.locator('a').first().getAttribute('href')).startsWith('https://www.ti.com/'))
   await page.screenshot({path:out+'/'+query+'.png'})
   results.push({query,checks:10})
  }
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.filter(l=>l.electricalEvidence?.status==='verified').length),5)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({results,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
