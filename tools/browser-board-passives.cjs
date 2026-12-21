// Real mouse wiring and simulation through the production Studio.
// Only the ideal test supply is injected as a fixture.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const models=require('../board-passive-models'),out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/production-followup/board-passives'
 const cases={
  'Adafruit BME280':{targets:['5.0V','GND','SCK/SCL_5V'],element:'R7',current:0.0005,voltage:5},
  'Adafruit VL53L0X Time of Flight Distance Sensor':{targets:['VIN','GND','SDA'],element:'R3',current:0.0005,voltage:5},
  'Adafruit ADS1115 16Bit I2C ADC':{targets:['N$1','N$2'],element:'C2',current:0,voltage:5},
  'Adafruit ESP32-S3 Reverse TFT Feather':{targets:['3.3V','GND','RESET'],element:'R1',current:0.00033,voltage:3.3}
 }
 fs.mkdirSync(out,{recursive:true});const results=[];let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(let i=0;i<models.length;i++){
   const model=models[i],page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
   const scenario=cases[model.name];assert.ok(scenario,'Add a documented browser scenario for '+model.name)
   page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST)
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const part=await page.evaluate(variant=>{
     const p=window.CircuitMindPhysicalLibrary.profiles.find(p=>p.variant===variant&&window.CircuitMindBoardPassiveLookup.find(p))
     return p&&{id:p.id,name:p.name}
    },model.variant)
    assert.ok(part,'Exact documented board must be available')
    if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
    await page.locator('#filter').fill(model.variant)
    await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
    const details=page.locator('#studioSelectedCard details').first()
    if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
    await page.locator('#studioBoardPassiveNote:visible').waitFor()
    assert.match(await page.locator('#studioBoardPassiveNote').innerText(),/Active circuitry remains unmodeled/)
    await page.evaluate(voltage=>window.eval(`d.loads.push({name:'Ideal test supply',x:650,y:320,angle:0,simulation:{model:'voltage-source',voltageV:${voltage}},definition:{name:'Ideal test supply',asset:'/test-fixture.svg',art:'symbol',w:90,h:60,pads:[{id:'p',number:'+',label:'OUT',x:0,y:30,kind:'power'},{id:'n',number:'−',label:'GND',x:90,y:30,kind:'ground'}]}});draw()`),scenario.voltage)
    await page.locator('#fit').click()
    const targets=scenario.targets
    const click=async(load,pad)=>{
     const idx=await page.evaluate(({load,pad})=>window.CircuitMindStudio.getCircuit().loads[load].definition.pads.findIndex(p=>p.id===pad),{load,pad})
     assert.ok(idx>=0)
     const box=await page.locator('#map [data-node="'+load+'"][data-pad="'+idx+'"]').boundingBox()
     assert.ok(box);await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
    }
    const pin=net=>model.pins.find(p=>p.net===net).id
    for(const [net,terminal] of targets.map((n,j)=>[n,j===0?'p':'n'])){
     await click(1,terminal);await click(0,pin(net))
    }
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length)
    assert.equal(wires,targets.length)
    await page.locator('#nav [data-go="Simulate"]').click()
    await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
    await page.waitForFunction(()=>!!window.CircuitMindVirtualLab)
    await page.getByRole('button',{name:'Run simulation',exact:true}).click()
    await page.waitForFunction(()=>document.getElementById('simulationStatus').textContent.includes('Partial simulation'))
    const result=await page.evaluate(()=>window.CircuitMindVirtualLab.result())
    assert.equal(result.ok,true);assert.equal(result.netlist.status,'partial')
    assert.ok(result.netlist.unsupportedLoads[0].modeledPassives>0)
    const element=result.netlist.elements.find(e=>e.name.endsWith(scenario.element))
    assert.ok(element)
    const current=result.branches[element.id].currentA
    assert.ok(Math.abs(Math.abs(current)-scenario.current)<1e-10)
    assert.deepEqual(errors,[])
    const screenshot='board-'+i+'.png';await page.screenshot({path:out+'/'+screenshot})
    results.push({variant:model.variant,wires,modeledPassives:result.netlist.unsupportedLoads[0].modeledPassives,
     checkedElement:element.name,currentA:current,status:result.netlist.status,screenshot})
   }finally{await page.close()}
  }
  fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'real loopback HTTP, production UI and mouse wiring',
   limitation:'Ideal test supply is injected. Active board circuitry and unmapped passives are not simulated.',results},null,2)+'\n')
  console.log(JSON.stringify(results))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
