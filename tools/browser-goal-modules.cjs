const fs=require('node:fs'),net=require('node:net'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port;await new Promise(ok=>probe.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/current-goal/modules';fs.mkdirSync(out,{recursive:true})
 let browser;const results=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const requestedQuery=String(process.env.CIRCUITMIND_PROFILE_QUERY||'').trim()
  const moduleCases=process.env.CIRCUITMIND_PROFILE_ONLY?[]:requestedQuery?
   [[requestedQuery,String(process.env.CIRCUITMIND_PROFILE_MATCH||requestedQuery).trim()]]:
   [['XL6009','Flying Fish'],['OLED','OLED Monochrome 128x32 I2C'],['LED matrix','LED Matrix - Serial Interface'],['ESP32','Adafruit ESP32-S3 Reverse TFT Feather'],['HC-SR04','HC-SR04 Ultrasonic Distance Sensor']]
  for(const [query,match] of moduleCases){
   await page.goto('http://'+process.env.CIRCUITMIND_HOST+'/');await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   // Clear only the isolated test browser's local storage between cases.
   await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   await page.locator('#nav [data-go="Architect"]').click()
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   // The Studio shell opens before its lazy physical catalog is fetched.
   // Wait for the real registry before querying it; otherwise the test races
   // the same loading state that the visible drawer handles for users.
   await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary))
   await page.locator('#filter').fill(query)
   // A broad family query can be paginated before the requested exact variant.
   // Search the documented identity, then exercise that exact result in the UI.
   const profile=await page.evaluate(({match})=>{
    const p=window.CircuitMindPhysicalLibrary.search(match,{limit:50}).find(p=>p.name.includes(match)&&['complete-module','controller'].includes(p.profileKind))
    return p?{id:p.id,name:p.name,variant:p.variant,assetStatus:p.assetStatus,pads:p.pads}:null
   },{match})
   assert.ok(profile,'Missing exact module '+query)
   await page.locator('#filter').fill(profile.name)
   const card=page.locator('[data-profile-id="'+profile.id+'"]:visible').first();await card.waitFor();await card.locator('img').evaluate(img=>img.decode())
   const stem=query.toLowerCase().replace(/[^a-z0-9]+/g,'-')
   await page.screenshot({path:path.join(out,stem+'-search.png')});await card.click();await page.locator('#fit').click()
   let canvasExpansion=null
   if(query==='XL6009'){
    const toggle=page.locator('#studioCanvasExpand'),before=await page.locator('#map').evaluate(el=>el.getBoundingClientRect().width)
    assert.equal((await toggle.textContent()).trim(),'Widen canvas')
    await toggle.click();await page.waitForFunction(width=>document.querySelector('#map').getBoundingClientRect().width>width+100,before)
    const expanded=await page.locator('#map').evaluate(el=>el.getBoundingClientRect().width);canvasExpansion={before,expanded,gain:expanded-before}
    await page.screenshot({path:path.join(out,'wide-canvas.png')})
    await toggle.click();await page.waitForFunction(()=>document.querySelector('main').dataset.inspector!=='collapsed')
   }
   await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(im=>im.dataset.artworkLoaded==='true'))
   const mapping=await page.evaluate(()=>{
    const l=window.CircuitMindStudio.getCircuit().loads[0],p=window.CircuitMindParts.model(l),group=document.querySelector('#map [data-terminal-group="0"]')
    return {id:p.id,pins:p.pads.map(a=>({id:a.id,name:a.label,x:a.x,y:a.y})),evidence:{status:l.electricalEvidence?.status||'unverified',source:l.electricalEvidence?.source||null,unknownFields:l.electricalEvidence?.unknownFields||[]},rendered:[...group.querySelectorAll('[data-node]')].map(a=>({x:+a.getAttribute('cx'),y:+a.getAttribute('cy')})),labels:[...group.querySelectorAll('.terminal-label')].map(a=>a.textContent),leaders:[...group.querySelectorAll('.terminal-leader')].map(a=>{const p=a.getPointAtLength(0);return {x:p.x,y:p.y}})}
   })
   assert.equal(mapping.id,profile.id);assert.equal(mapping.rendered.length,profile.pads.length);assert.equal(mapping.labels.length,profile.pads.length,"Selected isolated module must show every pin label")
   mapping.rendered.forEach((a,i)=>{assert.equal(a.x,profile.pads[i].x);assert.equal(a.y,profile.pads[i].y)})
   assert.equal(mapping.leaders.length,profile.pads.length);mapping.leaders.forEach((p,i)=>{assert.ok(Math.abs(p.x-profile.pads[i].x)<.01&&Math.abs(p.y-profile.pads[i].y)<.01,'Label leader must start at its physical pin')})
   await page.screenshot({path:path.join(out,stem+'-placed.png')})
   const details=page.locator('#studioSelectedCard details').first();if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
   await page.locator('#studioFullPinMap').click();const dialog=page.locator('dialog.physical-pin-map');await dialog.waitFor()
   await page.screenshot({path:path.join(out,stem+'-pin-map.png')});await dialog.getByRole('button',{name:'Close'}).click()
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill('Resistor')
   const resistor=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Resistor',{limit:30}).find(p=>p.profileKind==='discrete-component'&&p.pads.length===2)?.id)
   assert.ok(resistor);await page.locator('[data-profile-id="'+resistor+'"]:visible').first().click();await page.locator('#fit').click()
   const pts=await page.evaluate(()=>{
    const out=[]
    for(let i=0;i<2;i++){
     const g=document.querySelector('#map [data-terminal-group="'+i+'"]'),nodes=[...g.querySelectorAll('[data-node]')]
     out.push(nodes.map(n=>{const p=new DOMPoint(+n.getAttribute('cx'),+n.getAttribute('cy')).matrixTransform(n.getScreenCTM());return {x:p.x,y:p.y,exposed:document.elementFromPoint(p.x,p.y)===n}}).find(p=>p.exposed))
    }
    return out
   })
   assert.ok(pts.every(Boolean),'No exposed physical terminal '+query)
   for(const p of pts)await page.mouse.click(p.x,p.y)
   await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===1)
   const before=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
   await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   await page.locator('#nav [data-go="Architect"]').click()
   assert.deepEqual(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires),before)
   results.push({query,id:profile.id,name:profile.name,variant:profile.variant,artwork:profile.assetStatus,terminalCount:profile.pads.length,electricalEvidence:mapping.evidence,renderedLabels:mapping.labels,physicalCoordinatesMatch:true,mouseWireAndReload:true,...(canvasExpansion?{canvasExpansion}: {})})
  }
  // Resolve the remaining legacy reference profiles from the registry itself,
  // rather than naming a component family in the harness. Confirm they reach
  // the real inspector as partial source-backed evidence, never as verified.
  await page.goto('http://'+process.env.CIRCUITMIND_HOST+'/');await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary))
  const legacyProfiles=await page.evaluate(()=>Object.keys(window.CircuitMindElectricalProfiles||{}).flatMap(key=>{
   const p=window.CircuitMindPhysicalLibrary.search(key,{limit:50}).find(item=>item.electricalProfileKey===key&&item.libraryElectricalEvidence?.status==='partial')
   return p?[{id:p.id,name:p.name,variant:p.variant,source:p.libraryElectricalEvidence.source}]:[]
  }))
  assert.equal(legacyProfiles.length,3,'All exact legacy references should resolve as partial profiles')
  const legacyInspector=[]
  for(const profile of legacyProfiles){
   console.log('Inspecting source-backed partial profile: '+profile.name)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(profile.name)
   const card=page.locator('[data-profile-id="'+profile.id+'"]:visible').first();await card.waitFor();await card.click()
   await page.locator('#studioSelectedEvidence').waitFor({state:'visible'})
   const evidenceDisclosure=page.locator('#studioSelectedEvidence');if(!(await evidenceDisclosure.evaluate(el=>el.open)))await evidenceDisclosure.locator('summary').click()
   const rendered=await page.locator('#studioSelectedEvidenceBody').innerText()
   const load=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.at(-1))
   assert.equal(load.electricalEvidence.status,'partial');assert.equal(load.electricalEvidence.source,profile.source)
   assert.match(rendered,/Source-backed · Partial evidence/);assert.ok(rendered.includes(profile.variant))
   legacyInspector.push({id:profile.id,name:profile.name,variant:profile.variant,status:load.electricalEvidence.status,source:load.electricalEvidence.source,unknownFields:load.electricalEvidence.unknownFields})
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({results,legacyInspector,errors,scope:'Source coordinates and actual mouse wiring; not independent manufacturer certification'},null,2)+'\n')
  console.log((results.length?`Verified ${results.length} component search, placement, pin-map, mouse-wiring and reload journey(s); `:'')+'verified three legacy source profiles in the real inspector')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
