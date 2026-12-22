// Verify exact board variants in the live Studio and connect each ground separately.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out='.review/board-verification';fs.mkdirSync(out,{recursive:true})
 const results=[];let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const boards=require('../board-pin-evidence')
  for(const board of boards){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST)
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click()
    await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const place=async(query,id)=>{
     if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
     await page.locator('#filter').fill(query)
     const cards=page.locator('#parts [data-profile-id]:visible')
     if(id)await page.locator('#parts [data-profile-id="'+id+'"]:visible').first().click()
     else await cards.first().click()
    }
    const info=await page.evaluate(b=>{
     const lib=window.CircuitMindPhysicalLibrary,p=lib.profiles.find(p=>p.variant===b.variant&&p.boardPinEvidence)
     const anchor=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked))
     return {id:p.id,name:p.name,assetStatus:p.assetStatus,layout:!!p.boardLayoutEvidence,
      layoutUnverified:p.boardLayoutEvidence?.assembledUnverifiedPinIds||[],anchor:{id:anchor.id,name:anchor.name,pin:anchor.pads[0].id},pins:p.pads}
    },board)
    const complete=board.pins.every(p=>p.status==='board-position-matched')
    if(complete)assert.equal(info.layout,true,'Fully matched boards expose the PCB layout')
    if(info.layout&&!complete){
     assert.deepEqual([...info.layoutUnverified].sort(),board.pins.filter(p=>p.status!=='board-position-matched').map(p=>p.id).sort(),
      'Every assembled position without proof must be explicitly marked unverified')
    }
    await place(info.anchor.name,info.anchor.id);await place(info.name,info.id)
    await page.locator('#fit').click()
    await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(i=>i.dataset.artworkLoaded==='true'))
    const canvasScreenshot=board.name.replace(/[^a-z0-9]+/gi,'-')+'-canvas.png'
    await page.screenshot({path:out+'/'+canvasScreenshot})
    const details=page.getByText('Pin names and mapping',{exact:true})
    await details.click();await page.locator('#studioFullPinMap').click()
    const dialog=page.locator('dialog.physical-pin-map');await dialog.waitFor()
    if(complete){
     await dialog.getByRole('button',{name:'View manufacturer PCB layout'}).click()
     await dialog.getByRole('button',{name:'View assembled module'}).waitFor()
     await page.waitForFunction(()=>[...document.querySelectorAll('dialog.physical-pin-map image[data-artwork-image]')].every(i=>i.dataset.artworkLoaded==='true'))
     await page.screenshot({path:out+'/'+board.name.replace(/[^a-z0-9]+/gi,'-')+'-pcb-layout.png'})
     await dialog.getByRole('button',{name:'View assembled module'}).click()
     await dialog.getByRole('button',{name:'View manufacturer PCB layout'}).waitFor()
    }
    assert.equal(await dialog.locator('.pin-map-entry').count(),info.pins.length)
    assert.equal(await dialog.locator('a').first().getAttribute('href'),board.source)
    await dialog.getByText('Per-terminal verification',{exact:true}).click()
    const evidenceRows=await dialog.locator('details p').allTextContents()
    assert.equal(evidenceRows.length,info.pins.length)
    assert.ok(evidenceRows.some(row=>row.includes('Manufacturer PCB pad')))
    await dialog.getByText('Per-terminal verification',{exact:true}).click()
    const labels=await dialog.locator('.pin-map-entry').evaluateAll(nodes=>nodes.map(n=>({id:n.dataset.pinId,label:n.querySelector('text').textContent,detail:n.querySelector('title').textContent})))
    for(const p of board.pins){
     const label=labels.find(l=>l.id===p.id)
     assert.equal(label.label,p.label);assert.ok(label.detail.includes(p.boardPad))
     if(p.seriesPath)assert.ok(label.detail.includes('Via '+p.seriesPath.element+' to '+p.seriesPath.toNet))
    }
    const screenshot=board.name.replace(/[^a-z0-9]+/gi,'-')+'.png'
    await page.screenshot({path:out+'/'+screenshot})
    await dialog.getByRole('button',{name:'Close'}).click()
    const connected=[]
    const candidates=board.pins.filter(p=>p.status==='board-position-matched')
    for(const pin of candidates){
     const index=info.pins.findIndex(p=>p.id===pin.id)
     const click=async(i,j)=>{
      const target=page.locator('#map [data-node="'+i+'"][data-pad="'+j+'"]')
      const r=await target.boundingBox();assert.ok(r&&r.width>0)
      await page.mouse.click(r.x+r.width/2,r.y+r.height/2)
     }
     await click(1,index);await click(0,0)
     const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
     assert.ok(wires.some(pair=>pair.some(n=>n.i===1&&n.pad===pin.id)&&pair.some(n=>n.i===0&&n.pad===info.anchor.pin)),'No wire for '+pin.boardPad)
     connected.push(pin.boardPad)
    }
    assert.deepEqual(errors,[])
    results.push({variant:board.variant,artwork:info.assetStatus,sourcePcbLayout:info.layout,headerPositions:board.pins.filter(p=>p.status==='board-position-matched').length,portNets:board.pins.filter(p=>p.status.includes('unverified')).length,connected,screenshot,canvasScreenshot})
   }finally{await page.close()}
  }
  fs.writeFileSync(out+'/report.json',JSON.stringify({transport:'real loopback HTTP and mouse',results},null,2)+'\n')
  console.log(JSON.stringify(results))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

