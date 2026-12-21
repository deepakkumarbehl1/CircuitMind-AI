// Real production-interface journey. No application state is injected.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/final-end-to-end/demo'
 fs.mkdirSync(out,{recursive:true})
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000)
  const capture=async name=>{await page.screenshot({path:out+'/'+name+'.png'})}
  const go=async route=>{await page.locator('#nav [data-go="'+route+'"]').click();await page.waitForFunction(r=>document.querySelector('main')?.dataset.route===r,route)}
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await capture('01-home')
  await page.locator('#homeGuide').click();await page.locator('[data-guide-action="sample"]').click()
  await page.locator('#starter').selectOption('blank')
  await page.locator('#projectName').fill('BME280 environmental monitor')
  await page.locator('#submitProject').click()
  await page.waitForFunction(()=>window.CircuitMindStudio?.getProject()?.name==='BME280 environmental monitor')
  await go('Architect');await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const parts=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary
   const sensor=lib.search('Adafruit BME280').find(p=>window.CircuitMindModuleEvidence.evidenceFor(p))
   const board=lib.search('ESP32-S3',{limit:100}).find(p=>p.name==='Adafruit ESP32-S3 Reverse TFT Feather')
   return [sensor,board].map(p=>p&&({id:p.id,name:p.name}))
  })
  assert.ok(parts.every(Boolean),'Documented sensor and controller must exist')
  for(const p of parts){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.name);await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  }
  await go('Simulate');await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#virtualSupplyLab summary').click();await page.getByRole('button',{name:'Add virtual supply'}).click()
  await go('Architect');await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function point(i,label){return await page.evaluate(({i,label})=>{
   const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
   const j=pads.findIndex(p=>p.label===label||p.id===label),el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
   if(!el)return null
   const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:v.x,y:v.y}
  },{i,label})}
  async function click(i,label){const p=await point(i,label);assert.ok(p,'Missing terminal '+label);await page.mouse.click(p.x,p.y)}
  for(const [a,b] of [[[0,'VIN'],[2,'positive']],[[0,'GND'],[2,'negative']],[[0,'SDI/SDA'],[1,'D5']],[[0,'SCK/SCL'],[1,'D6']]]){
   await click(...a);await click(...b)
  }
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===4)
  const withSht=process.env.CIRCUITMIND_DEMO_SHT31==='1'
  if(withSht){
   const sht=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit SHT31-D',{limit:100}).find(p=>window.CircuitMindModuleEvidence.evidenceFor(p)))
   assert.ok(sht,'Documented SHT31-D variant must be available')
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(sht.name);await page.locator('[data-profile-id="'+sht.id+'"][role], [data-profile-id="'+sht.id+'"]:visible').first().click()
   if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
   await page.locator('#fit').click()
   for(const [a,b] of [[[3,'VIN'],[2,'positive']],[[3,'GND'],[2,'negative']],[[3,'SDA'],[1,'D5']],[[3,'SCL'],[1,'D6']]]){
    await click(...a);await click(...b)
   }
   await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===8)
   parts.push({id:sht.id,name:sht.name})
  }
  await capture('02-wired-studio')
  await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#replayWires').click()
  await page.waitForFunction(n=>document.querySelectorAll('#map .wire-replaying').length===n,withSht?8:4)
  const animation=await page.locator('#map .wire-replaying').first().evaluate(el=>getComputedStyle(el).animationName)
  assert.equal(animation,'wire-draw')
  await capture('02b-wire-drawing')
  // Capture the actual routed CSS animation, then encode the browser frames.
  const frames=[]
  for(let i=0;i<8;i++){
   if(!(await page.locator('#map .wire-replaying').count()))break
   frames.push(await page.screenshot());await page.waitForTimeout(230)
  }
  assert.ok(frames.length>=4,'Capture multiple stages of the wire drawing')
  await require('sharp')(frames,{join:{animated:true}}).webp({loop:0,delay:frames.map(()=>330),quality:75}).toFile(out+'/wire-drawing.webp')
  await page.waitForFunction(()=>!document.querySelector('#map .wire-replaying'),null,{timeout:10000})
  if(await page.getByText('Edit tools',{exact:true}).isVisible())await page.getByText('Edit tools',{exact:true}).click()
  await go('Build');await capture('03-build-planner')
  await go('Review');await page.locator('#scanProject').click();await page.locator('#scanDialog[open]').waitFor()
  const review=await page.locator('#scanSummary').innerText();await capture('04-engineering-review')
  await page.locator('#scanDialog form button').click()
  await go('Simulate');await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.locator('#bmeProbeLab summary').click();await page.locator('#bmeProbeRun').click()
  await page.locator('#bmeProbeResult strong').waitFor();const reading=await page.locator('#bmeProbeResult').innerText()
  assert.match(reading,/25.08 °C/);await capture('05-register-probe')
  await go('Code');assert.ok(await page.locator('#sketch').isVisible())
  const sketch=await page.locator('#sketch').inputValue(),target=await page.locator('#targetName').innerText()
  if(!sketch)throw Error('Firmware generation blocked: '+target+' · '+await page.locator('#codeWarnings').innerText()+' · '+errors.join(' | '))
  assert.match(sketch,/Adafruit_BME280/);assert.match(sketch,/Wire\.begin\(5, 6\)/)
  if(withSht){assert.match(sketch,/Adafruit_SHT31/);assert.match(sketch,/\.begin\(0x44\)/)}
  assert.match(target,/adafruit_feather_esp32s3_reversetft/)
  await capture('06-firmware-studio')
  const sketchDownload=page.waitForEvent('download');await page.locator('#downloadCode').click()
  await (await sketchDownload).saveAs(out+'/CircuitMind.ino')
  await go('Learn');if(!(await page.locator('#exportBtn').isVisible()))await page.locator('#projectMenu>summary').click()
  const pending=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await pending
  assert.match(download.suggestedFilename(),/\.json$/i);await download.saveAs(out+'/project.json')
  const exported=JSON.parse(fs.readFileSync(out+'/project.json','utf8'))
  const serverSketch=require('../firmware').generateSketch(exported.project.circuits[0])
  assert.deepEqual(serverSketch.errors,[])
  assert.equal(serverSketch.code,sketch,'Browser and server must generate identical firmware')
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const state=await page.evaluate(()=>({name:window.CircuitMindStudio.getProject().name,parts:window.CircuitMindStudio.getCircuit().loads.length,wires:window.CircuitMindStudio.getCircuit().wires.length}))
  assert.equal(state.name,'BME280 environmental monitor');assert.equal(state.parts,withSht?4:3);assert.equal(state.wires,withSht?8:4)
  await go('Architect');await capture('07-reopened-studio');assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({parts,state,review,reading,wireReplay:animation,firmware:{target,generated:true},exported:download.suggestedFilename(),errors,scope:'Ideal BME280 register probe with virtual supply; no firmware compilation or physical hardware test.'},null,2)+'\n')
  console.log('Production project, wiring, review, probe, firmware view, export and reload passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
