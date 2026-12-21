const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.locator('#nav [data-go="Architect"]').click()
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill('Adafruit BME280')
  await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary))
  const id=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Adafruit BME280').find(p=>p.libraryElectricalEvidence?.boardPowerPath?.signalChannels?.length===2)?.id)
  assert.ok(id);await page.locator('[data-profile-id="'+id+'"]:visible').first().click();await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async label=>{
   const p=await page.evaluate(label=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[0].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="0"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },label);assert.ok(p,label);await page.mouse.click(p.x,p.y)
  }
  await pin('SCK/SCL');await pin('SDI/SDA');await pin('SCK/SCL');await pin('GND')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  await page.locator('#nav [data-go="Review"]').click()
  for(const text of ['A documented board signal is wired directly to a power rail.','Separate documented board signals are connected together.'])
   await page.locator('#findings').getByText(text,{exact:false}).first().waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/board-signal-paths';fs.mkdirSync(out,{recursive:true})
  await page.locator('#findings').getByText('A documented board signal is wired directly to a power rail.',{exact:false}).first().scrollIntoViewIfNeeded()
  await page.screenshot({path:out+'/review.png'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2);assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:2,railShort:true,signalShort:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
