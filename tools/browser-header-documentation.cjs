const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/header-documentation'
 fs.mkdirSync(out,{recursive:true});let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('ESP32-P4')
  await page.locator('[data-profile-id="p4@1"]:visible').click();await page.locator('#fit').click()
  const labelBounds=await page.evaluate(()=>{
   const map=document.getElementById('map').getBoundingClientRect()
   return [...document.querySelectorAll('#map .terminal-label')].map(el=>{
    const r=el.getBoundingClientRect()
    return {text:el.textContent,inside:r.left>=map.left-1&&r.right<=map.right+1&&r.top>=map.top-1&&r.bottom<=map.bottom+1}
   })
  })
  assert.equal(labelBounds.length,40)
  assert.deepEqual(labelBounds.filter(x=>!x.inside),[],'Fit All must include pin label rails')
  const link=page.locator('#studioHeaderSource');await link.waitFor()
  assert.match(await link.innerText(),/40\/40 header functions match manufacturer guide/)
  assert.match(await link.getAttribute('href'),/docs\.espressif\.com/)
  assert.match(await page.locator('#studioSelectedPins').innerText(),/physical pin positions unverified/)
  const details=page.locator('#studioSelectedCard details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
  const pins=page.locator('#studioPinList li')
  assert.equal(await pins.count(),40)
  assert.equal(await pins.filter({hasText:'Function matches manufacturer guide'}).count(),40)
  assert.equal(await pins.filter({has:page.getByRole('button',{name:'Wire from pin'})}).count(),40)
  assert.equal(await page.locator('#studioPinList li[data-pin-id="J1.22"] button').last().isDisabled(),true)
  assert.equal(await page.locator('#studioPinList li[data-pin-id="J1.40"] button').last().isDisabled(),true)
  assert.equal(await pins.filter({has:page.locator('strong',{hasText:/^GND$/})}).count(),8)
  await page.screenshot({path:out+'/inspector.png'})
  await page.locator('#studioFullPinMap').click()
  const dialog=page.locator('dialog.physical-pin-map');await dialog.waitFor()
  assert.match(await dialog.innerText(),/40\/40 header functions match the manufacturer guide/)
  assert.equal(await dialog.locator('.pin-map-entry').count(),40)
  await page.screenshot({path:out+'/pin-map.png'});await dialog.getByRole('button',{name:'Close'}).click()
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({board:'ESP32-P4-Function-EV-Board v1.5.2',matched:40,grounds:8,locked:5,visibleLabels:labelBounds.length,clippedLabels:0,positions:'Illustrative, unverified',source:await link.getAttribute('href'),errors},null,2)+'\n')
  console.log('Manufacturer header functions and limitations verified in Studio')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
