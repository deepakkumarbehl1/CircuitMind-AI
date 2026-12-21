// Real Studio interaction for diverse recovered source drawings.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/shared-illustrations'
  fs.mkdirSync(out,{recursive:true});const results=[],errors=[]
  for(const kind of ['complete-module','physical-component','discrete-component','bare-ic']){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST)
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const p=await page.evaluate(kind=>{
     const lib=window.CircuitMindPhysicalLibrary
     return lib.profiles.find(p=>p.assetStatus==='source-shared-illustration'&&p.profileKind===kind&&
      p.pads.filter(a=>!a.locked).length>=2&&lib.search(p.variant,{limit:500}).some(q=>q.id===p.id))
    },kind)
    assert.ok(p,'Missing representative '+kind)
    async function place(id,query){
     if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
     await page.locator('#filter').fill(query)
     await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
    }
    await place(p.id,p.variant)
    await page.locator('#studioComponentPreview image[data-artwork-loaded="true"]').waitFor()
    assert.match(await page.locator('#studioComponentPreview figcaption').innerText(),/Shared source drawing/)
    const anchor=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.asset))
    await place(anchor.id,anchor.variant)
    await page.locator('#fit').click()
    const points=await page.evaluate(()=>{
     return window.CircuitMindStudio.getCircuit().loads.map((l,i)=>{
      const pin=l.definition.pads.find(p=>!p.locked)
      const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
      const v=new DOMPoint(pin.x,pin.y).matrixTransform(group.getScreenCTM())
      return {x:v.x,y:v.y,id:pin.id}
     })
    })
    for(const point of points)await page.mouse.click(point.x,point.y)
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
    assert.equal(wires.length,1)
    assert.ok(wires[0].some(n=>n.i===0&&n.pad===points[0].id))
    assert.ok(wires[0].some(n=>n.i===1&&n.pad===points[1].id))
    await page.locator('#pick').selectOption('0',{force:true}).catch(async()=>{
     await page.getByText('Edit tools',{exact:true}).click();await page.locator('#pick').selectOption('0')
    })
    await page.screenshot({path:out+'/'+kind+'.png'})
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),1)
    results.push({kind,id:p.id,variant:p.variant,artwork:p.asset,wired:true,reloaded:true})
   }finally{await page.close()}
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/browser.json',JSON.stringify({results,errors},null,2)+'\n')
  console.log('Verified',results.length,'shared drawings through Studio mouse wiring')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
