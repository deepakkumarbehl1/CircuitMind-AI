// Exercise each coincident source pad through the actual Studio inspector.
// Selecting a second pin through the component picker preserves wire mode.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reservation=net.createServer()
 await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const inventory=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,items=[]
   for(let offset=0;;offset+=500){
    const page=lib.page('',{offset,limit:500})
    for(const p of page.items){
     const positions=new Map()
     p.pads.forEach((a,i)=>{const key=a.x+','+a.y;const group=positions.get(key)||[];group.push({i,id:a.id,locked:a.locked});positions.set(key,group)})
     const pins=[...positions.values()].filter(group=>group.length>1).flat().filter(a=>!a.locked)
     if(pins.length)items.push({id:p.id,variant:p.variant,name:p.name,pins})
    }
    if(offset+500>=page.total)break
   }
   const anchor=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked))
   return {items,anchor:{id:anchor.id,variant:anchor.variant,pad:anchor.pads[0].id}}
  })
  async function place(p){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.variant)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  }
  async function choose(index){
   const menu=page.locator('.canvas-more')
   if(!(await menu.evaluate(e=>e.open)))await menu.locator('summary').click()
   await page.locator('#pick').selectOption({index})
   await menu.locator('summary').click()
   const details=page.locator('#studioSelectedCard details').first()
   if(!(await details.evaluate(e=>e.open)))await details.locator('summary').click()
  }
  await place(inventory.anchor)
  const results=[]
  for(const item of inventory.items){
   let placed=false,connected=[]
   try{
    await place(item);placed=true
    for(const pin of item.pins){
     await choose(1)
     await page.locator('#studioPinList li').nth(pin.i).getByRole('button',{name:'Wire from pin'}).click()
     await choose(0)
     await page.locator('#studioPinList li').first().getByRole('button',{name:'Wire from pin'}).click()
     const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
     assert.ok(wires.some(pair=>pair.some(n=>n.i===1&&n.pad===pin.id)&&pair.some(n=>n.i===0&&n.pad===inventory.anchor.pad)),'Incorrect endpoint '+pin.id)
     connected.push(pin.id)
    }
    results.push({id:item.id,variant:item.variant,expected:item.pins.length,connected:connected.length,status:'passed'})
   }catch(error){results.push({id:item.id,variant:item.variant,expected:item.pins.length,connected:connected.length,status:'failed',error:String(error.message).slice(0,250)})}
   finally{
    if(placed){
     await page.keyboard.press('Escape')
     await choose(1)
     await page.locator('#studioSelectedRemove').click()
     await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===1)
    }
   }
  }
  const report={scope:'All unlocked coincident source pads, selected through the live inspector and wired individually to a separate component.',records:results.length,passed:results.filter(r=>r.status==='passed').length,terminals:results.reduce((n,r)=>n+r.expected,0),connected:results.reduce((n,r)=>n+r.connected,0),results,errors}
  fs.mkdirSync('.review/coincident-pins',{recursive:true})
  fs.writeFileSync('.review/coincident-pins/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({records:report.records,passed:report.passed,terminals:report.terminals,connected:report.connected,errors}))
  assert.equal(report.passed,report.records)
  assert.equal(report.connected,report.terminals)
  assert.deepEqual(errors,[])
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
