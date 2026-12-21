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
  for(const query of ['ESP32-S3 Reverse TFT Feather','BME280']){
   const id=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence)?.id,query)
   assert.ok(id,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const p=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
    const j=pads.findIndex(p=>p.label.toUpperCase()===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:v.x,y:v.y}
   },{i,label})
   assert.ok(p,'Missing '+label);await page.mouse.click(p.x,p.y)
  }
  await pin(0,'SDA');await pin(1,'SDI/SDA')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===1)
  const board=await page.evaluate(()=>{const b=window.CircuitMindStudio.getCircuit().loads[0];return {controller:b.controller,ports:b.ports,evidence:b.electricalEvidence.fields.controllerGpios}})
  assert.equal(board.controller,true);assert.ok(board.ports.includes(3));assert.match(board.evidence.source,/arduino-esp32/)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const groundLabels=await page.locator('#map [data-terminal-group="0"] .terminal-label').allTextContents()
  assert.ok(groundLabels.some(s=>/GND\s*\[\d+\]/i.test(s)),'Repeated ground labels identify their physical pin numbers')
  const evidence=page.locator('#studioSelectedEvidence')
  if(!(await evidence.evaluate(el=>el.open)))await evidence.locator(':scope > summary').click()
  assert.ok(await evidence.getByRole('link',{name:/source ↗/i}).count())
  const aliases=evidence.locator('details').filter({hasText:'Controller GPIOs'})
  await aliases.locator('summary').click()
  assert.ok(await aliases.getByText('A0 · GPIO18',{exact:true}).isVisible())
  assert.ok(!(await evidence.innerText()).includes('[object Object]'))
  const pinPanel=page.locator('#studioSelectedName').locator('..').locator('..').locator('details').first()
  if(!(await pinPanel.evaluate(el=>el.open)))await pinPanel.locator(':scope > summary').click()
  await page.locator('#studioFullPinMap').click()
  const dialog=page.locator('.physical-pin-map')
  await dialog.getByRole('button',{name:'View manufacturer PCB layout'}).click()
  assert.ok(await dialog.getByText(/6 assembled-view port positions remain unverified/).isVisible())
  assert.ok(await dialog.getByText(/Markers indicate solder-pad centers/).isVisible())
  assert.equal(await dialog.locator('[data-pin-id]').count(),34)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/reverse-feather'
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/pcb-pin-map.png'})
  await dialog.getByRole('button',{name:'Close',exact:true}).click()
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),1)
  assert.deepEqual(errors,[])
  await page.locator('#nav [data-go="Architect"]').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await page.locator('#fit').click()
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  if(await page.locator('#pick').isVisible())await page.getByText('Edit tools',{exact:true}).click()
  if(!(await evidence.evaluate(el=>el.open)))await evidence.locator(':scope > summary').click()
  await evidence.locator('details').filter({hasText:'Controller GPIOs'}).locator('summary').click()
  await page.screenshot({path:out+'/studio.png'})
  fs.writeFileSync(out+'/report.json',JSON.stringify({board,physicalWire:true,persisted:true,groundLabels:groundLabels.filter(s=>/GND/i.test(s)),pcbHeaderPositions:28,pcbPadPositions:34,assembledUnverifiedPortLocations:6,errors},null,2)+'\n')
  console.log('Reverse Feather placement, GPIO mapping, wiring and reload passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
