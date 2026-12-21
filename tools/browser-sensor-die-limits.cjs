const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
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
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  async function place(query){
   const id=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q)
    .find(p=>p.libraryElectricalEvidence)?.id,query)
   assert.ok(id,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await place('BME280');await place('VL53L0X')
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const p=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
    const j=pads.findIndex(p=>p.label.toUpperCase()===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:v.x,y:v.y}
   },{i,label})
   assert.ok(p,'Missing '+label);await page.mouse.click(p.x,p.y)
  }
  await pin(0,'GND');await pin(1,'GND')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===1)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const evidence=page.locator('#studioSelectedEvidence')
  if(!(await evidence.evaluate(el=>el.open)))await evidence.locator('summary').click()
  assert.match(await evidence.getByRole('link',{name:'Die I/O supply source ↗'}).getAttribute('href'),/bosch-sensortec/)
  assert.match(await evidence.getByRole('link',{name:'Onboard pullups source ↗'}).getAttribute('href'),/Adafruit-BME280-Breakout-PCB/)
  assert.match(await evidence.innerText(),/R7 10000 Ω/)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/sensor-die-limits'
  if(await page.locator('#pick').isVisible())await page.getByText('Edit tools',{exact:true}).click()
  await evidence.getByText(/Onboard pullups:.*R7 10000 Ω/).scrollIntoViewIfNeeded()
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/onboard-pullups.png'})
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('1')
  assert.match(await evidence.getByRole('link',{name:'Die supply absolute source ↗'}).getAttribute('href'),/st\.com/)
  await evidence.getByText('Board signal guidance · 2 entries').click()
  assert.match(await evidence.innerText(),/Shutdown accepts 3–5 V logic/)
  assert.match(await evidence.innerText(),/Data-ready output uses 2.8 V logic/)
  assert.match(await evidence.getByRole('link',{name:'Manufacturer guide ↗'}).getAttribute('href'),/adafruit-vl53l0x/)
  await page.screenshot({path:out+'/studio.png'})
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await pin(0,'VIN');await pin(1,'XSHUT')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced')
  if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector')
  await stress.getByText('Component ratings and operating conditions').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  await stress.getByLabel('XSHUT operating voltage (V)').fill('5.1')
  await stress.getByLabel('GND operating voltage (V)').fill('0')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await page.locator('#scanProject').click()
  await page.locator('#scanDialog form button').click()
  const message=page.locator('#findings').getByText('Input is outside the manufacturer’s documented high-level guidance.',{exact:false})
  await message.waitFor({state:'visible'})
  await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({modules:['BME280','VL53L0X'],sourceLinks:true,shutdownGuidance:true,dataReadyGuidance:true,physicalWires:2,signalReview:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
