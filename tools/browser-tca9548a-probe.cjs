const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const part=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('TCA9548A').find(p=>p.libraryElectricalEvidence))
  assert.ok(part)
  for(let i=0;i<2;i++){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(part.name)
   await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  async function click(i,label){
   const point=await page.evaluate(({i,label})=>{
    const p=window.CircuitMindStudio.getCircuit().loads[i].definition.pads
    const j=p.findIndex(a=>a.label===label),el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const v=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:v.x,y:v.y}
   },{i,label})
   assert.ok(point,'Missing pin '+label);await page.mouse.click(point.x,point.y)
  }
  for(const label of ['INPUTSDA','INPUTSCL']){await click(0,label);await click(1,label)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  const box=page.locator('details').filter({has:page.locator('summary',{hasText:'I²C address probe'})}).last()
  await box.locator('summary').click()
  await box.locator('input').check();await box.getByRole('button',{name:'Probe bus'}).click()
  assert.match(await box.innerText(),/Address conflicts: 0x70/)
  await page.locator('#nav [data-go="Architect"]').click();await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await click(1,'A0');await click(1,'VCC')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
  await page.locator('#nav [data-go="Simulate"]').click()
  await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  if(!(await box.evaluate(el=>el.open)))await box.locator('summary').click()
  await box.locator('input').check();await box.getByRole('button',{name:'Probe bus'}).click()
  const result=await box.innerText();assert.match(result,/0x71/)
  assert.match(result,/No duplicate documented default addresses/)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/tca9548a-probe'
  fs.mkdirSync(out,{recursive:true});await box.screenshot({path:out+'/probe.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),3)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({mouseWires:3,defaultConflict:'0x70',strappedAddress:'0x71',persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
