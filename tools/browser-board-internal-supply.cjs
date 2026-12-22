const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary))
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('Adafruit BME280')
  const id=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit BME280').find(p=>p.libraryElectricalEvidence?.boardPowerPath?.regulator)?.id)
  assert.ok(id);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  await page.locator('#fit').click();if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async (i,label)=>{
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },{i,label});assert.ok(point);await page.mouse.click(point.x,point.y)
  }
  // A second board provides physical endpoints for the output and return.
  await page.locator('#studioAdd').click();await page.locator('#filter').fill('Adafruit VL53L0X')
  const second=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit VL53L0X').find(p=>p.libraryElectricalEvidence?.boardPowerPath?.regulator)?.id)
  assert.ok(second);await page.locator('[data-profile-id="'+second+'"]:visible').first().click()
  await page.locator('#fit').click();if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await pin(0,'3.3V');await pin(1,'2.8V');await pin(0,'GND');await pin(1,'GND')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  await stress.getByLabel('3.3V operating voltage (V)',{exact:true}).first().fill('3.7')
  await stress.getByLabel('GND operating voltage (V)',{exact:true}).first().fill('0')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  const finding=page.locator('#findings').getByText('The declared regulator output is outside an internal device supply range.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/board-internal-supply';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages.connector7?.volts),3.7)
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({declaredOutputFinding:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
