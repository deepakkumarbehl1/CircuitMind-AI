const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const cases={ '1N5817':'physical:14349dea0a8d03c8b0cc','1N5819':'physical:74ffcd61e9d82aaaffd9' }
async function run(name,id){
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
  for(const [query,profile] of [[name,id],['Adafruit BME280',null]]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   const selected=profile||await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit BME280').find(p=>p.variant==='adafruit_136a07ae8aaf30250653a8807cd44496_1')?.id)
   assert.ok(selected);await page.locator('[data-profile-id="'+selected+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const q=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:q.x,y:q.y}
   },{i,label});assert.ok(point,label);await page.mouse.click(point.x,point.y)
  }
  for(const [a,b] of [['Anode','GND'],['Cathode','3.3V']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(e=>e.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(e=>e.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,value] of [['Cathode',name==='1N5817'?21:41],['Anode',0]]){
   await stress.getByLabel(label+' operating voltage (V)',{exact:true}).first().fill(String(value))
  }
  await stress.getByLabel('Average rectified forward current (A)',{exact:true}).first().fill('1')
  const save=()=>stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await save()
  const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating)
  assert.equal(saved?.terminalVoltages?.K?.volts,name==='1N5817'?21:41,JSON.stringify({saved,status:await stress.getByRole('status').textContent()}))
  const finding=page.locator('#findings').getByText('Diode reverse voltage (V) exceeds its limit',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out='competition/verification/visual-usability/'+name+'-diode';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/finding.png'})
  await stress.getByLabel('Cathode operating voltage (V)',{exact:true}).first().fill('3.3');await save()
  await finding.waitFor({state:'hidden'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const state=await page.evaluate(()=>{const c=window.CircuitMindStudio.getCircuit(),l=c.loads[0];return {wires:c.wires.length,volts:l.stressOperating.terminalVoltages.K.volts,verified:l.electricalEvidence.status,reverse:l.stressRatings.reverseVoltageMax.value}})
  assert.deepEqual(state,{wires:2,volts:3.3,verified:'verified',reverse:name==='1N5817'?20:40});assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({name,...state,faultDetected:true,corrected:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
;(async()=>{for(const [name,id] of Object.entries(cases))if(!process.argv[2]||process.argv[2]===name)await run(name,id)})().catch(e=>{console.error(e);process.exitCode=1})
