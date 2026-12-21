// Circuit-free Smart Hardware Advisor acceptance through the production DOM.
// The route uses the existing server handler so this remains reproducible when
// the environment blocks direct localhost sockets.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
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
 const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[],failed=[]
 page.on('pageerror',error=>errors.push(error.message));page.on('requestfailed',request=>failed.push(request.url()))
 try{
  await routeThroughServer(page)
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded',timeout:30000})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  // Load the physical registry without placing a circuit, then return to Learn.
  await page.getByRole('button',{name:'Architect',exact:true}).click()
  await page.waitForFunction(()=>Boolean(window.CircuitMindPhysicalLibrary?.stats?.searchIndexedDefinitions))
  // Mentor is an inspector-owned workflow; open Review's expandable tools group.
  await page.getByRole('button',{name:'Review',exact:true}).first().click()
  await page.locator('#reviewExtras > summary').click()
  await page.locator('#mentorDock > summary').click()
  await page.locator('#prePurchasePanel > summary').click()
  await page.locator('#prePurchaseComponents').fill('ESP32-S3, HC-SR04, DRV8833')
  await page.locator('#prePurchaseIntent').fill('Battery-powered distance robot')
  await page.locator('#prePurchaseController').fill('ESP32-S3')
  await page.locator('#prePurchasePowerType').fill('2S Li-ion')
  await page.locator('#prePurchaseVoltage').fill('7.4')
  await page.locator('#prePurchaseCurrent').fill('2')
  await page.locator('#prePurchaseInventory').fill('ESP32-S3')
  await page.getByRole('button',{name:'Analyze before wiring',exact:true}).click()
  await page.waitForFunction(()=>Boolean(window.CircuitMindHardwareAdvisorUI?.getLastReport?.()?.mode==='pre-purchase'))
  const report=await page.evaluate(()=>{const report=window.CircuitMindHardwareAdvisorUI.getLastReport();return {mode:report.mode,components:report.topology.components,findings:report.prePurchaseFindings.length,requirements:report.requirements.length,gaps:report.inventoryGaps.length,unknowns:report.requirements.filter(item=>item.class==='unknown').length}})
  assert.equal(report.mode,'pre-purchase')
  assert.equal(report.components,3)
  assert.ok(report.requirements>0)
  const resultText=await page.locator('#prePurchaseResults').textContent()
  assert.match(resultText,/Pre-purchase analysis is deterministic/)
  await page.getByRole('button',{name:'Shopping list',exact:true}).click()
  const mentorText=await page.locator('#mentorContent').textContent()
  assert.match(mentorText,/charger|supporting|inventory|Li-ion/i)
  assert.deepEqual(errors,[])
  assert.deepEqual(failed.filter(url=>!url.includes('favicon')),[])
  const evidence={transport:'server-handler',viewport:{width:1366,height:768},report,prePurchaseVisible:true,mentorShoppingVisible:Boolean(mentorText),pageErrors:errors,failedRequests:failed.filter(url=>!url.includes('favicon'))}
  fs.writeFileSync(path.join(process.cwd(),'browser-prepurchase-acceptance.json'),JSON.stringify(evidence,null,2)+'\n')
  console.log(JSON.stringify(evidence,null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(JSON.stringify({error:error.message},null,2));process.exitCode=1})
