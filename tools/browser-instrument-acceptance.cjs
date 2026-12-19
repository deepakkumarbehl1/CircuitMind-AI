const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const createServer=require('../server')
async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),page=await browser.newPage({viewport:{width:1366,height:768}})
 page.setDefaultTimeout(12000);const handler=createServer('').listeners('request')[0]
 await page.addInitScript(()=>{if(sessionStorage.getItem('__instrumentClean'))return;for(const key of ['cmWorkspace','cmSimulationState','cmInstrumentPanel'])localStorage.removeItem(key);sessionStorage.setItem('__instrumentClean','1')})
 await page.route('http://127.0.0.1:4178/**',async route=>{const request=new URL(route.request().url()),response={headers:{}};const result=await new Promise(resolve=>{response.setHeader=(key,value)=>response.headers[key]=value;response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)});await route.fulfill(result)})
 await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
 await page.getByRole('button',{name:'Architect',exact:true}).click()
 const drawer=page.locator('#instrumentDrawer'),panel=page.locator('#simulationPanel'),summary=panel.locator('summary');assert.equal(await page.locator('#instrumentPanelControls').count(),1);await page.getByRole('button',{name:'Tools'}).click();assert.equal(await panel.evaluate(el=>el.open),true)
 await page.locator('#simulationAnalysis').selectOption('transient');await page.getByRole('button',{name:'Minimize instruments'}).click();assert.equal(await drawer.getAttribute('data-minimized'),'true');assert.equal(await page.locator('#simulationAnalysis').inputValue(),'transient')
 await page.getByRole('button',{name:'Minimize instruments'}).click();assert.equal(await drawer.getAttribute('data-minimized'),'false');assert.equal(await page.locator('#simulationAnalysis').inputValue(),'transient')
 const before=await drawer.boundingBox();assert.ok(before);await page.mouse.move(before.x+100,before.y+14);await page.mouse.down();await page.mouse.move(before.x+150,before.y+54);await page.mouse.up();const after=await drawer.boundingBox();assert.ok(after&&Math.abs(after.x-before.x)>10&&Math.abs(after.y-before.y)>10)
 await page.getByRole('button',{name:'Close instruments'}).click();assert.equal(await drawer.isHidden(),true);await page.getByRole('button',{name:'Tools'}).click();assert.equal(await drawer.isHidden(),false);console.log('Instrument acceptance verified:',JSON.stringify({minimize:true,restore:true,dragged:true,closedAndRestored:true,state:'transient'}));await browser.close()
}
main().catch(error=>{console.error(error);process.exitCode=1})
