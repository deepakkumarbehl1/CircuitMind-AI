const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const cases={AD620ANZ:'physical:2029032344fcba30ec18',AD623ANZ:'physical:94419c196f5483d6af20'}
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
  for(const [query,profile] of [[name,id],['Adafruit BME280','physical:']] ){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   const selected=profile==='physical:'?await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit BME280').find(p=>p.variant==='adafruit_136a07ae8aaf30250653a8807cd44496_1')?.id):profile
   assert.ok(selected);await page.locator('[data-profile-id="'+selected+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const p=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const q=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:q.x,y:q.y}
   },{i,label});assert.ok(p,label);await page.mouse.click(p.x,p.y)
  }
  for(const [a,b] of [['+VS','3.3V'],['−VS','GND']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(e=>e.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(e=>e.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,v] of [['+VS',40],['−VS',0]])await stress.getByLabel(label+' operating voltage (V)',{exact:true}).first().fill(String(v))
  const save=()=>stress.getByRole('button',{name:'Save electrical inputs'}).click()
  await save()
  const finding=page.locator('#findings').getByText('Device terminal voltage exceeds a documented absolute limit.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out='competition/verification/visual-usability/'+name+'-instrumentation';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/finding.png'})
  await stress.getByLabel('+VS operating voltage (V)',{exact:true}).first().fill('5');await save()
  await finding.waitFor({state:'hidden'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const state=await page.evaluate(()=>({wires:window.CircuitMindStudio.getCircuit().wires.length,volts:window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages['7'].volts,verified:window.CircuitMindStudio.getCircuit().loads[0].electricalEvidence.status}))
  assert.deepEqual(state,{wires:2,volts:5,verified:'verified'});assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({name,...state,faultDetected:true,corrected:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
;(async()=>{for(const [name,id] of Object.entries(cases))if(!process.argv[2]||process.argv[2]===name)await run(name,id)})().catch(e=>{console.error(e);process.exitCode=1})
