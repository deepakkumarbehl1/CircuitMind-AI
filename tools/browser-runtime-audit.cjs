// Cold production navigation and real dialog/library interactions on an isolated server.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise(ok=>reservation.listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser;const samples=[],warmSamples=[],errors=[],checks=[]
 const measure=page=>page.evaluate(()=>{
  const resources=performance.getEntriesByType('resource'),navigation=performance.getEntriesByType('navigation')[0]
  return {readyMs:Math.round(performance.now()),transferredBytes:(navigation?.transferSize||0)+resources.reduce((s,r)=>s+r.transferSize,0),decodedBytes:resources.reduce((s,r)=>s+r.decodedBodySize,0),scripts:resources.filter(r=>r.initiatorType==='script').length}
 })
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(let i=0;i<3;i++){
   const context=await browser.newContext({viewport:{width:1366,height:768}}),page=await context.newPage()
   page.setDefaultTimeout(30000)
   page.on('pageerror',error=>errors.push(error.message))
   page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+new URL(response.url()).pathname)})
   await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded',timeout:60000})
   await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',null,{timeout:60000})
   samples.push(await measure(page))
   await page.waitForLoadState('networkidle')
   await page.reload({waitUntil:'domcontentloaded',timeout:60000})
   await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',null,{timeout:60000})
   warmSamples.push(await measure(page))
   if(i===0){
    const check=async(name,fn)=>{try{await fn();checks.push({name,passed:true})}catch(error){checks.push({name,passed:false,error:error.message})}}
    await check('appearance dialog',async()=>{await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click();assert.equal(await page.locator('#appearanceDialog').evaluate(el=>el.open),true);await page.locator('#appearanceDialog button[value=cancel]').click()})
    await check('component search and placement',async()=>{await page.locator('#nav [data-go="Architect"]').click();if(!await page.locator('#filter').isVisible())await page.locator('#studioAdd').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary);await page.locator('#filter').fill('resistor');const card=page.locator('#parts .physical-card:visible').first();await card.waitFor();const count=await page.locator('#map [data-part]').count();await card.click();await page.waitForFunction(n=>document.querySelectorAll('#map [data-part]').length>n,count)})
    await check('scan dialog',async()=>{await page.locator('#nav [data-go="Review"]').click();await page.locator('#scanProject').click();assert.equal(await page.locator('#scanDialog').evaluate(el=>el.open),true);await page.locator('#scanDialog form button').click()})
   }
   await context.close()
  }
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
 const report={samples,warmSamples,checks,errors};const output=process.env.CIRCUITMIND_AUDIT_OUTPUT
 if(output){fs.mkdirSync(require('node:path').dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}
 console.log(JSON.stringify(report,null,2));if(errors.length||checks.some(c=>!c.passed))process.exitCode=1
}
main().catch(error=>{console.error(error);process.exitCode=1})
