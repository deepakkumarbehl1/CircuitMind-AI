const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')
const createServer=require('../server')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try {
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
 await page.locator('#projectMenu>summary').click()
 await page.locator('#themeToggle').click()
 assert.equal(await page.locator('#appearanceDialog').evaluate(el=>el.open),true)
 assert.ok(await page.locator('#appearanceTheme option').count()>=14)
 assert.ok(await page.locator('#appearanceTheme option').filter({hasText:'Soft Ivory'}).count())
 assert.ok(await page.locator('#appearanceTheme option').filter({hasText:'Nature Green'}).count())
 await page.locator('#appearanceTheme').selectOption({label:'Engineering Blueprint'})
 assert.equal(await page.locator('body').getAttribute('data-theme'),'Engineering Blueprint')
 await page.locator('#appearanceAdvanced').evaluate(el=>el.open=true)
 await page.locator('[data-format="rgb"]').first().fill('rgb(24, 32, 40)')
 await page.locator('[data-format="rgb"]').first().dispatchEvent('change')
 await page.locator('#canvasPattern').selectOption('dots')
 await page.locator('#gridSpacing').fill('32');await page.locator('#gridOpacity').fill('0.35');await page.locator('#gridVisible').uncheck()
 const appearance=await page.evaluate(()=>({theme:document.body.dataset.theme,pattern:document.body.dataset.canvasPattern,visible:document.body.dataset.gridVisible,spacing:getComputedStyle(document.documentElement).getPropertyValue('--grid-size').trim(),stored:JSON.parse(localStorage.cmAppearance)}))
 assert.equal(appearance.theme,'Engineering Blueprint');assert.equal(appearance.pattern,'dots');assert.equal(appearance.visible,'false');assert.equal(appearance.spacing,'32px');assert.equal(appearance.stored.pattern,'dots')
 await page.locator('#appearanceDialog button[value=cancel]').click()
 await page.locator('#nav [data-go="Architect"]').click()
 if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
 await page.waitForFunction(()=>document.getElementById('library')?.open&&document.getElementById('filter')?.getClientRects().length>0)
 // The production library is loaded on first opening. A visible drawer can
 // precede the completion of its data and catalog scripts.
 await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary),null,{timeout:60000})
 const queries=['resistor','resistor','capacitor','HC-SR04','XL6009','battery','DRV8833','ESP32-S3']
 const selected=[]
 async function placeQuery(query){
  const profile=await page.evaluate(q=>window.CircuitMindPhysicalLibrary.search(q,{limit:1})[0]||null,query)
  assert.ok(profile,`registry returned no physical match for ${query}`)
  selected.push({query,name:profile.name,id:profile.id,source:profile.sourceName,terminals:profile.pads.length})
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill(profile.name)
  await page.waitForFunction(name=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.getClientRects().length&&card.querySelector('b')?.textContent===name),profile.name)
  const card=page.locator('[data-profile-id="'+profile.id+'"]:visible').first()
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
 const placementCollisions=await page.evaluate(()=>{
  const boxes=[...document.querySelectorAll('#map [data-part]')].map(el=>{const b=el.getBoundingClientRect();return {left:b.left,top:b.top,right:b.right,bottom:b.bottom,part:el.dataset.part}})
  const overlaps=[]
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)if(boxes[i].left<boxes[j].right&&boxes[j].left<boxes[i].right&&boxes[i].top<boxes[j].bottom&&boxes[j].top<boxes[i].bottom)overlaps.push([boxes[i].part,boxes[j].part])
  return overlaps
 })
 assert.deepEqual(placementCollisions,[],'generic placement must not overlap physical component bounds')
 const labelCollisions=await page.evaluate(()=>[...document.querySelectorAll('#map [data-terminal-group]')].reduce((total,group)=>{const boxes=[...group.querySelectorAll('.terminal-label')].map(label=>label.getBBox());for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)if(boxes[i].x<boxes[j].x+boxes[j].width&&boxes[j].x<boxes[i].x+boxes[i].width&&boxes[i].y<boxes[j].y+boxes[j].height&&boxes[j].y<boxes[i].y+boxes[i].height)total++;return total},0))
 assert.equal(labelCollisions,0,'terminal labels must not overlap within a component')
 const visualLabelMetrics=await page.evaluate(()=>{
  const overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
  const rect=node=>{const box=node.getBoundingClientRect();return {left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}}
  let artworkObstructions=0,terminalObstructions=0,visibleLabels=0,componentNameObstructions=0,visibleComponentNames=0;const artworkDetails=[],terminalDetails=[]
  for(const label of document.querySelectorAll('#map .terminal-label')){
   const labelBox=rect(label);if(labelBox.width<=0||labelBox.height<=0)continue
   visibleLabels++
   const group=label.closest('[data-terminal-group]'),partIndex=group?.dataset.terminalGroup,part=document.querySelector('#map [data-part="'+partIndex+'"]')
   const artwork=[...(part?.children||[])].filter(node=>!node.classList.contains('part-hit')&&!node.classList.contains('terminal-indicator')&&!node.classList.contains('contact-hit')&&node.tagName.toLowerCase()!=='title'&&node.tagName.toLowerCase()!=='defs')
   if(artwork.some(node=>{const box=node.getBoundingClientRect();return box.width>0&&box.height>0&&overlap(labelBox,rect(node))})){artworkObstructions++;const hit=artwork.find(node=>{const box=node.getBoundingClientRect();return box.width>0&&box.height>0&&overlap(labelBox,rect(node))});artworkDetails.push({partIndex,label:label.textContent,labelBox,artwork:{tag:hit?.tagName,class:hit?.getAttribute('class'),box:hit?rect(hit):null}})}
   if([...group?.querySelectorAll('.terminal-indicator>circle')||[]].some(node=>overlap(labelBox,rect(node)))){terminalObstructions++;terminalDetails.push({partIndex,label:label.textContent,labelBox})}
  }
  for(const label of document.querySelectorAll('#map .component-label')){
   const labelBox=rect(label);if(labelBox.width<=0||labelBox.height<=0)continue;visibleComponentNames++
   const part=label.closest('[data-part]'),art=[...(part?.children||[])].filter(node=>node!==label&&!node.classList.contains('part-hit')&&!node.classList.contains('terminal-indicator')&&node.tagName.toLowerCase()!=='defs')
   const group=part?.parentElement?.querySelector('[data-terminal-group="'+part?.dataset.part+'"]')
   if(art.some(node=>{const box=node.getBoundingClientRect();return box.width>0&&box.height>0&&overlap(labelBox,rect(node))}))componentNameObstructions++
   if([...group?.querySelectorAll('.terminal-indicator>circle')||[]].some(node=>overlap(labelBox,rect(node))))componentNameObstructions++
  }
  return {visibleLabels,artworkObstructions,terminalObstructions,visibleComponentNames,componentNameObstructions,artworkDetails,terminalDetails}
 })
 assert.ok(visualLabelMetrics.visibleLabels>0,'placed components must expose inspectable terminal labels')
 assert.equal(visualLabelMetrics.artworkObstructions,0,'terminal labels must not obscure component artwork '+JSON.stringify(visualLabelMetrics.artworkDetails))
 assert.equal(visualLabelMetrics.terminalObstructions,0,'terminal labels must not obscure terminal indicators')
 assert.equal(visualLabelMetrics.componentNameObstructions,0,'component names must not obscure artwork or terminals')
 const terminalGeometry=await page.evaluate(()=>({visibleRadii:[...document.querySelectorAll('#map .terminal-indicator>circle')].map(node=>Number(node.getAttribute('r'))),hitRadii:[...document.querySelectorAll('#map .contact-hit')].map(node=>Number(node.getAttribute('r')))}))
 assert.ok(terminalGeometry.visibleRadii.every(radius=>radius<=6),'visible terminal indicators must stay compact')
 assert.ok(terminalGeometry.hitRadii.every((radius,index)=>radius>=terminalGeometry.visibleRadii[index*2]||radius>=4),'interaction targets must remain independently hittable')
 // Arrange the imported parts as an editing fixture after testing automatic placement.
 // Three separate columns provide room for alignment, distribution and nudging.
 await page.evaluate(()=>{
  const circuit=CircuitMindStudio.getCircuit()
  let x=64
  circuit.loads.forEach((part,i)=>{
   if(i===3)x=64
   part.x=x;part.y=i<3?64+32*i:448
   x+=Math.ceil((Parts.model(part).w+96)/16)*16
  })
  edit();fit()
 })
 async function editTool(id,operation='click',value){
  const menu=page.locator('.canvas-more')
  if(!(await menu.evaluate(el=>el.open)))await menu.locator('summary').click()
  await page.locator('#'+id)[operation](value)
  if(await menu.evaluate(el=>el.open))await menu.locator('summary').click()
 }
 async function selectBody(index,extend=false){
  const point=await page.evaluate(i=>{
   const hit=document.querySelector('#map [data-part="'+i+'"] .part-hit'),box=hit.getBoundingClientRect()
   for(const yf of [.5,.35,.7,.12,.9])for(const xf of [.5,.35,.7,.12,.9]){
    const x=box.left+box.width*xf,y=box.top+box.height*yf
    if(document.elementFromPoint(x,y)===hit&&!padAtPoint(x,y))return {x,y}
   }
   throw Error('No exposed artwork for part '+i)
  },index)
  if(extend)await page.keyboard.down('Shift')
  try{await page.mouse.click(point.x,point.y)}finally{if(extend)await page.keyboard.up('Shift')}
 }
 const editing={}
 await selectBody(0)
 await selectBody(1,true)
 editing.multiSelected=await page.locator('#map [data-part][data-selected="true"]').count()
 assert.ok(editing.multiSelected>=2,'shift-click must select multiple physical components')
 const duplicateBefore=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.length)
 await editTool('duplicatePart')
 await page.waitForFunction(count=>window.CircuitMindStudio.getCircuit().loads.length===count+2,duplicateBefore)
 editing.duplicated=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.length)
 assert.equal(editing.duplicated,duplicateBefore+2,'duplicate must create independent copies for the selected group')
 await editTool('undo')
 await page.waitForFunction(count=>window.CircuitMindStudio.getCircuit().loads.length===count,duplicateBefore)
 editing.duplicateUndo=true
 await selectBody(0)
 await selectBody(1,true)
 const nudgeBefore=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.slice(0,2).map(load=>({x:load.x,y:load.y})))
 await page.locator('#map').focus();await page.keyboard.press('ArrowRight')
 await page.waitForFunction(before=>window.CircuitMindStudio.getCircuit().loads.slice(0,2).every((load,index)=>load.x>=before[index].x+16),nudgeBefore)
 editing.groupNudge=true
 await selectBody(1);await page.locator('#map').focus();await page.keyboard.press('ArrowDown')
 await selectBody(0);await selectBody(1,true)
 await editTool('alignTop')
 const arrangement=await page.evaluate(()=>({hint:document.querySelector('#hint').textContent,selected:[...selectedParts],parts:d.loads.slice(0,3).map(l=>[l.x,l.y])}))
 const aligned=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.slice(0,2).map(load=>load.y))
 assert.equal(new Set(aligned).size,1,'alignment control must align selected physical components '+JSON.stringify(arrangement))
 editing.alignment=true
  await selectBody(0)
  await selectBody(1,true)
  await selectBody(2,true)
  await editTool('distributeX')
  const distributed=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.slice(0,3).map(load=>load.x).sort((a,b)=>a-b))
  assert.equal(new Set(distributed).size,3,'distribution must keep three selected components distinct')
  assert.ok(Math.abs((distributed[1]-distributed[0])-(distributed[2]-distributed[1]))<=16,'distribution must space the selected components evenly')
  editing.distribution=true
 await selectBody(0)
 await editTool('lockPart')
 await page.waitForFunction(()=>document.querySelector('#map [data-part="0"]')?.dataset.locked==='true')
 const lockedPosition=await page.evaluate(()=>{const l=window.CircuitMindStudio.getCircuit().loads[0];return {x:l.x,y:l.y}})
 const lockedBox=await page.locator('#map [data-part="0"]').boundingBox();assert.ok(lockedBox)
 await page.mouse.move(lockedBox.x+lockedBox.width/2,lockedBox.y+lockedBox.height/2);await page.mouse.down();await page.mouse.move(lockedBox.x+lockedBox.width/2+32,lockedBox.y+lockedBox.height/2+20);await page.mouse.up()
 const lockedAfter=await page.evaluate(()=>{const l=window.CircuitMindStudio.getCircuit().loads[0];return {x:l.x,y:l.y}})
 assert.deepEqual(lockedAfter,lockedPosition,'locked component must not move during a pointer drag')
 editing.locked=true;editing.lockedPositionPreserved=true
 await editTool('lockPart');await page.waitForFunction(()=>document.querySelector('#map [data-part="0"]')?.dataset.locked==='false')
 const snap=page.locator('#snapToggle');assert.equal(await snap.getAttribute('aria-pressed'),'true');await editTool('snapToggle');assert.equal(await snap.getAttribute('aria-pressed'),'false');assert.equal(await page.evaluate(()=>localStorage.cmCanvasSnap),'off');await editTool('snapToggle');assert.equal(await snap.getAttribute('aria-pressed'),'true');editing.snapPersistence=true
 const lastIndex=queries.length-1
 const snapBefore=await page.evaluate(index=>{const load=window.CircuitMindStudio.getCircuit().loads[index];return {x:load.x,y:load.y}},lastIndex)
 const drag=await page.evaluate(index=>{
  const map=document.getElementById('map').getBoundingClientRect()
  const hit=document.querySelector('#map [data-part="'+index+'"] .part-hit'),box=hit.getBoundingClientRect()
  const others=[...document.querySelectorAll('#map [data-part] .part-hit')].filter(el=>el!==hit).map(el=>el.getBoundingClientRect())
  let start=null
  for(const yf of [.5,.35,.7,.12,.9])for(const xf of [.5,.35,.7,.12,.9]){
   const x=box.left+box.width*xf,y=box.top+box.height*yf
   if(document.elementFromPoint(x,y)===hit)start={x,y}
  }
  if(!start)return null
  for(let radius=48;radius<=400;radius+=24)for(const [dx,dy] of [[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,-radius]]){
   const moved={left:box.left+dx,right:box.right+dx,top:box.top+dy,bottom:box.bottom+dy}
   if(moved.left<map.left+20||moved.right>map.right-20||moved.top<map.top+20||moved.bottom>map.bottom-20)continue
   if(others.some(b=>moved.left<b.right+12&&moved.right>b.left-12&&moved.top<b.bottom+12&&moved.bottom>b.top-12))continue
   return {start,end:{x:start.x+dx,y:start.y+dy}}
  }
  return null
 },lastIndex)
 assert.ok(drag,'an exposed component body and clear drag destination are required')
 await page.mouse.move(drag.start.x,drag.start.y);await page.mouse.down();await page.mouse.move(drag.end.x,drag.end.y,{steps:5});await page.mouse.up()
  const snapAfter=await page.evaluate(index=>{const load=window.CircuitMindStudio.getCircuit().loads[index];return {x:load.x,y:load.y}},lastIndex)
  assert.notDeepEqual(snapAfter,snapBefore,'pointer movement must update the component position '+JSON.stringify({drag,snapBefore,snapAfter,hint:await page.locator('#hint').innerText()}))
  assert.equal(Math.round(snapAfter.x/16)*16,snapAfter.x,'pointer movement must land on the 16-unit snap grid')
  assert.equal(Math.round(snapAfter.y/16)*16,snapAfter.y,'pointer movement must land on the 16-unit snap grid')
  editing.pointerSnap=true
 await editTool('pick','selectOption','5')
 await editTool('rotatePart')
 const nodes=page.locator('#map [data-node]')
 assert.ok(await nodes.count()>=selected.reduce((n,p)=>n+p.terminals,0),'placed terminals are not all rendered')
 await page.locator('#map').scrollIntoViewIfNeeded()
 const terminalPair=await page.evaluate(()=>{const nodes=[...document.querySelectorAll('#map [data-node]')];for(const a of nodes){const ar=a.getBoundingClientRect(),ap={x:ar.left+ar.width/2,y:ar.top+ar.height/2};if(document.elementFromPoint(ap.x,ap.y)?.closest?.('[data-node]')!==a)continue;for(const b of nodes){if(a===b||a.dataset.node===b.dataset.node)continue;const br=b.getBoundingClientRect(),bp={x:br.left+br.width/2,y:br.top+br.height/2};if(document.elementFromPoint(bp.x,bp.y)?.closest?.('[data-node]')===b)return {a:{node:a.dataset.node,pad:a.dataset.pad},b:{node:b.dataset.node,pad:b.dataset.pad}}}}return null})
 assert.ok(terminalPair,'two exposed terminals from different components are required for wiring acceptance')
 const firstPad=page.locator(`#map [data-node="${terminalPair.a.node}"][data-pad="${terminalPair.a.pad}"]`),secondPad=page.locator(`#map [data-node="${terminalPair.b.node}"][data-pad="${terminalPair.b.pad}"]`)
 await firstPad.click({force:true})
 assert.equal(await page.locator('#map .wire-preview').count(),1,'first terminal click must arm click-to-connect preview')
 await secondPad.click({force:true})
 await page.waitForFunction(()=>document.querySelectorAll('#map [data-wire]').length>=1)
 const wirePoint=await page.evaluate(()=>{
  for(const path of document.querySelectorAll('#map .wire-hit')){
   for(const fraction of [.5,.35,.65,.2,.8,.1,.9]){
    const point=path.getPointAtLength(path.getTotalLength()*fraction).matrixTransform(path.getScreenCTM())
    const hits=document.elementsFromPoint(point.x,point.y)
    if(!hits.some(el=>el.closest?.('[data-node]'))&&hits.some(el=>el.closest?.('[data-wire]')))
     return {x:point.x,y:point.y}
   }
  }
  return null
 })
 assert.ok(wirePoint,'a visible wire segment must be available for highlighting')
 await page.keyboard.down('Shift')
 try{await page.mouse.click(wirePoint.x,wirePoint.y)}finally{await page.keyboard.up('Shift')}
 assert.equal(await page.locator('#map [data-wire][data-selected="true"]').count(),1,'shift-click must highlight the selected net')
 assert.match(await page.locator('#hint').innerText(),/Net highlighted/)
 await page.locator('#map').focus();await page.keyboard.press('Escape')
 assert.equal(await page.locator('#map [data-wire][data-selected="true"]').count(),0,'Escape must clear net highlighting')
 editing.netHighlight=true
 const viewBeforeZoom=await page.locator('#map svg').getAttribute('viewBox')
 await page.locator('#plus').click()
 const viewAfterZoom=await page.locator('#map svg').getAttribute('viewBox')
 assert.notEqual(viewAfterZoom,viewBeforeZoom,'zoom control must change the canvas view')
 await page.locator('#zoomSelection').click();const viewAfterSelection=await page.locator('#map svg').getAttribute('viewBox');assert.notEqual(viewAfterSelection,viewAfterZoom,'selection zoom must focus the active component')
 await editTool('resetView');assert.equal(await page.locator('#map svg').getAttribute('viewBox'),await page.locator('#map').evaluate(el=>'0 0 '+el.clientWidth+' '+el.clientHeight),'reset view must restore the canonical view')
 const viewBeforeWheel=await page.locator('#map svg').getAttribute('viewBox');const mapBox=await page.locator('#map').boundingBox();assert.ok(mapBox);await page.mouse.move(mapBox.x+mapBox.width*.7,mapBox.y+mapBox.height*.35);await page.mouse.wheel(0,-240);const viewAfterWheel=await page.locator('#map svg').getAttribute('viewBox');assert.notEqual(viewAfterWheel,viewBeforeWheel,'cursor-centered wheel zoom must change the canvas view')
 const emptyPoint=await page.evaluate(()=>{
  const rect=document.getElementById('map').getBoundingClientRect()
  for(let y=rect.top+18;y<rect.bottom-18;y+=18)for(let x=rect.left+18;x<rect.right-18;x+=18){
   const target=document.elementFromPoint(x,y)
   if(target?.closest('#map')&&!target.closest('[data-part],[data-node],[data-wire]'))return {x,y}
  }
  return null
 })
 assert.ok(emptyPoint,'canvas must expose an empty pan surface')
 const viewBeforePan=viewAfterWheel
 await page.mouse.move(emptyPoint.x,emptyPoint.y);await page.mouse.down();await page.mouse.move(emptyPoint.x-30,emptyPoint.y-20);await page.mouse.up()
 const viewAfterPan=await page.locator('#map svg').getAttribute('viewBox')
 assert.notEqual(viewAfterPan,viewBeforePan,'dragging empty canvas must pan the view')
 const wired=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.ok(wired.loads.length===queries.length)
 assert.ok(wired.wires.length>=1)
 assert.equal(wired.loads[5].angle,90,'rotation must persist in project state')
 const removedBefore=await page.locator('#map [data-part]').count()
 await editTool('pick','selectOption',String(lastIndex));await editTool('remove')
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count-1,removedBefore)
 const removedCount=await page.locator('#map [data-part]').count()
 await editTool('undo');await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count+1,removedCount)
 const restoredCount=await page.locator('#map [data-part]').count()
 await editTool('redo');await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count-1,restoredCount)
 const afterRedo=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.equal(afterRedo.loads.length,queries.length-1)
 assert.equal(afterRedo.loads[5].angle,90)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
 await page.locator('#nav [data-go="Architect"]').click()
 if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
 await page.waitForFunction(()=>document.getElementById('library')?.open&&document.getElementById('filter')?.getClientRects().length>0)
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count,afterRedo.loads.length)
 const reopened=await page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
 assert.equal(reopened.loads.length,afterRedo.loads.length)
 assert.equal(reopened.wires.length,afterRedo.wires.length)
 assert.equal(reopened.loads[5].angle,90)
 const reopenedVisible=await page.evaluate(()=>[...document.querySelectorAll('#map [data-part]')].every(el=>{const b=el.getBBox();return b.width>0&&b.height>0}))
 assert.ok(reopenedVisible,'reopened physical components must remain visible')
 // The physical registry is intentionally lazy-loaded. Verify that a
 // component outside the initial fixture remains searchable and placeable
 // after a full reload, not merely after the first Architect open.
 await page.locator('#filter').fill('XL6009')
 await page.waitForFunction(()=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.getClientRects().length&&/XL6009/i.test(card.querySelector('b')?.textContent||'')))
 const lazyCard=page.locator('#parts .physical-card:visible').filter({hasText:'XL6009'}).first()
 assert.equal(await lazyCard.count(),1,'lazy-loaded XL6009 variant must remain searchable after reload')
 const lazyBefore=await page.locator('#map [data-part]').count()
 await lazyCard.click()
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count+1,lazyBefore)
 const lazyPlaced=await page.locator('#map [data-part]').count()
 assert.equal(lazyPlaced,lazyBefore+1,'lazy-loaded component must be placeable after reload')
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
 await page.locator('#nav [data-go="Architect"]').click()
 if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
 await page.waitForFunction(()=>document.getElementById('library')?.open&&document.getElementById('filter')?.getClientRects().length>0)
 await page.waitForFunction(count=>document.querySelectorAll('#map [data-part]').length===count,lazyPlaced+0)
 const lazyReloaded=await page.locator('#map [data-part]').count()
 await page.locator('#filter').fill('XL6009')
 await page.waitForFunction(()=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.getClientRects().length&&/XL6009/i.test(card.querySelector('b')?.textContent||'')))
 const visualDir=process.env.CIRCUITMIND_EVIDENCE_DIR || path.join(process.cwd(),'.review','visual')
 fs.mkdirSync(visualDir,{recursive:true})
 await page.screenshot({path:path.join(visualDir,'ide-1366.png'),fullPage:false})
 await page.setViewportSize({width:1920,height:1080})
 await page.screenshot({path:path.join(visualDir,'ide-1920.png'),fullPage:false})
 const persistedAppearance=await page.evaluate(()=>({theme:document.body.dataset.theme,pattern:document.body.dataset.canvasPattern,visible:document.body.dataset.gridVisible,spacing:getComputedStyle(document.documentElement).getPropertyValue('--grid-size').trim()}))
 assert.equal(persistedAppearance.theme,'Engineering Blueprint');assert.equal(persistedAppearance.pattern,'dots');assert.equal(persistedAppearance.visible,'false');assert.equal(persistedAppearance.spacing,'32px')
 const evidence={viewports:[{width:1366,height:768},{width:1920,height:1080}],shell:true,appearance, persistedAppearance,libraryVisible:true,selected,visualLabelMetrics,editing,placement:{before,after,afterRemoval:removedCount,afterUndo:restoredCount,afterRedo:await page.locator('#map [data-part]').count()},lazyReload:{query:'XL6009',placedAfterReload:lazyPlaced,lazyReloadedParts:lazyReloaded,searchableAfterReload:true},visibleParts:visible.length,reopenedVisible,terminals:await page.locator('#map [data-node]').count(),wires:reopened.wires.length,persistedLoads:reopened.loads.length,rotation:reopened.loads[5].angle,zoomPan:true,undoRedo:true,reloaded:true,pageErrors:errors}
 fs.writeFileSync(path.join(process.env.CIRCUITMIND_EVIDENCE_DIR || process.cwd(),'browser-ide-acceptance.json'),JSON.stringify(evidence,null,2)+'\n')
 console.log(JSON.stringify(evidence))
 } finally { await browser.close() }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
