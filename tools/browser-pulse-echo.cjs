// Production Studio -> physical mouse wiring -> Simulation Lab -> reload.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/production-followup/pulse-echo'
 fs.mkdirSync(out,{recursive:true});let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const select=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary
   const board=lib.search('Arduino Uno',{limit:20}).find(p=>p.name==='Arduino Uno (Rev3)'&&p.pads.some(a=>a.label==='D13/SCK'))
   const sensor=lib.search('HC-SR04').find(p=>window.CircuitMindPulseEcho.profile(p))
   return {board:board&&{id:board.id,variant:board.variant,pins:['5V','D13/SCK','D12/MISO','GND'].map(label=>board.pads.find(p=>p.label===label)?.id)},
    sensor:sensor&&{id:sensor.id,variant:sensor.variant,pins:window.CircuitMindPulseEcho.profile(sensor).pins}}
  })
  assert.ok(select.board&&select.sensor&&select.board.pins.every(Boolean))
  for(const part of [select.board,select.sensor]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(part.variant)
   await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  async function click(i,id){
   const j=await page.evaluate(({i,id})=>window.CircuitMindStudio.getCircuit().loads[i].definition.pads.findIndex(p=>p.id===id),{i,id})
   assert.ok(j>=0);const b=await page.locator('#map [data-node="'+i+'"][data-pad="'+j+'"]').boundingBox()
   assert.ok(b);await page.mouse.click(b.x+b.width/2,b.y+b.height/2)
  }
  for(let j=0;j<4;j++){await click(0,select.board.pins[j]);await click(1,select.sensor.pins[j])}
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),4)
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#pulseEchoLab > summary').click()
  await page.locator('#pulseEchoDistance').fill('100')
  await page.locator('#pulseEchoRun').click()
  assert.match(await page.locator('#pulseEchoResult').innerText(),/powered assumption/)
  await page.locator('#pulseEchoPowered').check()
  await page.locator('#pulseEchoRun').click()
  assert.match(await page.locator('#pulseEchoResult').innerText(),/5,800|5800/)
  await page.locator('#pulseEchoDistance').fill('101')
  assert.equal(await page.locator('#pulseEchoResult').innerText(),'')
  await page.locator('#pulseEchoDistance').fill('100')
  await page.locator('#pulseEchoRun').click()
  await page.locator('#pulseEchoResult').scrollIntoViewIfNeeded()
  await page.screenshot({path:out+'/signal-test.png'})
  await page.reload()
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[1].pulseTest)
  assert.deepEqual(saved,{distanceCm:100,triggerUs:10})
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'real loopback HTTP and mouse wiring',
   sensor:select.sensor.variant,controller:select.board.variant,wires:4,echoUs:5800,saved,errors,
   limitation:'Ideal single-pulse calculation with assumed power; no MCU execution or electrical safety validation.'},null,2)+'\n')
  console.log('Pulse-echo UI, four physical wires and persistence passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
