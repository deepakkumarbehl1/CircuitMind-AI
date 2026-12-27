const assert=require('node:assert/strict'),{chromium}=require('playwright'),createServer=require('../server')
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']})
 const page=await browser.newPage();page.setDefaultTimeout(20000)
 const handler=createServer('').listeners('request')[0]
 await page.route('http://127.0.0.1:4178/**',async route=>{
  const target=new URL(route.request().url()),requestHeaders=route.request().headers(),body=route.request().postDataBuffer(),response={headers:{}}
  const request={url:target.pathname+target.search,method:route.request().method(),headers:{host:target.host,origin:'http://'+target.host,'content-type':requestHeaders['content-type']||''},[Symbol.asyncIterator]:async function*(){if(body)yield body}}
  const result=await new Promise(resolve=>{response.setHeader=(k,v)=>response.headers[k]=v;response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h||{})};response.end=b=>resolve({status:response.status,headers:response.headers,body:b});handler(request,response)})
  await route.fulfill(result)
 })
 try{
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const cancel=page.evaluate(()=>window.CircuitMindConfirm('Cancel this action?',{acceptLabel:'Approve'}));await page.locator('#confirmDialog[open]').waitFor();await page.locator('[data-confirm-cancel]').click();assert.equal(await cancel,false)
  const accept=page.evaluate(()=>window.CircuitMindConfirm('Approve this action?',{acceptLabel:'Approve'}));await page.locator('#confirmDialog[open]').waitFor();await page.locator('[data-confirm-accept]').click();assert.equal(await accept,true)
  const escape=page.evaluate(()=>window.CircuitMindConfirm('Escape cancels this action?'));await page.locator('#confirmDialog[open]').waitFor();await page.keyboard.press('Escape');assert.equal(await escape,false)
  assert.equal(await page.locator('#confirmDialog').count(),1)
  console.log(JSON.stringify({dialogActions:['cancel','accept','escape'],errors:[]}))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
