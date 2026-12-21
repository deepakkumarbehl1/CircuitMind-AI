// Exercise every searchable two-terminal resistor by real pointer input.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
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
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],results=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  async function place(p){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.variant)
   const card=page.locator('[data-profile-id="'+p.id+'"]:visible').first()
   await card.waitFor({timeout:10000});await card.click()
   await page.waitForFunction(id=>window.CircuitMindStudio.getCircuit().loads.some(l=>l.profile===id),p.id)
  }
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const selection=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,all=[]
   for(let offset=0;;offset+=500){const p=lib.page('',{offset,limit:500});all.push(...p.items);if(offset+500>=p.total)break}
   const board=all.find(p=>p.profileKind==='controller'&&/ESP32-C6/i.test(p.name)&&p.pads.some(x=>x.kind==='ground')&&p.pads.some(x=>x.kind==='gpio'))
   return {board:{id:board.id,variant:board.variant},resistors:all.filter(p=>/\bresistor\b/i.test(p.name)&&p.pads.length===2&&p.profileKind!=='footprint-template').map(p=>({id:p.id,name:p.name,variant:p.variant,locked:p.pads.some(x=>x.locked),coincident:p.pads[0].x===p.pads[1].x&&p.pads[0].y===p.pads[1].y}))}
  })
  assert.ok(selection.resistors.length)
  await place(selection.board)
  for(const resistor of selection.resistors){
   let placed=false
   try{
    await place(resistor);placed=true
    await page.locator('#fit').click()
    const points=await page.evaluate(()=>{
     const c=window.CircuitMindStudio.getCircuit()
     const point=(i,j)=>{
      const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]')
      if(!el)return null
      const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
      return {x:p.x,y:p.y,id:c.loads[i].definition.pads[j].id}
     }
     const board=c.loads[0].definition.pads
     const a=board.findIndex(p=>p.kind==='ground'&&!p.locked),b=board.findIndex(p=>p.kind==='gpio'&&!p.locked)
     return [point(0,a),point(1,0),point(0,b),point(1,1)]
    })
    for(const p of points){assert.ok(p);await page.mouse.click(p.x,p.y)}
    const actual=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires||[])
    const linked=(a,b)=>actual.some(pair=>pair.some(n=>n.i===0&&n.pad===a.id)&&pair.some(n=>n.i===1&&n.pad===b.id))
    assert.equal(linked(points[0],points[1]),true,'first terminal')
    assert.equal(linked(points[2],points[3]),true,'second terminal')
    const routes=await page.locator('#map [data-wire]').evaluateAll(els=>els.map(el=>el.dataset.route))
    assert.ok(routes.every(r=>r==='resolved'),'wire routes must avoid component bodies')
    if(resistor.variant==='5BandResistorModuleID'){
     const flow=page.locator('#map .wire-flow').first()
     assert.equal(await flow.evaluate(el=>getComputedStyle(el).animationName),'wire-flow')
     const initialOffset=await flow.evaluate(el=>getComputedStyle(el).strokeDashoffset)
     await page.waitForFunction(({initialOffset})=>{
      const el=document.querySelector('#map .wire-flow')
      return el&&getComputedStyle(el).strokeDashoffset!==initialOffset
     },{initialOffset})
     assert.notEqual(await flow.evaluate(el=>getComputedStyle(el).stroke),await page.locator('#map .wire-visible').first().evaluate(el=>getComputedStyle(el).stroke),'Flow highlight must be distinguishable from the base wire')
     const menu=page.locator('.canvas-more');await menu.locator('summary').click()
     const motion=page.locator('#wireMotion');await motion.uncheck()
     assert.equal(await flow.evaluate(el=>getComputedStyle(el).display),'none')
     assert.equal(await page.evaluate(()=>localStorage.cmWireMotion),'off')
     await motion.check();await menu.locator('summary').click()
     await page.emulateMedia({reducedMotion:'reduce'})
     assert.equal(await flow.evaluate(el=>getComputedStyle(el).animationName),'none')
     await page.emulateMedia({reducedMotion:'no-preference'})
     const out=path.resolve('.review/resistor-wiring');fs.mkdirSync(out,{recursive:true})
     await page.mouse.move(10,10);await page.screenshot({path:path.join(out,'resistor-board-wiring.png')})
    }
    results.push({...resistor,placed:true,wired:true,routesResolved:routes.length})
   }catch(error){results.push({...resistor,placed,wired:false,error:error.message.slice(0,250)})}
   finally{
    if(placed){
     await page.keyboard.press('Escape')
     const menu=page.getByText('Edit tools',{exact:true})
     if(!(await page.locator('#remove').isVisible()))await menu.click()
     await page.locator('#remove').click()
     await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===1)
    }
   }
  }
  const out=path.resolve('.review/resistor-wiring');fs.mkdirSync(out,{recursive:true})
  const report={scope:'All default-search two-terminal names containing resistor; real pointer clicks to a source-defined ESP32-C6 board',total:results.length,passed:results.filter(r=>r.wired).length,results,errors}
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))
  console.log(JSON.stringify({total:report.total,passed:report.passed,failures:results.filter(r=>!r.wired),errors}))
  assert.equal(report.passed,report.total);assert.deepEqual(errors,[])
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
