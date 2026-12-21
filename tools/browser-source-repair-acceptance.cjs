// Exercise repaired source-backed parts through the production canvas.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=path.resolve('.review/source-repair-browser'),report={transport:'real loopback HTTP',results:[]}
 fs.mkdirSync(out,{recursive:true})
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const repairs=require('../competition/verification/visual-usability/fritzing-collection-repairs.json').repairs
  const selectionPage=await browser.newPage()
  await selectionPage.goto('http://'+process.env.CIRCUITMIND_HOST)
  await selectionPage.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await selectionPage.locator('#nav [data-go="Architect"]').click()
  if(!(await selectionPage.locator('#filter').isVisible()))await selectionPage.locator('#studioAdd').click()
  await selectionPage.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const selected=await selectionPage.evaluate(rows=>{
   const lib=window.CircuitMindPhysicalLibrary,found=[],categories=new Set()
   for(const row of rows){
    const p=lib.get('physical:'+row.id)
    if(!p?.asset||p.pads.length<2||categories.has(p.category))continue
    categories.add(p.category);found.push({id:p.id,name:p.name,category:p.category,pins:p.pads.length})
    if(found.length===6)break
   }
   return found
  },repairs)
  await selectionPage.locator('#onlyModuleBoards').check()
  await selectionPage.locator('#filter').fill('XL6009')
  await selectionPage.waitForFunction(()=>[...document.querySelectorAll('[data-profile-id]')].some(el=>el.textContent.includes('XL6009')&&el.textContent.includes('Complete module')))
  const moduleResults=await selectionPage.evaluate(()=>window.CircuitMindPhysicalLibrary.search('XL6009',{modulesOnly:true}).map(p=>p.profileKind))
  assert.deepEqual(moduleResults,['complete-module'])
  report.moduleFilterVerified=true
  await selectionPage.locator('#onlyModuleBoards').uncheck()
  const pending=await selectionPage.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary
   return lib.search('Adafruit 3.5in Capacitive Touch TFT FeatherWing',{limit:20}).find(p=>p.sourceReview)||null
  })
  assert.ok(pending,'Expected an explicitly withheld source-review component')
  await selectionPage.locator('#filter').fill(pending.name)
  const pendingCard=selectionPage.locator('[data-profile-id="'+pending.id+'"]:visible').first()
  await pendingCard.waitFor()
  assert.match(await pendingCard.innerText(),/Source mapping requires review/)
  await pendingCard.click()
  await selectionPage.getByText(/Source mapping requires review:/).first().waitFor()
  assert.equal(await selectionPage.locator('#map [data-part] image[data-artwork-image]').count(),0)
  report.sourceReviewWithheld=true
  await selectionPage.close()
  assert.ok(selected.length>=5,'Need diverse source-repaired components')
  for(const [index,part] of selected.entries()){
   const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST)
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    const place=async()=>{
     if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
     await page.locator('#filter').fill(part.name)
     await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
    }
    await place();await place();await page.locator('#fit').click()
    await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(i=>i.dataset.artworkLoaded==='true'))
    const coords=await page.evaluate(()=>{
     const loads=window.CircuitMindStudio.getCircuit().loads
     return loads.map((load,i)=>{
      const p=window.CircuitMindParts.model(load)
      const hit=document.querySelector('#map [data-node="'+i+'"][data-pad="0"]')
      const point=new DOMPoint(Number(hit.getAttribute('cx')),Number(hit.getAttribute('cy'))).matrixTransform(hit.getScreenCTM())
      return {id:p.id,expected:p.pads[0],x:point.x,y:point.y,
       aligned:Number(hit.getAttribute('cx'))===p.pads[0].x&&Number(hit.getAttribute('cy'))===p.pads[0].y}
     })
    })
    assert.ok(coords.every(c=>c.id===part.id&&c.aligned))
    await page.mouse.click(coords[0].x,coords[0].y)
    await page.mouse.click(coords[1].x,coords[1].y)
    await page.locator('#map [data-wire]').first().waitFor({state:'attached'})
    await page.screenshot({path:path.join(out,String(index+1).padStart(2,'0')+'-wired.png')})
    const before=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length)
    await page.reload()
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===2)
    assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),before)
    assert.deepEqual(errors,[])
    report.results.push({...part,aligned:true,mouseWiring:true,reloaded:true,errors})
   }finally{await page.close()}
  }
 }finally{
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  await browser?.close();await new Promise(ok=>server.close(ok))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
