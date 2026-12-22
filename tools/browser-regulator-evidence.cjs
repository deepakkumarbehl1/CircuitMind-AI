const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary))
  for(const query of ['Adafruit BME280','Adafruit VL53L0X']){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   const variant=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence?.boardPowerPath?.regulator)?.id,query)
   assert.ok(variant);await page.locator('[data-profile-id="'+variant+'"]:visible').first().click()
  }
  await page.locator('#fit').click();if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,label)=>{
   const p=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },{i,label});assert.ok(p,'Missing '+label);await page.mouse.click(p.x,p.y)
  }
  for(const [a,b] of [['VIN','VIN'],['3.3V','2.8V'],['GND','GND']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,value] of [['VIN','5'],['3.3V','3.3'],['GND','0']])await stress.getByLabel(label+' operating voltage (V)',{exact:true}).first().fill(value)
  await stress.getByText('Optional regulator operating estimates',{exact:true}).click()
  for(const [label,value] of [['Total regulator output current (A)','0.15'],['Regulator ground current (A)','0.003'],
   ['External load on board output (A)','0.11'],
   ['Effective regulator thermal resistance (°C/W)','235'],['Regulator thermal model conditions','Reference footprint estimate'],['Ambient C (operating input)','70']])
   await stress.getByLabel(label,{exact:true}).fill(value)
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  const finding=page.locator('#findings').getByText('Estimated regulator junction temperature exceeds its rating.',{exact:false}).first()
  const boardFinding=page.locator('#findings').getByText('Declared external load exceeds the board output guidance.',{exact:false}).first()
  await finding.waitFor({state:'visible'});await boardFinding.waitFor({state:'visible'})
  await stress.getByText('Optional regulator operating estimates',{exact:true}).click()
  await stress.getByLabel('External load on board output (A)',{exact:true}).fill('0.1')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await boardFinding.waitFor({state:'hidden'});await finding.waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/regulator-evidence'
  fs.mkdirSync(out,{recursive:true});await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.regulatorOutputCurrentA),.15)
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.boardExternalOutputCurrentA),.1)
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:3,thermalFinding:true,boardOutputLimitAndIsolation:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
