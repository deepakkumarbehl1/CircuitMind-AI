const assert=require('node:assert/strict'),net=require('node:net'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000)
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#homeGuide').click();assert.equal(await page.locator('#workspaceGuide').evaluate(d=>d.open),true)
  await page.locator('[data-guide-action="sample"]').click()
  assert.equal(await page.locator('#starter').inputValue(),'demo')
  await page.locator('#projectName').fill('README acceptance sample')
  await page.locator('#submitProject').click()
  await page.waitForFunction(()=>window.CircuitMindStudio?.getProject()?.name==='README acceptance sample')
  for(const route of ['Review','Simulate','Code','Academy']){
   await page.locator('#nav [data-go="'+route+'"]').click()
   await page.waitForFunction(r=>document.querySelector('main')?.dataset.route===r,route)
  }
  assert.deepEqual(errors,[]);console.log('Guided demo: sample creation and Review, Simulate, Code, Academy routes passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
