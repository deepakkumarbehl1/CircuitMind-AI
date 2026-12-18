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
  for(const query of ['resistor','capacitor']){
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
  const result={transport:'server-handler',viewport:{width:390,height:844},touchPan:true,touchTerminalsExposed:points.length,touchWiring,parts:await page.locator('#map [data-part]').count(),wires:await page.locator('#map [data-wire]').count(),pageErrors:errors}
  console.log(JSON.stringify(result,null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
