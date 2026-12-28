// Browser acceptance for the original Pre-built Studio learning guides.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.join(process.cwd(),'.review','prebuilt-learning')
 fs.mkdirSync(out,{recursive:true})
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok));const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 const errors=[];let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:820}});page.setDefaultTimeout(30000);await page.emulateMedia({reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  await page.goto('http://'+process.env.CIRCUITMIND_HOST,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go=Prebuilt]').click();await page.locator('#Prebuilt').waitFor({state:'visible'})
  const scroll=await page.evaluate(()=>{const host=document.querySelector('#workspaceSurface'),before=host.scrollTop;host.scrollTop=host.scrollHeight;return {clientHeight:host.clientHeight,scrollHeight:host.scrollHeight,before,after:host.scrollTop}})
  assert.ok(scroll.scrollHeight>scroll.clientHeight,'Pre-built Studio has vertical content to scroll')
  assert.ok(scroll.after>scroll.before,'Pre-built Studio scroll container accepts scrolling')
  const count=await page.locator('.prebuilt-article-card').count();assert.ok(count>=3,'beginner guide cards are visible')
 await page.locator('.prebuilt-article-card[data-article-id="breadboard-basics"]').click();await page.locator('.prebuilt-dialog[open]').waitFor()
 await page.screenshot({path:path.join(out,'breadboard-article.png'),fullPage:false})
  assert.equal(await page.locator('.prebuilt-guided-flow').count(),1)
  assert.equal(await page.locator('.prebuilt-guided-progress[role=progressbar]').count(),1)
  await page.screenshot({path:path.join(out,'breadboard-guided.png'),fullPage:false})
  await page.locator('.prebuilt-guided-action').click();await page.locator('.prebuilt-guided-actions button').nth(2).click()
  assert.equal(await page.locator('.prebuilt-guided-progress').getAttribute('aria-valuenow'),'2')
  await page.locator('.prebuilt-guided-actions button').nth(2).click();await page.locator('.prebuilt-guided-actions button').nth(2).click()
  assert.equal(await page.locator('.prebuilt-guided-progress').getAttribute('aria-valuenow'),'4')
  await page.locator('.prebuilt-guided-action').click();await page.waitForFunction(()=>/CircuitGuard checked|Circuit imported|Circuit check unavailable/.test(document.querySelector('.prebuilt-guided-detail')?.textContent||''))
  assert.match(await page.locator('.prebuilt-guided-detail').textContent(),/CircuitGuard checked|Circuit imported|Circuit check unavailable/)
  await page.locator('.prebuilt-guided-check button').first().click();assert.match(await page.locator('.prebuilt-guided-status').textContent(),/Saved/)
  assert.ok(await page.locator('.prebuilt-dialog .prebuilt-article-section').count()>=7)
  assert.ok(await page.locator('.prebuilt-dialog .prebuilt-code').count()===1)
  assert.ok(await page.locator('.prebuilt-dialog .prebuilt-animation').count()===1)
  assert.ok(await page.locator('.prebuilt-dialog .prebuilt-animation-controls button').count()===3)
  const firstCaption=await page.locator('.prebuilt-animation-caption').textContent();await page.locator('.prebuilt-animation-controls button').nth(2).click();assert.notEqual(await page.locator('.prebuilt-animation-caption').textContent(),firstCaption)
  assert.equal(await page.locator('.step-wire').evaluate(e=>getComputedStyle(e).animationName),'none')
  await page.locator('.prebuilt-close').click();await page.evaluate(()=>go('Prebuilt'));await page.locator('#Prebuilt').waitFor({state:'visible'});await page.locator('.prebuilt-article-card[data-article-id="breadboard-basics"]:visible').click();await page.locator('.prebuilt-dialog[open]').waitFor();assert.equal(await page.locator('.prebuilt-guided-progress').getAttribute('aria-valuenow'),'4');assert.match(await page.locator('.prebuilt-guided-status').textContent(),/Saved/);await page.locator('.prebuilt-close').click()
  await page.locator('.prebuilt-article-card:visible').first().click();await page.locator('.prebuilt-dialog[open]').waitFor()
  const sources=await page.locator('.prebuilt-dialog .prebuilt-source').evaluateAll(links=>links.map(a=>a.href));assert.ok(sources.length>=1&&sources.every(url=>/^https:\/\//.test(url)))
  await page.locator('.prebuilt-close').click();await page.locator('#nav [data-go="Architect"]').click();if(!await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click();await page.locator('#appearanceTheme').selectOption({label:'Midnight Black'});await page.locator('#appearanceDialog button[value=cancel]').click();await page.evaluate(()=>go('Prebuilt'));await page.locator('#Prebuilt').waitFor({state:'visible'});assert.equal(await page.locator('body').getAttribute('data-theme'),'Midnight Black');await page.screenshot({path:path.join(out,'prebuilt-learning-dark.png'),fullPage:false});await page.locator('#nav [data-go="Architect"]').click();if(!await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click();await page.locator('#appearanceTheme').selectOption({label:'Nature Green'});await page.locator('#appearanceDialog button[value=cancel]').click();await page.evaluate(()=>go('Prebuilt'));await page.locator('#Prebuilt').waitFor({state:'visible'});assert.equal(await page.locator('body').getAttribute('data-theme'),'Nature Green');await page.screenshot({path:path.join(out,'prebuilt-learning-nature.png'),fullPage:false});await page.locator('.prebuilt-article-card[data-article-id="climate"]').click();await page.locator('.prebuilt-dialog[open]').waitFor()
  await page.locator('.prebuilt-open').click();await page.waitForFunction(()=>window.CircuitMindStudio?.getCircuit()?.prebuilt?.id==='climate')
  assert.equal(await page.locator('.prebuilt-dialog[open]').count(),0)
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>go('Prebuilt'));await page.locator('#Prebuilt').waitFor({state:'visible'});await page.screenshot({path:path.join(out,'prebuilt-learning-mobile.png'),fullPage:false})
  const mobile=await page.evaluate(()=>{const section=document.querySelector('.prebuilt-learning').getBoundingClientRect(),cards=document.querySelectorAll('.prebuilt-article-card');return {width:section.width,overflow:document.documentElement.scrollWidth>innerWidth,cards:cards.length}})
  assert.equal(mobile.overflow,false,'learning section does not overflow mobile viewport');assert.ok(mobile.cards>=3)
 await page.locator('#Prebuilt [data-level=Beginner]').click();assert.ok(await page.locator('.prebuilt-article-card').count()>=11)
 const teachingProjects=['breadboard-basics','led-resistor','push-button','capacitor-smoothing','sensor-reading','safe-low-voltage','potentiometer-input','serial-monitor'];const opened=[]
 for(const id of teachingProjects){await page.evaluate(()=>go('Prebuilt'));await page.locator('.prebuilt-article-card[data-article-id="'+id+'"]').click();await page.locator('.prebuilt-dialog[open]').waitFor();await page.locator('.prebuilt-open').click();await page.waitForFunction(expected=>window.CircuitMindStudio?.getCircuit()?.prebuilt?.id===expected,id);opened.push(id)}
 const report={guides:count,beginnerGuides:await page.locator('.prebuilt-article-card').count(),sourceLinks:sources.length,scroll,mobile,openedTeachingProjects:opened,errors};fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
