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
  for(const query of ['Mini TFT Display','2.13in eInk Breakout Rev D']){
   const id=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q).find(p=>p.libraryElectricalEvidence)?.id,query)
   assert.ok(id)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function pin(i,label){
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+pads.findIndex(p=>p.label===label)+'"]')
    if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:p.x,y:p.y}
   },{i,label})
   assert.ok(point,label);await page.mouse.click(point.x,point.y)
  }
  await pin(0,'SCK');await pin(1,'SCLK')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===1)
  await page.locator('#nav [data-go="Review"]').click()
  const missing=page.locator('.warning-item:not(.resolved)').filter({hasText:'has a wired SPI clock but no verified display chip-select connection'})
  await missing.first().waitFor({state:'attached'})
  await page.locator('#nav [data-go="Architect"]').click();await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await pin(0,'TFTCS');await pin(1,'DISPCS')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  await page.locator('#nav [data-go="Review"]').click()
  const shared=page.locator('.warning-item:not(.resolved)').filter({hasText:'Multiple SPI devices share chip-select'})
  await shared.first().waitFor({state:'attached'})
  assert.equal(await missing.count(),0)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/display-spi-check'
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/display-report.json',JSON.stringify({mouseWires:2,missingSelectDetected:true,sharedSelectDetected:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
