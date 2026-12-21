// Exercise the opt-in footprint library through the production Studio.
const assert=require('node:assert/strict'),fs=require('node:fs'),net=require('node:net')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port
 await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 const errors=[],report={transport:'real loopback HTTP',checks:{},errors}
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  page.setDefaultTimeout(30000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST+'/')
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  const open=async()=>{if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()}
  await open()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const query='R_0603_1608Metric'
  const profile=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q,{templatesOnly:true,limit:20})
   .find(p=>p.profileKind==='footprint-template'&&p.pads.length===2),query)
  assert.ok(profile)
  await page.locator('#filter').fill(query)
  await page.waitForFunction(()=>!document.querySelector('#parts [data-profile-id]')||![...document.querySelectorAll('#parts [data-profile-id]')].some(el=>el.textContent.includes('Footprint template')))
  await page.locator('#includeFootprintTemplates').check()
  const card=page.locator('[data-profile-id="'+profile.id+'"]:visible')
  await card.waitFor()
  assert.match(await card.innerText(),/Footprint template/)
  assert.match(await card.innerText(),/no device pin functions/)
  await card.click()
  await open()
  const second=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('C_0603_1608Metric',{templatesOnly:true,limit:20})
   .find(p=>p.pads.length===2))
  assert.ok(second)
  await page.locator('#filter').fill('C_0603_1608Metric')
  await page.locator('[data-profile-id="'+second.id+'"]:visible').click()
  await page.locator('#fit').click()
  const clickPin=async(node,pad)=>{
   const hit=page.locator('#map [data-node="'+node+'"][data-pad="'+pad+'"]')
   const box=await hit.boundingBox()
   assert.ok(box)
   await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
  }
  await clickPin(0,0);await clickPin(1,0)
  await page.locator('#map [data-wire]').first().waitFor()
  const before=await page.evaluate(()=>{const c=window.CircuitMindStudio.getCircuit();return {loads:c.loads.length,wires:c.wires.length}})
  assert.equal(before.loads,2);assert.ok(before.wires>0)
  await page.reload()
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>window.CircuitMindStudio?.getCircuit().loads.length===2)
  const after=await page.evaluate(()=>{const c=window.CircuitMindStudio.getCircuit();return {loads:c.loads.length,wires:c.wires.length}})
  assert.deepEqual(after,before)
  assert.deepEqual(errors,[])
  report.checks={excludedByDefault:true,explicitOptIn:true,templateLabel:true,placed:2,mouseWiring:true,reloaded:true}
 }finally{
  fs.mkdirSync('.review/footprint-browser',{recursive:true})
  fs.writeFileSync('.review/footprint-browser/report.json',JSON.stringify(report,null,2)+'\n')
  await browser?.close()
  await new Promise(ok=>server.close(ok))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
