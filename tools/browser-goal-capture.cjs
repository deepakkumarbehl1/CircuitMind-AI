// Capture the requested production views through the real local server.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/goal-captures';fs.mkdirSync(out,{recursive:true})
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],placed=[]
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000)
  const shot=name=>page.screenshot({path:out+'/'+name+'.png'})
  const go=async name=>page.locator('#nav [data-go="'+name+'"]').click()
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await go('Architect');await shot('empty-studio')
  const choose=async query=>{
   const p=await page.evaluate(q=>{const results=window.CircuitMindPhysicalLibrary.search(q,{limit:100});
    return results.find(p=>p.profileKind==='complete-module'&&p.assetStatus==='source-backed-physical-artwork')||results[0]},query)
   assert.ok(p,'No result for '+query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.name)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   placed.push({query,id:p.id,name:p.name,kind:p.profileKind});return p
  }
  for(const q of ['resistor','capacitor','HC-SR04','OLED','LED matrix','ESP32-S3','XL6009'])await choose(q)
  await page.locator('#fit').click();await shot('seven-components')
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('XL6009')
  const card=page.locator('.physical-card:visible').first()
  await card.waitFor()
  await page.waitForFunction(()=>document.querySelector('.physical-card b')?.textContent.includes('XL6009'))
  await card.locator('img').evaluate(img=>img.decode())
  assert.equal(await page.locator('#universalVariants:visible').count(),0,'Unmatched reference definitions must not show a zero-variant banner')
  await shot('xl6009-search')
  await page.getByText('Supplier references and online discovery',{exact:true}).click()
  assert.equal(await page.locator('#lookup').isVisible(),true)
  await page.getByText('Supplier references and online discovery',{exact:true}).click()
  await choose('XL6009');await page.locator('#fit').click();await shot('xl6009-placement')
  await choose('ESP32-S3');await page.locator('#fit').click();await shot('selected-controller')
  await go('Code');await page.locator('#sketch').waitFor();await shot('firmware-studio')
  await go('Review');await page.locator('#scanProject').click();await shot('circuitguard-findings')
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'local HTTP',placed,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
