// Check the existing P4 board illustration and its documented header labels.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('ESP32-P4');const card=page.locator('[data-profile-id="p4@1"]:visible');await card.waitFor()
  assert.match(await card.innerText(),/physical pin positions unverified/)
  const out='competition/verification/visual-usability/registry-followup';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/p4-board-search.png'});await card.click();await page.locator('#fit').click()
  assert.match(await page.locator('#studioSelectedPins').innerText(),/physical pin positions unverified/)
  await page.locator('#studioSelectedCard details summary').first().click()
  const labels=await page.locator('#studioPinList strong').allTextContents();assert.equal(labels.length,40)
  for(const label of ['GND','NC(1)','NC(0)','NC(45)'])assert.ok(labels.includes(label))
  await page.screenshot({path:out+'/p4-board-placement.png'});assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/p4-board.json',JSON.stringify({board:'ESP32-P4-Function-EV-Board v1.5.2',header:'J1',labels:labels.length,geometry:'Illustrative; physical positions unverified',source:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html',errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
