// Verify the three whitespace-only source reviews through the real Studio.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(const repair of require('../source-label-repairs.js')){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const selection=await page.evaluate(repair=>{
     const lib=window.CircuitMindPhysicalLibrary,p=lib.profiles.find(p=>p.id==='physical:'+repair.id&&p.variant===repair.variant)
     const anchor=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked))
     return {part:{id:p.id,name:p.name,asset:p.asset,status:p.assetStatus,review:p.sourceReview},anchor:{id:anchor.id,name:anchor.name}}
    },repair)
    assert.equal(selection.part.status,'source-backed-physical-artwork');assert.ok(selection.part.asset);assert.equal(selection.part.review,null)
    async function place(p){if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click();await page.locator('#filter').fill(p.name);await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()}
    await place(selection.part);await place(selection.anchor);await page.locator('#fit').click()
    await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(el=>el.dataset.artworkLoaded==='true'))
    const points=await page.evaluate(()=>{
     const loads=window.CircuitMindStudio.getCircuit().loads
     return loads.map((l,i)=>{const pins=l.definition.pads,seen=new Set(),indices=[];pins.forEach((p,j)=>{const k=p.x+','+p.y;if(!p.locked&&!seen.has(k)&&indices.length<2){indices.push(j);seen.add(k)}});return indices.map(j=>{const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]'),p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y,id:pins[j].id}})})
    })
    assert.equal(points[0].length,2);assert.equal(points[1].length,2)
    for(let j=0;j<2;j++){await page.mouse.click(points[0][j].x,points[0][j].y);await page.mouse.click(points[1][j].x,points[1][j].y)}
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires||[]);assert.equal(wires.length,2)
    for(let j=0;j<2;j++)assert.ok(wires.some(w=>w.some(n=>n.i===0&&n.pad===points[0][j].id)&&w.some(n=>n.i===1&&n.pad===points[1][j].id)))
    const out='competition/verification/visual-usability/registry-followup';fs.mkdirSync(out,{recursive:true})
    await page.mouse.move(10,10);await page.screenshot({path:out+'/'+repair.id.replace(/[^a-zA-Z0-9_-]/g,'_')+'.png'})
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
    assert.deepEqual(errors,[]);results.push({id:repair.id,name:selection.part.name,asset:selection.part.asset,mouseWires:2,reloaded:true})
   }finally{await page.close()}
  }
  const out='competition/verification/visual-usability/registry-followup';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/label-browser.json',JSON.stringify({transport:'real loopback HTTP and mouse',results},null,2)+'\n');console.log(JSON.stringify(results))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
