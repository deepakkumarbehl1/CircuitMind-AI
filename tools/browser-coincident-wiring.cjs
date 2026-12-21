// Exercise the inspector's explicit terminal selection for source pads that
// share a physical coordinate. These cannot be distinguished by a mouse hit.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[],errors=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const selection=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,parts=[]
   for(let offset=0;;offset+=500){
    const page=lib.page('',{offset,limit:500})
    for(const p of page.items){
     const positions=new Map()
     for(const a of p.pads){const k=a.x+','+a.y;positions.set(k,(positions.get(k)||0)+1)}
     const pins=p.pads.flatMap((a,index)=>positions.get(a.x+','+a.y)>1?[{id:a.id,index,locked:!!a.locked}]:[])
     if(pins.length)parts.push({id:p.id,variant:p.variant,pins})
    }
    if(offset+500>=page.total)break
   }
   const a=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked)&&
    (p.pads[0].x!==p.pads[1].x||p.pads[0].y!==p.pads[1].y))
   return {anchor:{id:a.id,variant:a.variant},parts}
  })
  async function place(p){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.variant)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  }
  await place(selection.anchor)
  const limit=process.env.AUDIT_LIMIT?Number(process.env.AUDIT_LIMIT):selection.parts.length
  for(const part of selection.parts.slice(0,limit)){
   let placed=false,connected=0,locked=0
   try{
    await place(part);placed=true
    const details=page.locator('#studioSelectedCard details').first()
    if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
    await page.locator('#fit').click()
    for(const pin of part.pins){
     const button=page.locator('#studioPinList li').nth(pin.index).getByRole('button',{name:'Wire from pin'})
     if(pin.locked){assert.equal(await button.isDisabled(),true);locked++;continue}
     await button.click()
     const anchor=await page.evaluate(()=>{
      const c=window.CircuitMindStudio.getCircuit(),pads=c.loads[0].definition.pads
      for(const [index,pin] of pads.entries()){
       if(pin.locked)continue
       const el=document.querySelector('#map [data-node="0"][data-pad="'+index+'"]')
       if(!el)continue
       const pt=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
       const hit=padAtPoint(pt.x,pt.y)
       if(hit?.i===0&&hit.pad===pin.id)return {x:pt.x,y:pt.y,id:pin.id}
      }
      throw Error('No distinct anchor terminal is visible at this zoom')
     })
     await page.mouse.click(anchor.x,anchor.y)
     const linked=await page.evaluate(({pin,anchor})=>(window.CircuitMindStudio.getCircuit().wires||[]).some(pair=>
      pair.some(n=>n.i===0&&n.pad===anchor)&&pair.some(n=>n.i===1&&n.pad===pin)),{pin:pin.id,anchor:anchor.id})
     if(!linked){
      const diagnostic=await page.evaluate(({x,y})=>({hint:document.getElementById('hint')?.textContent,
       wires:window.CircuitMindStudio.getCircuit().wires,hit:document.elementFromPoint(x,y)?.outerHTML.slice(0,300)}),anchor)
      throw Error('Explicit pin '+pin.id+' did not connect: '+JSON.stringify(diagnostic))
     }
     connected++
    }
    results.push({id:part.id,variant:part.variant,status:'passed',connected,locked})
   }catch(e){results.push({id:part.id,variant:part.variant,status:'failed',connected,locked,error:e.message.slice(0,250)})}
   finally{
    if(placed){
     await page.keyboard.press('Escape')
     await page.locator('#studioSelectedRemove').click()
     await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===1)
    }
   }
  }
  const out=path.resolve(process.env.AUDIT_OUTPUT||'.review/coincident-wiring')
  fs.mkdirSync(out,{recursive:true})
  const report={scope:'Real inspector and canvas pointer interactions for coincident unlocked terminals; locked terminals must be disabled.',
   eligible:selection.parts.length,results,errors}
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({eligible:report.eligible,tested:results.length,passed:results.filter(r=>r.status==='passed').length,
   connected:results.reduce((n,r)=>n+r.connected,0),locked:results.reduce((n,r)=>n+r.locked,0),failures:results.filter(r=>r.status==='failed'),errors}))
  assert.equal(results.filter(r=>r.status==='failed').length,0);assert.deepEqual(errors,[])
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
