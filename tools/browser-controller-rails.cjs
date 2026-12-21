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
  const studio=()=>page.locator('#nav [data-go="Architect"]').click()
  await studio()
  for(const [query,id] of [['ESP32-S3-DevKitC-1-N8 v1.1','s3-N8@1'],['ESP32-C3-DevKitM-1','c3@1']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,label)=>{
   const point=await page.evaluate(({i,label})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.label===label)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:p.x,y:p.y}
   },{i,label})
   assert.ok(point,'Missing '+label);await page.mouse.click(point.x,point.y)
  }
  await pin(0,'3V3');await pin(1,'3V3');await pin(0,'GND');await pin(1,'GND')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  await stress.getByLabel('3V3 operating voltage (V)',{exact:true}).first().fill('3.7')
  await stress.getByLabel('GND operating voltage (V)',{exact:true}).first().fill('0')
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  const finding=page.locator('#findings').getByText('Supply is outside the documented operating range of 3–3.6 V.',{exact:false}).first()
  await finding.waitFor({state:'visible'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/controller-rails';fs.mkdirSync(out,{recursive:true})
  await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:2,railReview:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
