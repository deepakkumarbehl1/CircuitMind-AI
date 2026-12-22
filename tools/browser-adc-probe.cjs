const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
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
  const model=process.env.CIRCUITMIND_ADC_MODEL==='ADS1015'?'ADS1015':'ADS1115'
  const query=model==='ADS1015'?'Adafruit ADS1015 12Bit I2C ADC':'Adafruit ADS1115 16Bit I2C ADC'
  const p=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence),query)
  assert.ok(p)
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill(p.name)
  await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  await page.locator('#studioComponentPreview image[data-artwork-loaded="true"]').waitFor()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||('competition/verification/visual-usability/production-followup/'+(model==='ADS1015'?'ads1015-probe':'adc-probe'))
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/adc-preview.png'})
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#virtualSupplyLab summary').click()
  await page.getByRole('button',{name:'Add virtual supply'}).click()
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===2)
  const resistor=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Resistor').find(p=>/^resistor$/i.test(p.name)&&p.pads.length===2&&p.asset&&p.pads.every(a=>!a.locked)))
  assert.ok(resistor)
  async function place(id,query){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  for(let i=0;i<2;i++){
   await place(resistor.id,resistor.variant)
   await page.locator('#studioComponentPreview image[data-artwork-loaded="true"]').waitFor()
   const editor=page.locator('#idealModelEditor')
   if(!(await editor.evaluate(el=>el.open)))await editor.locator('summary').click()
   await page.locator('#idealPassiveKind').selectOption('resistor')
   await page.locator('#idealPassiveValue').fill('1000')
   await page.locator('#idealModelSave').click()
   await page.getByText('Model saved.',{exact:true}).waitFor()
  }
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('ESP32-C3-DevKitM-1')
  await page.locator('#parts .physical-card:visible').filter({hasText:'ESP32-C3-DevKitM-1'}).first().click()
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===5)
  await page.locator('#fit').click()
  const pin=async(i,label)=>{
   const q=await page.evaluate(({i,label})=>{
    const p=window.CircuitMindStudio.getCircuit().loads[i].definition.pads.find(a=>a.label===label||a.id===label)
    const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
    const v=new DOMPoint(p.x,p.y).matrixTransform(group.getScreenCTM());return {x:v.x,y:v.y}
   },{i,label})
   await page.mouse.click(q.x,q.y)
  }
  const pads=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.slice(2,4).map(l=>l.definition.pads.map(p=>p.id)))
  for(const [a,b] of [[[0,'VDD'],[1,'positive']],[[0,'GND'],[1,'negative']],[[1,'positive'],[2,pads[0][0]]],[[2,pads[0][1]],[3,pads[1][0]]],
   [[3,pads[1][0]],[0,'AIN0']],[[3,pads[1][1]],[1,'negative']],[[0,'SDA'],[4,'J1.4']],[[0,'SCL'],[4,'J1.5']]]){
   await pin(...a);await pin(...b)
  }
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),8)
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#adcProbeLab summary').click()
  await page.locator('#adcProbeRun').click()
  const normal=model==='ADS1015'?'0x6720 · 1650 counts':'0x6720 · 26400 counts'
  await page.locator('#adcProbeResult').getByText(normal).waitFor()
  if(model==='ADS1015')assert.match(await page.locator('#adcProbeRate option:checked').innerText(),/1600/)
  const first=await page.locator('#adcProbeResult').innerText()
  await page.locator('#adcProbeGain').selectOption('3')
  await page.locator('#adcProbeRun').click()
  await page.locator('#adcProbeResult').getByText(model==='ADS1015'?'0x7FF0 · 2047 counts':'0x7FFF · 32767 counts').waitFor()
  assert.match(await page.locator('#adcProbeResult').innerText(),/saturation/)
  await page.locator('#adcProbeGain').selectOption('2')
  await page.locator('#adcProbeRun').click()
  await page.locator('#adcProbeResult').getByText(normal).waitFor()
  await page.screenshot({path:out+'/conversion.png'})
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].adcTest)
  assert.deepEqual(saved,{channel:0,gain:2,rate:4});assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'production loopback HTTP',wiredConnections:8,
   result:first,changedGainSaturation:true,persistenceVerified:true,fixture:'Virtual supply, two physical library resistors with user-declared ideal values, and C3 board',errors},null,2)+'\n')
  console.log(model+' wired conversion, saturation and persistence verified')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
