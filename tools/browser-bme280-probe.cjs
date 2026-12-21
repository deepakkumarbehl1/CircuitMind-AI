const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/bme280-probe'
 fs.mkdirSync(out,{recursive:true});let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const parts=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary
   const sensor=lib.search('Adafruit BME280').find(p=>window.CircuitMindModuleEvidence.evidenceFor(p))
   const board=lib.search('ESP32-S3',{limit:100}).find(p=>p.name==='Adafruit ESP32-S3 Reverse TFT Feather')
   return [sensor,board].map(p=>p&&({id:p.id,name:p.name}))
  })
  assert.ok(parts.every(Boolean),'Supported sensor and controller must be available')
  for(const p of parts){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.name);await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  }
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#virtualSupplyLab summary').click()
  await page.getByRole('button',{name:'Add virtual supply'}).click()
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===3)
  await page.locator('#nav [data-go="Architect"]').click();await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function click(i,label){
   const pt=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
    const j=pads.findIndex(p=>p.label===label||p.id===label),el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:v.x,y:v.y}
   },{i,label})
   assert.ok(pt,'Missing pin '+i+' '+label);await page.mouse.click(pt.x,pt.y)
  }
  for(const [a,b] of [[[0,'VIN'],[2,'positive']],[[0,'GND'],[2,'negative']],[[0,'SDI/SDA'],[1,'D5']],[[0,'SCK/SCL'],[1,'D6']]]){
   await click(...a);await click(...b)
  }
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===4)
  await page.screenshot({path:out+'/wired.png'})
  await page.locator('#nav [data-go="Simulate"]').click();await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#bmeProbeLab summary').click();await page.locator('#bmeProbeRun').click()
  await page.locator('#bmeProbeResult strong').waitFor()
  const initial=await page.locator('#bmeProbeResult').innerText()
  assert.match(initial,/25.08 °C/);assert.match(initial,/0x60/);assert.match(initial,/0x77/)
  await page.locator('#bmeProbeTemp').fill('510000');await page.locator('#bmeProbeRun').click()
  await page.locator('#bmeProbeResult strong').waitFor()
  const changed=await page.locator('#bmeProbeResult').innerText();assert.notEqual(changed,initial)
  await page.screenshot({path:out+'/conversion.png'})
  await page.locator('#bmeProbeResult').screenshot({path:out+'/reading.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].bmeTest)
  assert.equal(saved.temperature,510000)
  await page.locator('#nav [data-go="Simulate"]').click();await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#bmeProbeLab summary').click()
  await page.waitForFunction(()=>document.getElementById('bmeProbeTemp').value==='510000')
  assert.equal(await page.locator('#bmeProbeTemp').inputValue(),'510000')
  await page.locator('#bmeProbeRun').click();await page.locator('#bmeProbeResult strong').waitFor()
  assert.equal(await page.locator('#bmeProbeResult').innerText(),changed)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({parts,initial,changed,saved,mouseWires:4,errors,scope:'Ideal I²C register probe with synthetic calibration; no timing, noise, pull-ups or firmware emulation.'},null,2)+'\n')
  console.log('BME280 wired register probe and persistence passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
