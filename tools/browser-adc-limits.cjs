// Verify source-backed, rail-relative ADC findings in the production UI.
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
  async function place(query,documented){
   const id=await page.evaluate(({query,documented})=>window.CircuitMindPhysicalLibrary.search(query)
    .find(p=>documented?!!p.libraryElectricalEvidence:p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.asset)?.id,{query,documented})
   assert.ok(id,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await place('ADS1115',true)
  for(let i=0;i<4;i++)await place('Resistor',false)
  await page.locator('#fit').click()
  const loads=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads)
  async function clickPin(i,pin){
   const p=await page.evaluate(({i,pin})=>{
    const pad=window.CircuitMindStudio.getCircuit().loads[i].definition.pads.find(p=>p.id===pin||p.label===pin)
    const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
    const v=new DOMPoint(pad.x,pad.y).matrixTransform(group.getScreenCTM());return {x:v.x,y:v.y}
   },{i,pin})
   await page.mouse.click(p.x,p.y)
  }
  for(const [i,label] of ['VDD','GND','AIN0','AIN1'].entries()){
   await clickPin(0,label);await clickPin(i+1,loads[i+1].definition.pads[0].id)
  }
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),4)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const evidence=page.locator('#studioSelectedEvidence')
  if(!(await evidence.evaluate(el=>el.open)))await evidence.locator('summary').click()
  assert.match(await evidence.innerText(),/ADC input operating/)
  assert.match(await evidence.getByRole('link',{name:'ADC input operating source ↗'}).getAttribute('href'),/ti\.com/)
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('#reviewAdvanced')
  if(!(await advanced.evaluate(el=>el.open)))await advanced.locator('summary').first().click()
  await page.locator('#stressInspector details').first().locator('summary').first().click()
  const fill=async(label,value)=>page.getByLabel(label+' operating voltage (V)',{exact:true}).fill(String(value))
  await page.getByLabel('Common voltage reference identifier',{exact:true}).fill('bench')
  await fill('VDD',3.3);await fill('GND',0);await fill('AIN0',5);await fill('AIN1',4)
  await page.getByRole('button',{name:'Save electrical inputs'}).click()
  const messages=()=>page.evaluate(()=>window.inspectElectricalSafety&&window.CircuitMindStudio.getCircuit().loads[0].electricalEvidence.adcInputs.pinIds.length)
  assert.equal(await messages(),4)
  const warning=page.locator('details.warning-item').filter({hasText:'ADC input exceeds the documented absolute voltage limits.'}).first()
  const reveal=async()=>{
   const parents=await warning.evaluate(el=>{const out=[];for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')out.push({id:p.id,open:p.open});return out})
   for(const parent of parents.reverse())if(!parent.open&&parent.id)await page.locator('#'+parent.id+' > summary').click()
   if(!(await warning.evaluate(el=>el.open)))await warning.locator('summary').first().click()
   await warning.getByText('ADC input exceeds the documented absolute voltage limits.',{exact:true}).waitFor()
  }
  await reveal()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/adc-limits'
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/adc-limits.png'})
  await fill('AIN0',2);await page.getByRole('button',{name:'Save electrical inputs'}).click()
  await reveal() // AIN1 remains unsafe.
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>Object.keys(window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages).length),4)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:4,channels:4,overvoltage:true,unrelatedFaultPreserved:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
