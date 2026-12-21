// Actual Studio acceptance for newly imported source artwork and KiCad packages.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),net=require('node:net')
const {chromium}=require('playwright')
async function main(){
 const reservation=net.createServer()
 await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port
 await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 const out=path.resolve(process.env.CIRCUITMIND_EVIDENCE_DIR || '.review/imported-visuals'),results=[]
 fs.mkdirSync(out,{recursive:true})
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(const [query,status] of [['HC-SR04','source-backed-illustration'],['SSD1306','source-backed-illustration'],
    ['ESP32-DEVKIT-V1','source-backed-illustration'],['RESISTOR','source-backed-illustration'],
    ['0.1uF_0603_25V_20%','generated-package'],['Arduino GIGA R1 WiFi','source-backed-physical-artwork'],
    ['SEN0140','generated-package'],['WIZ820IO','generated-package'],['V7805-500','generated-package']]){
   const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
    await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const profile=await page.evaluate(({query,status})=>window.CircuitMindPhysicalLibrary.search(query,{limit:500})
     .find(p=>p.assetStatus===status&&(!query.startsWith('Arduino')||p.name.includes('GIGA')))||null,{query,status})
    assert.ok(profile,query+' source profile missing')
    await page.locator('#filter').fill(profile.name)
    const card=page.locator('[data-profile-id="'+profile.id+'"]:visible').first()
    await card.waitFor()
    await page.waitForFunction(()=>[...document.querySelectorAll('#parts .physical-card img')].every(i=>i.complete))
    const thumbnail=await card.locator('img').evaluate(i=>i.complete&&i.naturalWidth>0)
    assert.equal(thumbnail,true)
    const stem=query.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    await page.screenshot({path:path.join(out,stem+'-search.png')})
    await card.click()
    await page.locator('#fit').click()
    await page.getByText('Pin names and mapping',{exact:true}).click()
    await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(i=>i.dataset.artworkLoaded!==undefined))
    const placed=await page.evaluate(()=>{
     const load=window.CircuitMindStudio.getCircuit().loads.at(-1),p=window.CircuitMindParts.model(load)
     const labels=[...document.querySelectorAll('#map .terminal-label')].map(e=>e.textContent)
     const hits=[...document.querySelectorAll('#map [data-terminal-group] [data-node]')]
     return {id:p.id,terminals:p.pads.length,labels,
      inspectorMatches:[...document.querySelectorAll('#studioPinList li span')].length===p.pads.length&&
       [...document.querySelectorAll('#studioPinList li span')].every((el,i)=>el.textContent.startsWith(p.pads[i].id+' · '+p.pads[i].label+' ·')),
      labelsMatch:labels.every(v=>p.pads.some(pin=>v.startsWith(pin.label)||v.startsWith('IO'+pin.label)||v.startsWith(pin.number+' '+pin.label))),
      coordinatesMatch:hits.length===p.pads.length&&hits.every((el,i)=>Number(el.getAttribute('cx'))===p.pads[i].x&&Number(el.getAttribute('cy'))===p.pads[i].y),
      artwork:[...document.querySelectorAll('#map image[data-artwork-image]')].every(i=>i.dataset.artworkLoaded==='true')}
    })
    assert.equal(placed.id,profile.id)
    assert.equal(placed.inspectorMatches,true)
    assert.ok(placed.labels.length<=placed.terminals)
    assert.equal(placed.labelsMatch,true)
    assert.equal(placed.coordinatesMatch,true)
    assert.equal(placed.artwork,true)
    assert.deepEqual(errors,[])
    await page.screenshot({path:path.join(out,stem+'-placed.png')})
    results.push({query,name:profile.name,variant:profile.variant,status,thumbnail,...placed,errors})
   }finally{await page.close()}
  }
 }finally{
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(results,null,2)+'\n')
  await browser?.close()
  await new Promise(ok=>server.close(ok))
 }
 console.log(JSON.stringify({verified:results.length,output:'.review/imported-visuals'}))
}
main().catch(e=>{console.error(e);process.exitCode=1})
