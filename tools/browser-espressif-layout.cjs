// Production browser verification of the sourced board illustration and headers.
const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const errors=[],results=[]
  const out='competition/verification/visual-usability/production-followup/espressif-layout'
  fs.mkdirSync(out,{recursive:true})
  const cases=[...['N8','N8R2','N16R8'].map(sku=>({name:'ESP32-S3-DevKitC-1-'+sku+' v1.1',key:sku,terminals:44,asset:'s3'})),
   {name:'ESP32-C3-DevKitM-1',key:'C3',terminals:30,asset:'c3'},
   {name:'ESP32-C6-DevKitC-1 v1.2',key:'C6',terminals:32,asset:'c6'}]
  for(const {name,key,terminals,asset} of cases){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto('http://'+process.env.CIRCUITMIND_HOST)
   await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   await page.locator('#nav [data-go="Architect"]').click()
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(name)
   const card=page.locator('#parts .physical-card:visible').filter({hasText:name}).first()
   await card.waitFor();await card.click()
   await page.locator('#fit').click()
   await page.waitForFunction(()=>document.querySelector('#map [data-artwork-image]')?.dataset.artworkLoaded==='true')
   const data=await page.evaluate(()=>{
    const c=window.CircuitMindStudio.getCircuit(),p=c.loads.at(-1).definition
    return {name:p.name,asset:p.asset,terminals:p.pads.length,first:p.pads[0].id,source:p.artworkSource,
     hits:document.querySelectorAll('#map [data-node]').length}
   })
   assert.equal(data.name,name);assert.equal(data.terminals,terminals);assert.ok(data.source)
   assert.equal(data.asset,'/assets/components/espressif-'+asset+'-layout.png')
   await page.screenshot({path:out+'/'+key+'.png'})
   const reference=await page.evaluate(()=>{
    const p=window.CircuitMindPhysicalLibrary.search('resistor').find(p=>/^resistor$/i.test(p.name)&&p.pads.length===2&&p.pads.every(a=>!a.locked))
    return {id:p.id,variant:p.variant}
   })
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(reference.variant)
   await page.locator('[data-profile-id="'+reference.id+'"]:visible').first().click()
   await page.locator('#fit').click()
   const pins=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].definition.pads.filter(p=>!p.locked).map(p=>p.id))
   let connected=0
   for(const id of pins){
    const points=await page.evaluate(id=>{
     const c=window.CircuitMindStudio.getCircuit()
     const point=(i,pad)=>{
      const p=c.loads[i].definition.pads.find(a=>a.id===pad)
      const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
      const q=new DOMPoint(p.x,p.y).matrixTransform(group.getScreenCTM())
      return {x:q.x,y:q.y}
     }
     const anchor=c.loads[1].definition.pads[0].id
     return {a:point(1,anchor),b:point(0,id),anchor}
    },id)
    await page.mouse.click(points.a.x,points.a.y);await page.mouse.click(points.b.x,points.b.y)
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires||[])
    assert.ok(wires.some(w=>w.some(n=>n.i===0&&n.pad===id)&&w.some(n=>n.i===1&&n.pad===points.anchor)),name+' '+id)
    connected++
    if(id===pins.at(-1)){
     await page.evaluate(()=>window.CircuitMindStudio.save())
     await page.reload({waitUntil:'domcontentloaded'})
     await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready'&&!!window.CircuitMindStudio)
     const saved=await page.evaluate(()=>window.CircuitMindStudio.getCircuit())
     assert.equal(saved.loads[0].definition.asset,data.asset)
     assert.ok(saved.wires.some(w=>w.some(n=>n.i===0&&n.pad===id)&&w.some(n=>n.i===1&&n.pad===points.anchor)),'Wire must survive reload')
    }else{
     await page.keyboard.press('Control+z')
     await page.waitForFunction(()=>!(window.CircuitMindStudio.getCircuit().wires||[]).length)
    }
   }
   results.push({...data,mouseConnected:connected,persistenceVerified:true})
   await page.close()
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'production loopback HTTP',results,errors},null,2)+'\n')
  console.log(JSON.stringify(results))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
