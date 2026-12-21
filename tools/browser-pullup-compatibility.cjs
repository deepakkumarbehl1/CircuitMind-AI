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
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const studio=()=>page.locator('#nav [data-go="Architect"]').click()
  const review=()=>page.locator('#nav [data-go="Review"]').click()
  await studio();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const [query,kind] of [['BME280','onboardPullups'],['Adafruit ESP32-S3 Reverse TFT Feather','digitalInputGuidance']]){
   const id=await page.evaluate(({query,kind})=>window.CircuitMindPhysicalLibrary.search(query).find(p=>p.libraryElectricalEvidence?.[kind])?.id,{query,kind})
   assert.ok(id,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,label)=>{
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:p.x,y:p.y}
   },{i,label})
   assert.ok(point,'Missing '+label);await page.mouse.click(point.x,point.y)
  }
  await pin(0,'SDI/SDA');await pin(1,'SDA');await pin(0,'GND');await pin(1,'GND')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  const select=async i=>{
   if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
   await page.locator('#pick').selectOption(String(i))
  }
  const openStress=async()=>{
   const advanced=page.locator('.review-advanced')
   if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
   const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
   if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
   return stress
  }
  const set=async(label,volts)=>{
   const stress=await openStress()
   await stress.getByLabel('Common voltage reference identifier').fill('bench')
   await stress.getByLabel(label,{exact:true}).first().fill(String(volts))
   await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  }
  await select(0);await review();await set('VIN operating voltage (V)',5);await set('GND operating voltage (V)',0)
  await studio();await select(1);await review();await set('3.3V operating voltage (V)',3.3)
  const messages=page.locator('#findings').getByText('The documented bus pull-ups can raise this input above its digital high-voltage guidance.',{exact:false})
  const message=messages.first()
  await message.waitFor({state:'visible'})
  assert.equal(await messages.count(),1,'One physical bus input should produce one review')
  const finding=message.locator('..'),calculation=finding.locator('.finding-calculation')
  await calculation.locator('summary').click()
  assert.match(await calculation.innerText(),/High Volts\s+5/)
  assert.ok(await finding.getByRole('link',{name:'Manufacturer or specification source ↗'}).isVisible())
  await finding.scrollIntoViewIfNeeded()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/pullup-compatibility';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/review.png'})
  await studio();await select(0);await review();await set('VIN operating voltage (V)',3.3)
  await page.waitForFunction(()=>!document.querySelector('#findings')?.textContent.includes('The documented bus pull-ups can raise this input above its digital high-voltage guidance.'))
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.equal(await page.evaluate(()=>Object.values(window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages).some(v=>v.volts===3.3)),true)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:2,unsafeRailReview:true,correctedRailResolves:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
