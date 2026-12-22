const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const cases={
 pcf:{name:'Adafruit PCF8523 STEMMA QT',variant:'adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1',
  signal:'SCL',supply:'VCC',pin:'connector39',railShort:true},
 mux:{name:'Adafruit TCA9548A',variant:'adafruit_6220ddee62398d885fd79aedffc82196_1',
  signal:'INPUTSCL',supply:'VCC',pin:'connector19',railShort:true},
 aht:{name:'Adafruit AHT20 Temperature and Humidity Sensor',variant:'adafruit_873096366da6049bbe1203fd0a4ee811_1',
  signal:'SCL',supply:'VCC',pin:'connector27',railShort:true},
 dac:{name:'Adafruit MCP4725 Breakout Board - 12-Bit DAC',variant:'adafruit_e6170f79b5327d9a7ed4b993bd01d983_1',
  signal:'SCL',supply:'VDD',pin:'connector11',over:5,direct:true},
 sht31:{name:'Adafruit SHT31-D Sensirion Temperature/Humidity Sensor',variant:'adafruit_42d5b33c5bec07b4d095001feeca45a1_7',
  signal:'SCL',supply:'VIN',pin:'connector6',over:5,direct:true},
 mcp9808:{name:'MCP9808 High Accuracy I2C Temperature Sensor',variant:'adafruit_409e1e9f913c9d15a531c472d9dd409e_1',
  signal:'SCL',supply:'VDD',pin:'connector19',over:5,direct:true},
 rtc:{name:'Adafruit DS3231 STEMMA QT',variant:'adafruit_700d5a4a02a3a52cece25300cec6ed45_1',
  signal:'SCL',supply:'VCC',pin:'connector43',over:7},
 light:{name:'Adafruit TSL2561',variant:'adafruit_cc5b3ba21102141e0b29d49141454cc8_1',
  signal:'INT',supply:'VIN',pin:'connector10',over:5}
}
async function run(key,c){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 delete require.cache[require.resolve('../server')]
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const [name,variant] of [[c.name,c.variant],['Adafruit BME280','adafruit_136a07ae8aaf30250653a8807cd44496_1']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(name)
   const id=await page.evaluate(({name,variant})=>window.CircuitMindPhysicalLibrary.search(name).find(p=>p.variant===variant&&p.libraryElectricalEvidence?.boardPowerPath)?.id,{name,variant})
   assert.ok(id,name+' must have a traced profile');await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const p=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const q=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:q.x,y:q.y}
   },{i,label});assert.ok(p,label);await page.mouse.click(p.x,p.y)
  }
  for(const [a,b] of [[c.signal,'SCK/SCL'],[c.supply,'3.3V'],['GND','GND']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
  if(c.railShort){
   await pin(0,c.supply);await pin(0,'GND')
   await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===4)
   await page.locator('#nav [data-go="Review"]').click()
   const finding=page.locator('#findings').getByText('Separate documented board power rails are shorted together.',{exact:false}).first()
   await finding.waitFor({state:'visible'})
   const out='competition/verification/visual-usability/'+key+'-traced';fs.mkdirSync(out,{recursive:true})
   await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/finding.png'})
   await page.evaluate(()=>document.getElementById('undo').click())
   await finding.waitFor({state:'hidden'})
   await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),3)
   assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({variant:c.variant,physicalWires:3,railShortDetected:true,undo:true,persisted:true,errors},null,2)+'\n')
   return
  }
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(e=>e.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(e=>e.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,v] of [[c.signal,c.over],[c.supply,3.3],['GND',0]])
   await stress.getByLabel(label+' operating voltage (V)',{exact:true}).first().fill(String(v))
  const save=()=>stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await save()
  const finding=page.locator('#findings').getByText(c.direct?'A direct board signal exceeds the internal device interface absolute limit.':'Board pin voltage exceeds the documented absolute limit.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out='competition/verification/visual-usability/'+key+'-traced';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/finding.png'})
  await stress.getByLabel(c.signal+' operating voltage (V)',{exact:true}).first().fill('3.3');await save()
  await finding.waitFor({state:'hidden'});await page.reload()
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(id=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages[id].volts,c.pin),3.3)
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({variant:c.variant,physicalWires:3,faultDetected:true,corrected:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
;(async()=>{const selected=process.argv[2]
 if(selected&&!Object.hasOwn(cases,selected))throw Error('Unknown case')
 for(const [key,c] of Object.entries(cases))if(!selected||selected===key)await run(key,c)
})().catch(e=>{console.error(e);process.exitCode=1})
