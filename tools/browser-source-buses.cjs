// Exercise source-declared internal connections through real Studio wires and reload.
const assert=require('node:assert/strict'),fs=require('node:fs'),net=require('node:net'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(const category of ['breadboard','module']){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    const selection=await page.evaluate(category=>{
     const l=window.CircuitMindPhysicalLibrary,a=l.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(x=>!x.locked))
     const candidates=l.profiles.filter(p=>p.internalBusEvidence&&p.asset&&(category==='breadboard'?(/breadboard/i.test(p.name)&&!/friendly/i.test(p.name)):p.profileKind==='complete-module'&&/oled/i.test(p.name)))
     for(const p of candidates){
      const pins=new Map(p.pads.map((v,i)=>[v.id,{...v,index:i}]))
      for(const group of p.internal){const g=group.map(id=>pins.get(id)).filter(v=>v&&!v.locked)
       for(const x of g)for(const y of g)if(Math.hypot(x.x-y.x,x.y-y.y)>12)return {part:{id:p.id,name:p.name,variant:p.variant},anchor:{id:a.id,name:a.name},pins:[x,y].map(v=>({id:v.id,index:v.index,label:v.label}))}
      }
     }return null
    },category)
    assert.ok(selection,'No source-backed '+category+' bus')
    async function place(part){
     if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
     await page.locator('#filter').fill(part.name)
     const card=page.locator('[data-profile-id="'+part.id+'"]:visible').first();await card.waitFor();await card.click()
    }
    await place(selection.part);await place(selection.anchor);await page.locator('#fit').click()
    async function click(i,j){
     const point=await page.locator('#map [data-node="'+i+'"][data-pad="'+j+'"]').evaluate(el=>{const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}})
     await page.mouse.click(point.x,point.y)
    }
    for(let j=0;j<2;j++){await click(0,selection.pins[j].index);await click(1,j)}
    const inspect=()=>page.evaluate(()=>{
     const c=window.CircuitMindStudio.getCircuit(),p=window.CircuitMindParts,n=window.CircuitMindSimulation.buildNetlist(c,p)
     return {wires:c.wires||[],nets:n.endpointNets,edges:p.electricalEdges(c).length}
    })
    const before=await inspect();assert.equal(before.wires.length,2)
    assert.ok(before.nets['1:'+((await page.evaluate(()=>window.CircuitMindParts.model(window.CircuitMindStudio.getCircuit().loads[1]).pads[0].id)))])
    const anchorIds=await page.evaluate(()=>window.CircuitMindParts.model(window.CircuitMindStudio.getCircuit().loads[1]).pads.map(p=>p.id))
    assert.equal(before.nets['1:'+anchorIds[0]],before.nets['1:'+anchorIds[1]],'source bus must join both physical connections')
    const body=await page.locator('#map [data-part="0"]').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})
    await page.mouse.click(body.x,body.y)
    assert.match(await page.locator('#studioInternalBusInfo').textContent(),/Source declares/)
    if(category==='breadboard')assert.ok(await page.locator('#map [data-terminal-group="0"] .terminal-label').count()<=2,'dense board labels should not cover artwork')
    await page.mouse.move(10,10);await page.screenshot({path:'.review/source-bus-'+category+'.png'})
    let zoomedLabels=null
    if(category==='breadboard'){
     for(let zoom=0;zoom<14;zoom++)await page.locator('#plus').click()
     zoomedLabels=await page.locator('#map [data-terminal-group="0"] .terminal-label').count()
     assert.ok(zoomedLabels>2,'Zoomed dense headers should expose individual pin names')
     await page.locator('#fit').click()
    }
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    const after=await inspect();assert.equal(after.wires.length,2);assert.equal(after.nets['1:'+anchorIds[0]],after.nets['1:'+anchorIds[1]])
    assert.deepEqual(errors,[]);results.push({category,part:selection.part,terminals:selection.pins,drawnWires:2,netJoined:true,reloaded:true,zoomedLabels})
   }finally{await page.close()}
  }
  fs.mkdirSync('competition/verification/visual-usability/source-bus-followup',{recursive:true})
  fs.writeFileSync('competition/verification/visual-usability/source-bus-followup/browser.json',JSON.stringify({transport:'real loopback HTTP and mouse',results},null,2)+'\n');console.log(JSON.stringify(results))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
