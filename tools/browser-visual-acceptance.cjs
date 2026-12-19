const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const handler=createServer('').listeners('request')[0]
 const out=path.join(__dirname,'..','.review','visual');fs.mkdirSync(out,{recursive:true})
 const results=[]
 async function open(viewport){
  const page=await browser.newPage({viewport});
  const responses=[]
  await page.route('http://127.0.0.1:4178/**',async route=>{
   const request=new URL(route.request().url()),response={headers:{}}
   const result=await new Promise(resolve=>{response.setHeader=(k,v)=>response.headers[k]=v;response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)})
   responses.push({url:request.pathname,status:result.status});await route.fulfill(result)
  })
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  return {page,responses}
 }
 async function shot(page,name){await page.screenshot({path:path.join(out,name+'.png'),fullPage:false})}
 try{
  const desktop=await open({width:1366,height:768}),page=desktop.page
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await shot(page,'visual-home');
  await page.getByRole('button',{name:'Architect'}).click();await page.waitForTimeout(120)
  const base=await page.evaluate(()=>({nav:document.querySelector('main>nav')?.getBoundingClientRect().width,canvas:document.querySelector('#map')?.getBoundingClientRect(),drawer:document.querySelector('#componentRail')?.getBoundingClientRect(),inspector:document.querySelector('#inspectorRail')?.getBoundingClientRect(),empty:document.querySelector('main')?.dataset.emptyCircuit,library:document.querySelector('#ideFrame')?.dataset.library,overflow:document.documentElement.scrollWidth>innerWidth}))
  await shot(page,'visual-empty-studio');results.push({state:'empty-studio',...base})
  await page.getByRole('button',{name:'Components'}).click();await page.waitForTimeout(350)
  const images=await page.locator('#parts img').evaluateAll(nodes=>nodes.slice(0,20).map(img=>({src:img.currentSrc||img.src,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,complete:img.complete})))
  const imageFailures=images.filter(x=>!x.complete||x.naturalWidth===0)
  await shot(page,'visual-library-open');results.push({state:'library-open',imageCount:images.length,imageFailures,drawerOpen:await page.locator('#ideFrame').getAttribute('data-library')})
  const board=page.getByRole('button',{name:/ESP32-S3-DevKitC-1-N8 v1.1/}).first();if(await board.count())await board.click();await page.waitForTimeout(250)
  const populated=await page.evaluate(()=>({loads:document.querySelectorAll('#parts .hardwareCard').length,svg:document.querySelector('#map svg')?.getBoundingClientRect(),parts:[...document.querySelectorAll('#map [data-part]')].length,empty:document.querySelector('main')?.dataset.emptyCircuit}))
  await shot(page,'visual-populated-studio');results.push({state:'populated-studio',...populated})
  const firstPart=page.locator('#map [data-part]').first();if(await firstPart.count())await firstPart.click();await page.waitForTimeout(80);await shot(page,'visual-selected-controller')
  await page.locator('button[aria-label="Review"]').click();await page.waitForTimeout(100);await shot(page,'visual-engineering-review')
  await page.getByRole('button',{name:'Architect'}).click();await page.waitForTimeout(100);await page.getByRole('button',{name:'Tools'}).click();await page.waitForTimeout(80);await shot(page,'visual-instrument-expanded');await page.getByRole('button',{name:'Minimize instruments'}).click();await page.waitForTimeout(80);await shot(page,'visual-instrument-minimized')
  for(const [label,name] of [['Soft Ivory','visual-light'],['Midnight Black','visual-dark'],['Nature Green','visual-nature']]){await page.getByRole('button',{name:'Appearance'}).click();await page.locator('#appearanceTheme').selectOption({label});await page.locator('#appearanceDialog button[value=cancel]').click();await page.waitForTimeout(50);await shot(page,name)}
  const viewportChecks=await page.evaluate(()=>({canvas:document.querySelector('#map')?.getBoundingClientRect(),bodyWidth:document.body.scrollWidth,viewport:innerWidth,header:document.querySelector('main>header')?.getBoundingClientRect(),nav:document.querySelector('main>nav')?.getBoundingClientRect()}));results.push({state:'desktop-layout',...viewportChecks})
  await page.close()
  const compactDesktop=await open({width:1280,height:720});await compactDesktop.page.getByRole('button',{name:'Architect'}).click();await compactDesktop.page.waitForTimeout(100);await shot(compactDesktop.page,'visual-1280x720');results.push({state:'compact-desktop',...(await compactDesktop.page.evaluate(()=>({width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()})))});await compactDesktop.page.close()
  const tablet=await open({width:1024,height:768});await tablet.page.getByRole('button',{name:'Architect'}).click();await tablet.page.waitForTimeout(100);await shot(tablet.page,'visual-tablet');results.push({state:'tablet',...(await tablet.page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()}))) });await tablet.page.close()
  const mobile=await open({width:390,height:844});await mobile.page.getByRole('button',{name:'Architect'}).click();await mobile.page.waitForTimeout(100);await shot(mobile.page,'visual-mobile');results.push({state:'mobile',...(await mobile.page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.querySelector('#map')?.getBoundingClientRect()}))) });await mobile.page.close()
  const bad=desktop.responses.filter(r=>r.status>=400&&!['/session','/health'].includes(r.url));if(bad.length)throw Error('HTTP asset failures: '+JSON.stringify(bad.slice(0,10)))
  console.log(JSON.stringify({screenshots:out,results},null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})
