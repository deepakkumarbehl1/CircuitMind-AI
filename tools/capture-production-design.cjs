const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=path.join('competition','verification','visual-usability','approved-production');fs.mkdirSync(out,{recursive:true})
 const evidence={transport:'real loopback HTTP',screenshots:[],checks:[],errors:[]};let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const open=async viewport=>{const page=await browser.newPage({viewport,reducedMotion:'reduce'});page.on('pageerror',e=>evidence.errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');return page}
  const go=async(page,route)=>{if(!(await page.locator('#nav').isVisible()))await page.getByRole('button',{name:'Workspace navigation'}).click();await page.locator('#nav [data-go="'+route+'"]').click();await page.waitForFunction(r=>document.querySelector('main')?.dataset.route===r,route)}
  const shot=async(page,name)=>{await page.screenshot({path:path.join(out,name+'.png')});evidence.screenshots.push(name+'.png')}
  const page=await open({width:1440,height:900})
  await shot(page,'01-home');await go(page,'Architect')
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await shot(page,'02-studio-empty')
  for(const q of ['XL6009','HC-SR04','Adafruit ESP32-S3 Reverse TFT Feather']){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(q)
   const card=page.locator('#parts .physical-card:visible').filter({hasText:q}).first();await card.waitFor()
   if(q==='XL6009')await shot(page,'03-library-search')
   await card.click()
  }
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await page.locator('#fit').click();assert.equal(await page.locator('#map [data-part]').count(),3)
  await shot(page,'04-studio-circuit')
  for(const [route,name] of [['Review','05-review'],['Build','06-build'],['Simulate','07-simulation'],['Code','08-firmware'],['Academy','09-academy']]){
   await go(page,route)
   if(route==='Review')await page.locator('#reviewHero .preview-review-meter').waitFor()
   if(route==='Simulate')await page.locator('#simulationPanel .preview-lab-advanced').waitFor()
   await shot(page,name);evidence.checks.push(route)
  }
  await go(page,'Architect')
  await page.locator('#projectMenu>summary').click();await page.locator('#themeToggle').click()
  await page.locator('#appearanceTheme').selectOption({label:'Midnight Black'});await page.locator('#appearanceDialog button[value=cancel]').click()
  if(await page.locator('#projectMenu').evaluate(el=>el.open))await page.locator('#projectMenu>summary').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  await shot(page,'10-dark-studio')
  const mobile=await open({width:390,height:844});await shot(mobile,'11-mobile-home')
  await go(mobile,'Architect')
  if(!(await mobile.locator('#filter').isVisible()))await mobile.locator('#studioAdd').click()
  await mobile.locator('#filter').fill('HC-SR04');await mobile.locator('#parts .physical-card:visible').first().waitFor()
  await shot(mobile,'12-mobile-library')
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  evidence.checks.push('mobile navigation and library','dark theme');assert.deepEqual(evidence.errors,[])
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(evidence,null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})
