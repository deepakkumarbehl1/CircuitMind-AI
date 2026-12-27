// Small, deterministic load measurement for evidence. Uses the same server-handler
// transport as the acceptance journeys and keeps cold/warm samples separate.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server')
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:1366,height:768}});page.setDefaultTimeout(20000)
 const handler=createServer('').listeners('request')[0],requests=[]
 await page.route('http://127.0.0.1:4178/**',async route=>{
  const target=new URL(route.request().url()),headers=route.request().headers(),body=route.request().postDataBuffer(),response={headers:{}}
  requests.push({url:target.pathname,method:route.request().method()})
  const request={url:target.pathname+target.search,method:route.request().method(),headers:{host:target.host,origin:'http://'+target.host,'content-type':headers['content-type']||''},[Symbol.asyncIterator]:async function*(){if(body)yield body}}
  const result=await new Promise(resolve=>{response.setHeader=(k,v)=>response.headers[k]=v;response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h||{})};response.end=b=>resolve({status:response.status,headers:response.headers,body:b});handler(request,response)})
  await route.fulfill(result)
 })
 const samples=[]
 try{
  for(const kind of ['cold','warm']){
   requests.length=0
   const start=performance.now()
   if(kind==='cold')await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'})
   else await page.reload({waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
   samples.push({kind,domReadyMs:Math.round((performance.now()-start)*100)/100,requests:requests.length})
  }
  const result={generatedAt:new Date().toISOString(),transport:'handler-routed Chromium',scriptTags:await page.locator('script[src]').count(),deferredScripts:await page.locator('script[defer][src]').count(),stylesheetLinks:await page.locator('link[rel=stylesheet]').count(),scriptsAfterMarkup:await page.evaluate(()=>{const main=document.querySelector('main');return [...document.querySelectorAll('script[src]')].every(s=>main.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING)}),samples}
  const output=process.env.CIRCUITMIND_METRICS_OUT||'browser-load-metrics.json';fs.writeFileSync(path.resolve(output),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
