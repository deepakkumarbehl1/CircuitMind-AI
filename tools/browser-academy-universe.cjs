// Learner-facing Academy/Universe acceptance through the real server handler.
// This does not mock the production DOM; it verifies the isolated adapter
// mounted by academy.js and the persisted workspace handoff.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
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
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[],failed=[]
 page.on('pageerror',error=>errors.push(error.message));page.on('requestfailed',request=>failed.push(request.url()))
 try{
  await routeThroughServer(page)
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded',timeout:30000})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.getByRole('button',{name:'Learn',exact:true}).click()
  await page.waitForSelector('#circuitUniverseBrowser')
  await page.locator('#circuitUniverseBrowser > summary').click()
  const browserState=await page.evaluate(()=>({cards:document.querySelectorAll('#circuitUniverseList [data-template]').length,script:Boolean(document.querySelector('script[data-circuit-universe]')),visible:Boolean(document.querySelector('#circuitUniverseBrowser').getClientRects().length)}))
  assert.ok(browserState.cards>=6)
  assert.equal(browserState.script,true)
  assert.equal(browserState.visible,true)
  await page.getByLabel('Search Circuit Universe').fill('I2C')
  const card=page.locator('#circuitUniverseList [data-template]').first()
  assert.equal(await card.getAttribute('data-template'),'i2c-weather-station')
  await card.click()
  await page.getByRole('button',{name:'Open independent copy in Circuit Studio'}).click()
  await page.waitForFunction(()=>document.querySelector('#circuitUniverseStatus')?.textContent.includes('Reloading'))
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',{timeout:30000})
  const persisted=await page.evaluate(()=>{const raw=localStorage.cmWorkspace;const decoded=JSON.parse(raw,(key,value)=>value==='unknown'?null:value);return {projects:decoded.projects?.length||0,names:(decoded.projects||[]).map(project=>project.name),active:decoded.active}})
  assert.ok(persisted.projects>=2)
  assert.ok(persisted.names.some(name=>/I²C weather station/.test(name)))
  assert.equal(errors.length,0)
  assert.deepEqual(failed.filter(url=>!url.includes('favicon')),[])
  const evidence={transport:'server-handler',viewport:{width:1366,height:768},browserState,persisted,pageErrors:errors,failedRequests:failed.filter(url=>!url.includes('favicon'))}
  fs.writeFileSync(path.join(process.cwd(),'browser-academy-universe.json'),JSON.stringify(evidence,null,2)+'\n')
  console.log(JSON.stringify(evidence,null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(JSON.stringify({error:error.message},null,2));process.exitCode=1})


