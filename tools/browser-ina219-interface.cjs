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
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const name of ['Adafruit INA219','Adafruit BME280']){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(name)
   const id=await page.evaluate(name=>window.CircuitMindPhysicalLibrary.search(name).find(p=>(p.variant==='adafruit_b21ee4c5056f980ff4c35523d2cbe416_1' || (name.includes('BME280') && p.libraryElectricalEvidence?.boardPowerPath?.regulator)))?.id,name)
   assert.ok(id);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,label)=>{
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },{i,label});assert.ok(point);await page.mouse.click(point.x,point.y)
  }
  for(const [a,b] of [['SCL','SCK/SCL'],['VCC','3.3V'],['GND','GND']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,v] of [['SCL',5],['VCC',3.3],['GND',0]])
   await stress.getByLabel(label+' operating voltage (V)',{exact:true}).first().fill(String(v))
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  const finding=page.locator('#findings').getByText('A direct board signal exceeds the internal device interface absolute limit.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/ina219-interface';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/finding.png'})
  await stress.getByLabel('SCL operating voltage (V)',{exact:true}).first().fill('3.3')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await finding.waitFor({state:'hidden'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages.connector29.volts),3.3)
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:3,faultDetected:true,corrected:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

