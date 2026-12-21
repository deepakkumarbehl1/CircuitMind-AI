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
  for(const [query,id] of [['SN74HC00N','physical:d5e7f4ce2226a50a4fa5'],['L7805CV','physical:571bdb2d54b03a5749f6']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click();if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const pin=async(i,id)=>{
   const point=await page.evaluate(({i,id})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.id===id)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },{i,id});assert.ok(point,'Missing '+id);await page.mouse.click(point.x,point.y)
  }
  for(const [a,b] of [['14','3'],['7','2'],['1','1']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===3)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  const formLayout=await stress.locator('form').evaluate(el=>({width:el.getBoundingClientRect().width,
   available:el.parentElement.getBoundingClientRect().width,columns:getComputedStyle(el).gridTemplateColumns}))
  assert.ok(formLayout.width>=formLayout.available-24,'Electrical input form should use the available width: '+JSON.stringify(formLayout))
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,value] of [['VCC','5'],['GND','0'],['1A','9']])await stress.getByLabel(label+' operating voltage (V)',{exact:true}).fill(value)
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  if(await advanced.evaluate(el=>el.open))await advanced.locator(':scope > summary').click()
  await page.locator('#findings').getByText(/Logic input is outside the recommended supply rails/).first().waitFor()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/logic-regulator-evidence';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),3)
  await page.locator('#nav [data-go="Review"]').click();await page.locator('#findings').getByText(/Logic input is outside the recommended supply rails/).first().waitFor()
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:3,logicReview:true,persisted:true,formLayout,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
