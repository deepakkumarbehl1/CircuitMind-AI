const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const tl=process.env.CIRCUITMIND_REVIEW_DEVICE==='TL431AIDBZR',name=tl?'TL431AIDBZR':'CD4011BE'
 const id=tl?'physical:ffdb58865877848c2df2':'physical:694ca40e4e81542fa25e'
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill(name)
  await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  const panel=page.locator('#studioSelectedEvidence')
  if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').first().click()
  const review=panel.locator('details').filter({hasText:'Manufacturer profile review'}).first()
  if(!(await review.evaluate(el=>el.open)))await review.locator('summary').click()
  assert.equal(await review.locator('li').count(),10)
  const load=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.at(-1))
  assert.equal(load.electricalEvidence.status,'verified')
  if(tl){
   assert.equal(load.electricalEvidence.shuntReference.cathodeId,'1')
   assert.match(load.electricalEvidence.fields.thermalResistance.value,/206 °C\/W/)
  }else{
   assert.equal(load.definition.pads.find(p=>p.id==='7').label,'VSS')
   assert.match(load.electricalEvidence.fields.packageDissipation.value,/500 mW/)
  }
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/package-dissipation';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/'+name+'.png'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.at(-1).electricalEvidence.status),'verified')
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({identity:name,reviewChecks:10,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
