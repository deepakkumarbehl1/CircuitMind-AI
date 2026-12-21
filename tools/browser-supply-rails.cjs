// Exercise the production inspector, physical wiring and CircuitGuard.
const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise(ok=>reservation.listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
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
  async function place(query,documented=false){
   const p=await page.evaluate(({query,documented})=>{
    const lib=window.CircuitMindPhysicalLibrary
    return lib.search(query).find(p=>documented?!!p.libraryElectricalEvidence:p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.asset)
   },{query,documented})
   assert.ok(p,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   return p
  }
  const driver=await place('Adafruit A4988',true)
  for(let i=0;i<3;i++)await place('Resistor')
  await page.locator('#fit').click()
  async function clickPin(i,label){
   const point=await page.evaluate(({i,label})=>{
    const p=window.CircuitMindStudio.getCircuit().loads[i].definition.pads.find(p=>p.id===label||p.label===label)
    const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
    const v=new DOMPoint(p.x,p.y).matrixTransform(group.getScreenCTM())
    return {x:v.x,y:v.y}
   },{i,label})
   await page.mouse.click(point.x,point.y)
  }
  const loads=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads)
  for(const [index,label] of ['VDD','VMOTOR','GND'].entries()){
   await clickPin(0,label);await clickPin(index+1,loads[index+1].definition.pads[0].id)
  }
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),3)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const evidence=page.locator('#studioSelectedEvidence')
  if(!(await evidence.evaluate(el=>el.open)))await evidence.locator('summary').click()
  assert.match(await evidence.innerText(),/VDD: 3.3–5 V/)
  assert.match(await evidence.innerText(),/VMOTOR: 8–35 V/)
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('#reviewAdvanced')
  if(!(await advanced.evaluate(el=>el.open)))await advanced.locator('summary').first().click()
  const editor=page.locator('#stressInspector details').first()
  await editor.locator('summary').first().click()
  await page.getByLabel('Common voltage reference identifier',{exact:true}).fill('bench')
  await page.getByLabel('VDD operating voltage (V)',{exact:true}).fill('3.3')
  await page.getByLabel('VMOTOR operating voltage (V)',{exact:true}).fill('36')
  await page.getByLabel('GND operating voltage (V)',{exact:true}).first().fill('0')
  await page.getByRole('button',{name:'Save electrical inputs'}).click()
  const finding=()=>page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating)
  assert.equal(Object.keys((await finding()).terminalVoltages).length,3)
  const warning=page.locator('details.warning-item').filter({hasText:'Supply is outside the documented operating range of 8–35 V.'}).first()
  const parents=await warning.evaluate(el=>{const out=[];for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')out.push({id:p.id,open:p.open});return out})
  for(const parent of parents.reverse())if(!parent.open&&parent.id)await page.locator('#'+parent.id+' > summary').click()
  if(!(await warning.evaluate(el=>el.open)))await warning.locator('summary').first().click()
  await warning.getByText('Supply is outside the documented operating range of 8–35 V.',{exact:true}).waitFor()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/rail-evidence'
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/rail-finding.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal((await finding()).reference,'bench')
  await page.locator('#nav [data-go="Architect"]').click()
  const eeprom=await place('Adafruit 24LC32',true)
  const memoryPanel=page.locator('#studioSelectedEvidence')
  if(!(await memoryPanel.evaluate(el=>el.open)))await memoryPanel.locator('summary').click()
  assert.match(await memoryPanel.innerText(),/Operating voltage: 3–5 V/)
  assert.equal(await memoryPanel.locator('a').getAttribute('href'),eeprom.libraryElectricalEvidence.source)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/browser.json',JSON.stringify({variant:driver.variant,eepromVariant:eeprom.variant,
   wires:3,logicV:3.3,motorV:36,groundV:0,persisted:true,errors},null,2)+'\n')
  console.log('Verified separate supply rails through Studio wiring and CircuitGuard')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
