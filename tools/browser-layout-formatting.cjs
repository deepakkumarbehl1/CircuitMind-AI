// Focused browser acceptance for shared panel sizing and bounded close controls.
const assert=require('node:assert/strict'),net=require('node:net'),{chromium}=require('playwright'),createServer=require('../server')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok));const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 const server=createServer('');const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(30000)
  const handler=server.listeners('request')[0]
  await page.route('http://127.0.0.1:4178/**',async route=>{
   const target=new URL(route.request().url()),response={headers:{}}
   const result=await new Promise(resolve=>{response.setHeader=(k,v)=>response.headers[k]=v;response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:target.pathname+target.search,method:route.request().method(),headers:{host:target.host,origin:'http://'+target.host}},response)})
   await route.fulfill(result)
  })
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go=Architect]').click();await page.evaluate(()=>{document.getElementById('ideFrame').dataset.library='open';document.getElementById('library').open=true;document.querySelector('main').dataset.inspector='open'})
  const handles=await page.locator('.panel-resize-handle').count();assert.equal(handles,2,'both desktop rails expose resize handles')
  const before=await page.locator('#componentRail').evaluate(el=>el.getBoundingClientRect().width)
  const h=page.locator('#componentRail>.panel-resize-handle');const box=await h.boundingBox();assert.ok(box)
  await page.mouse.move(box.x+box.width/2,box.y+100);await page.mouse.down();await page.mouse.move(box.x+40,box.y+100);await page.mouse.up()
  const after=await page.locator('#componentRail').evaluate(el=>el.getBoundingClientRect().width);assert.ok(after>before,'component rail grows by pointer drag')
  await page.locator('#nav [data-go=Build]').click();await page.evaluate(()=>document.querySelector('main').dataset.inspector='open')
  await page.locator('#nav [data-go=Prebuilt]').click();await page.locator('#Prebuilt').waitFor({state:'visible'});await page.locator('.prebuilt-card').first().click();const dialog=page.locator('.prebuilt-dialog[open]');await dialog.waitFor();const close=dialog.locator('.prebuilt-close');const bounds=await close.evaluate(el=>{const a=el.getBoundingClientRect(),p=el.closest('dialog').getBoundingClientRect();return {inside:a.left>=p.left&&a.right<=p.right&&a.top>=p.top&&a.bottom<=p.bottom}});assert.equal(bounds.inside,true,'pre-built close control remains inside dialog')
  const projectSummary=await page.locator('#projectMenu>summary').evaluate(el=>({text:el.textContent.trim(),fontSize:getComputedStyle(el).fontSize,before:getComputedStyle(el,'::before').content}));assert.equal(projectSummary.text,'Project');assert.notEqual(projectSummary.fontSize,'0px');assert.equal(projectSummary.before,'none')
  console.log(JSON.stringify({viewport:{width:1440,height:900},handles,before,after,closeInside:bounds.inside,projectSummary},null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
