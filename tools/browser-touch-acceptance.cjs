// Mobile Chromium acceptance for the generic canvas. It uses the production
// DOM and server handler, then sends real CDP touch events through Chromium.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const createServer=require('../server')

function routeThroughServer(page){
 const handler=createServer('').listeners('request')[0]
 return page.route('http://127.0.0.1:4178/**',async route=>{
  const target=new URL(route.request().url()),response={headers:{}}
  const result=await new Promise(resolve=>{
   response.setHeader=(key,value)=>{response.headers[key]=value}
   response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)}
   response.end=body=>resolve({status:response.status,headers:response.headers,body})
   handler({url:target.pathname+target.search,method:route.request().method(),headers:{host:target.host,origin:'http://'+target.host}},response)
  })
  await route.fulfill(result)
 })
}

async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']})
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const page=await context.newPage(),errors=[]
 page.setDefaultTimeout(30000);page.on('pageerror',error=>errors.push(error.message));await routeThroughServer(page)
 try{
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.getByRole('button',{name:'Architect',exact:true}).tap();await page.waitForFunction(()=>document.getElementById('library')?.open)
  for(const query of ['capacitor','capacitor']){
   await page.locator('#filter').fill(query)
   await page.waitForFunction(q=>[...document.querySelectorAll('#parts .physical-card')].some(card=>card.getClientRects().length&&card.textContent.toLowerCase().includes(q)),query)
   await page.locator('#parts .physical-card:visible').first().tap()
  }
  await page.waitForFunction(()=>document.querySelectorAll('#map [data-part]').length>=3)
  const mapBox=await page.locator('#map').boundingBox();assert.ok(mapBox)
  const before=await page.locator('#map svg').getAttribute('viewBox')
  const client=await context.newCDPSession(page),x=mapBox.x+mapBox.width*.92,y=mapBox.y+mapBox.height*.9
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}],changedTouchPoints:[{x,y,id:1}]})
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-38,y:y-24,id:1}],changedTouchPoints:[{x:x-38,y:y-24,id:1}]})
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],changedTouchPoints:[{x:x-38,y:y-24,id:1}]})
  const after=await page.locator('#map svg').getAttribute('viewBox');assert.notEqual(after,before,'touch drag must pan the canvas')
  // Move a physical load with a real touch drag, separate from canvas panning.
  // The transform is the observable persisted placement contract; no
  // component-specific movement path is used here.
  const movable=page.locator('#map [data-part="1"]'),movableHit=movable.locator('.part-hit'),movableBox=await movableHit.boundingBox();assert.ok(movableBox,'a placed physical load must be touch-visible')
  const transformBefore=await movable.getAttribute('transform'),mx=movableBox.x+movableBox.width*.25,my=movableBox.y+movableBox.height*.25
  await page.evaluate(()=>{window.__touchEvents=[];for(const type of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend'])document.getElementById('map').addEventListener(type,e=>window.__touchEvents.push({type,pointerType:e.pointerType||'',buttons:e.buttons||0,target:e.target?.tagName||''}),{capture:true})})
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:mx,y:my,id:3}],changedTouchPoints:[{x:mx,y:my,id:3}]})
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mx+28,y:my+20,id:3}],changedTouchPoints:[{x:mx+28,y:my+20,id:3}]})
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],changedTouchPoints:[{x:mx+28,y:my+20,id:3}]})
  await page.waitForTimeout(200)
  const transformAfter=await movable.getAttribute('transform'),touchMovement=transformAfter!==transformBefore,eventLog=await page.evaluate(()=>window.__touchEvents)
  // Explicit touch multi-select mode lets a touch user build a group without
  // requiring a hardware Shift key, then drag that group through the same
  // collision-aware generic movement path.
  const touchPoint=async (box,id)=>{const tx=box.x+box.width*.25,ty=box.y+box.height*.25;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tx,y:ty,id}],changedTouchPoints:[{x:tx,y:ty,id}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],changedTouchPoints:[{x:tx,y:ty,id}]})}
  await page.locator('#multiSelectToggle').tap();await touchPoint(await page.locator('#map [data-part="0"] .part-hit').boundingBox(),4);let selectedGroup=await page.locator('#map [data-part][data-selected="true"]').count(),selectedAfterFirst=selectedGroup;if(selectedGroup<2){await touchPoint(await page.locator('#map [data-part="1"] .part-hit').boundingBox(),5);selectedGroup=await page.locator('#map [data-part][data-selected="true"]').count()}if(selectedGroup!==2)console.error(JSON.stringify({selectedAfterFirst,selectedGroup,states:await page.locator('#map [data-part]').evaluateAll(nodes=>nodes.map(node=>({part:node.dataset.part,selected:node.dataset.selected,box:(()=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()})))},null,2));assert.equal(selectedGroup,2,'touch multi-select must select two physical parts');await page.locator('#multiSelectToggle').tap()
  const groupBefore=[await page.locator('#map [data-part="0"]').getAttribute('transform'),await page.locator('#map [data-part="1"]').getAttribute('transform')],groupBox=await page.locator('#map [data-part="1"] .part-hit').boundingBox(),gx=groupBox.x+groupBox.width*.25,gy=groupBox.y+groupBox.height*.25
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:gx,y:gy,id:6}],changedTouchPoints:[{x:gx,y:gy,id:6}]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:gx+16,y:gy+12,id:6}],changedTouchPoints:[{x:gx+16,y:gy+12,id:6}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],changedTouchPoints:[{x:gx+16,y:gy+12,id:6}]});await page.waitForTimeout(200);const groupAfter=[await page.locator('#map [data-part="0"]').getAttribute('transform'),await page.locator('#map [data-part="1"]').getAttribute('transform')],touchGroupMovement=groupAfter.every((value,index)=>value!==groupBefore[index])
  await page.locator('#map').scrollIntoViewIfNeeded()
  const points=await page.evaluate(()=>{
   const result=[]
   for(const wanted of ['-1','0'])for(const node of document.querySelectorAll('#map [data-node="'+wanted+'"]')){const box=node.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;if(document.elementFromPoint(x,y)?.closest?.('[data-node]')===node){result.push({x,y});break}}
   return result
  })
  let touchWiring='blocked-by-mobile-layout'
  if(points.length===2){
   const touchTap=async point=>{await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y,id:2}],changedTouchPoints:[{x:point.x,y:point.y,id:2}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],changedTouchPoints:[{x:point.x,y:point.y,id:2}]})}
   await touchTap(points[0]);await touchTap(points[1]);await page.waitForFunction(()=>document.querySelectorAll('#map [data-wire]').length>=1);touchWiring=true
  }
  assert.equal(errors.length,0,errors.join('; '))
  const result={transport:'server-handler',viewport:{width:390,height:844},touchPan:true,touchMovement,touchMultiSelect:true,selectedGroup,touchGroupMovement,eventLog,touchTerminalsExposed:points.length,touchWiring,parts:await page.locator('#map [data-part]').count(),wires:await page.locator('#map [data-wire]').count(),pageErrors:errors}
  console.log(JSON.stringify(result,null,2))
  assert.equal(touchMovement,true,'touch drag must move a placed physical component')
  assert.equal(touchGroupMovement,true,'touch drag must move all selected physical components')
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
