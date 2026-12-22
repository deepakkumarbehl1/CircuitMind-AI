const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  for(const [query,id] of [['TMC2208-LA-T','physical:43709ce3cc5aedaa30e2'],['NE555P','physical:27d764b6a757a2c36ca2']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,id)=>{
   const point=await page.evaluate(({i,id})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.id===id)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:p.x,y:p.y}
   },{i,id})
   assert.ok(point,'Missing '+id);await page.mouse.click(point.x,point.y)
  }
  await pin(0,'22');await pin(1,'8');await pin(0,'3');await pin(1,'1')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  const open=async i=>{
   if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
   await page.locator('#pick').selectOption(String(i))
  }
  await open(0)
  const pinDetails=page.locator('#studioSelectedCard details').first()
  if(!(await pinDetails.evaluate(el=>el.open)))await pinDetails.locator('summary').click()
  assert.match(await page.locator('#studioPinList [data-pin-id="15"]').innerText(),/VCC_IO.*manufacturer pinout matched/)
  const panel=page.locator('#studioSelectedEvidence');await panel.locator('summary').click()
  await panel.getByText(/Package pinout: 29 package terminals/).waitFor()
  assert.ok(await panel.getByRole('link',{name:'Manufacturer guide ↗'}).isVisible())
  await page.locator('#nav [data-go="Review"]').click()
  const finding=page.locator('#findings').getByText('Documented supply or ground pins are not wired.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/trinamic-evidence';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({manufacturerPins:29,physicalWires:2,missingSupplyReview:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
