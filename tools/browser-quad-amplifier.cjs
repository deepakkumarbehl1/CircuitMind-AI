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
  for(const [query,id] of [['LM324AN','physical:2175694b7550da13504c'],['NE555P','physical:27d764b6a757a2c36ca2']]){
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
  for(const [a,b] of [['4','8'],['11','1'],['12','3'],['13','5']]){await pin(0,a);await pin(1,b)}
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===4)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0');await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('.review-advanced');if(!(await advanced.evaluate(el=>el.open)))await advanced.locator(':scope > summary').click()
  const stress=page.locator('#stressInspector'),details=stress.locator('details').first()
  if(!(await details.evaluate(el=>el.open)))await details.locator(':scope > summary').click()
  await stress.getByLabel('Common voltage reference identifier').fill('bench')
  for(const [label,value] of [['VCC+','5'],['VCC−','0'],['4IN+','4'],['4IN−','4']])
   await stress.getByLabel(label+' operating voltage (V)',{exact:true}).fill(value)
  await stress.getByRole('button',{name:'Save electrical inputs'}).click()
  if(await advanced.evaluate(el=>el.open))await advanced.locator(':scope > summary').click()
  const finding=page.locator('#findings').getByText('Amplifier common-mode voltage is outside the documented operating range.',{exact:false}).first()
  await finding.waitFor({state:'visible'});const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/quad-amplifier-limits'
  fs.mkdirSync(out,{recursive:true});await finding.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/review.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].stressOperating.terminalVoltages['12'].volts),4)
  await page.locator('#nav [data-go="Review"]').click();await finding.waitFor({state:'visible'})
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({physicalWires:4,commonModeReview:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
