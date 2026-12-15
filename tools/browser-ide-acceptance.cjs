const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')
const createServer=require('../server')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 // The production registry contains several megabytes of definitions. Keep
 // the harness bounded, but allow Chromium enough time to parse the real
 // application before declaring startup or a DOM assertion failed.
 page.setDefaultTimeout(30000)
 const handler=createServer('').listeners('request')[0]
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('http://127.0.0.1:4178/**',async route=>{
  const request=new URL(route.request().url()),response={headers:{}}
  const result=await new Promise(resolve=>{
   response.setHeader=(key,value)=>{response.headers[key]=value}
   response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)}
   response.end=body=>resolve({status:response.status,headers:response.headers,body})
   handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)
  })
  await route.fulfill(result)
 })
 await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded',timeout:30000})
 await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
 assert.equal(await page.locator('#ideFrame').count(),1)
 assert.equal(await page.locator('#workspaceSurface').count(),1)
 assert.equal(await page.locator('#componentRail').count(),1)
 assert.equal(await page.locator('#inspectorRail').count(),1)
 assert.equal(await page.locator('#instrumentDrawer').count(),1)
 await page.getByRole('button',{name:'Architect'}).click()
 await page.waitForFunction(()=>document.getElementById('library')?.open&&document.getElementById('filter')?.getClientRects().length>0)
 const queries=['resistor','resistor','capacitor','HC-SR04','XL6009','battery','DRV8833','ESP32-S3']
 const selected=[]
 async function placeQuery(query){
  const profile=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q,{limit:1})[0]||null,query)
  assert.ok(profile,`registry returned no physical match for ${query}`)
  selected.push({query,name:profile.name,id:profile.id,source:profile.sourceName,terminals:profile.pads.length})
  await page.locator('#library').evaluate(el=>{el.open=true;el.dispatchEvent(new Event('toggle'))})
  await page.locator('#filter').fill(profile.name)
  await page.waitForFunction(name=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.getClientRects().length&&card.querySelector('b')?.textContent===name),profile.name)
  const card=page.locator('#parts .physical-card:visible').filter({hasText:profile.name}).first()
  assert.equal(await card.count(),1,`exact variant card missing for ${profile.name}`)
  await card.click()
  await page.waitForTimeout(30)
 }
 const before=await page.locator('#map [data-part]').count()
 for(const query of queries)await placeQuery(query)
 await page.waitForFunction(({before,added})=>document.querySelectorAll('#map [data-part]').length>=before+added,{before,added:queries.length})
 const after=await page.locator('#map [data-part]').count()
 assert.equal(after,before+queries.length)
 const visible=await page.evaluate(()=>[...document.querySelectorAll('#map [data-part]')].map(el=>{const b=el.getBBox();return {part:el.dataset.part,width:b.width,height:b.height}}))
 assert.equal(visible.length,after)
 assert.ok(visible.every(part=>part.width>0&&part.height>0),'every placed component must have visible physical bounds')
 const lastIndex=queries.length-1
 const movedPart=page.locator(`#map [data-part="${lastIndex}"]`)
 const box=await movedPart.boundingBox();assert.ok(box)
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+180,box.y+box.height/2+40);await page.mouse.up()
 await page.locator('#pick').selectOption('5')
 await page.locator('#rotatePart').click()
 const nodes=page.locator('#map [data-node]')
 assert.ok(await nodes.count()>=selected.reduce((n,p)=>n+p.terminals,0),'placed terminals are not all rendered')
 const firstPad=page.locator('#map [data-node="-1"][data-pad="0"]'),secondPad=page.locator('#map [data-node="0"][data-pad="0"]')
 await firstPad.click();await secondPad.click()
 await page.waitForFunction(()=>document.querySelectorAll('#map [data-wire]').length>=1)
 const viewBeforeZoom=await page.locator('#map svg').getAttribute('viewBox')
 await page.locator('#plus').click()
 const viewAfterZoom=await page.locator('#map svg').getAttribute('viewBox')
 assert.notEqual(viewAfterZoom,viewBeforeZoom,'zoom control must change the canvas view')
 const emptyPoint=await page.evaluate(()=>{
  const rect=document.getElementById('map').getBoundingClientRect()
  for(let y=rect.top+18;y<rect.bottom-18;y+=18)for(let x=rect.left+18;x<rect.right-18;x+=18){
   const target=document.elementFromPoint(x,y)
   if(target?.closest('#map')&&!target.closest('[data-part],[data-node],[data-wire]'))return {x,y}
  }
  return null
 })
 assert.ok(emptyPoint,'canvas must expose an empty pan surface')
 const viewBeforePan=viewAfterZoom
 await page.mouse.move(emptyPoint.x,emptyPoint.y);await page.mouse.down();await page.mouse.move(emptyPoint.x-30,emptyPoint.y-20);await page.mouse.up()
 const viewAfterPan=await page.locator('#map svg').getAttribute('viewBox')
 assert.notEqual(viewAfterPan,viewBeforePan,'dragging empty canvas must pan the view')
 const wired=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.ok(wired.loads.length===queries.length)
 assert.ok(wired.wires.length>=1)
 assert.equal(wired.loads[5].angle,90,'rotation must persist in project state')
 const removedBefore=await page.locator('#map [data-part]').count()
 await page.locator('#pick').selectOption(String(lastIndex));await page.locator('#remove').click()
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count-1,removedBefore)
 const removedCount=await page.locator('#map [data-part]').count()
 await page.locator('#undo').click();await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count+1,removedCount)
 const restoredCount=await page.locator('#map [data-part]').count()
 await page.locator('#redo').click();await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count-1,restoredCount)
 const afterRedo=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.equal(afterRedo.loads.length,queries.length-1)
 assert.equal(afterRedo.loads[5].angle,90)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
 await page.getByRole('button',{name:'Architect'}).click()
 await page.waitForFunction(()=>document.getElementById('library')?.open&&document.getElementById('filter')?.getClientRects().length>0)
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count,afterRedo.loads.length+1)
 const reopened=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.equal(reopened.loads.length,afterRedo.loads.length)
 assert.equal(reopened.wires.length,afterRedo.wires.length)
 assert.equal(reopened.loads[5].angle,90)
 const reopenedVisible=await page.evaluate(()=>[...document.querySelectorAll('#map [data-part]')].every(el=>{const b=el.getBBox();return b.width>0&&b.height>0}))
 assert.ok(reopenedVisible,'reopened physical components must remain visible')
 const visualDir=path.join(process.cwd(),'.review','visual')
 fs.mkdirSync(visualDir,{recursive:true})
 await page.screenshot({path:path.join(visualDir,'ide-1366.png'),fullPage:false})
 await page.setViewportSize({width:1920,height:1080})
 await page.screenshot({path:path.join(visualDir,'ide-1920.png'),fullPage:false})
 const evidence={viewports:[{width:1366,height:768},{width:1920,height:1080}],shell:true,libraryVisible:true,selected,placement:{before,after,afterRemoval:removedCount,afterUndo:restoredCount,afterRedo:await page.locator('#map [data-part]').count()},visibleParts:visible.length,reopenedVisible,terminals:await page.locator('#map [data-node]').count(),wires:reopened.wires.length,persistedLoads:reopened.loads.length,rotation:reopened.loads[5].angle,zoomPan:true,undoRedo:true,reloaded:true,pageErrors:errors}
 fs.writeFileSync(path.join(process.cwd(),'browser-ide-acceptance.json'),JSON.stringify(evidence,null,2)+'\n')
 await browser.close()
 console.log(JSON.stringify(evidence))
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
