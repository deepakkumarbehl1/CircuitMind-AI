const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],results=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const variants=await page.evaluate(()=>window.CircuitMindDrawingGeometry.map(r=>({variant:r.variant,name:r.name})))
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/drawing-projection';fs.mkdirSync(out,{recursive:true})
  for(const [i,r] of variants.entries()){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(r.name)
   const id=await page.evaluate(r=>window.CircuitMindPhysicalLibrary.search(r.name,{limit:100}).find(p=>p.variant===r.variant)?.id,r)
   assert.ok(id)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
   const details=page.locator('#studioSelectedCard details').first()
   if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
   await page.getByRole('link',{name:'Manufacturer drawing ↗'}).waitFor()
   await page.locator('#fit').click()
   if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
   const point=async j=>page.evaluate(({i,j})=>{
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
    if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:p.x,y:p.y}
   },{i,j})
   const a=await point(0),b=await point(1);assert.ok(a&&b)
   await page.mouse.click(a.x,a.y);await page.mouse.click(b.x,b.y)
   await page.waitForFunction(n=>window.CircuitMindStudio.getCircuit().wires.length===n,i+1)
   await page.screenshot({path:out+'/variant-'+i+'.png'})
   results.push({name:r.name,variant:r.variant,mouseConnected:true})
  }
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),3)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({results,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
