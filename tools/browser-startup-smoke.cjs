const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const createServer=require('../server')
const {initialWorkspace,encodeWorkspace}=require('../engine')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const url=process.env.CIRCUITMIND_URL||'http://127.0.0.1:4178/'
 const handler=createServer('').listeners('request')[0]
 try{
  for(const scenario of ['normal','optional unavailable','optional timeout','invalid saved workspace','saved electrical evidence']){
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   if(scenario==='invalid saved workspace'){
    await page.addInitScript(()=>localStorage.setItem('cmWorkspace','{"projects":[]}'))
   }
   if(scenario==='saved electrical evidence'){
    const workspace=initialWorkspace()
    workspace.projects[0].circuits[0].loads.push({name:'Startup fixture',count:1,ma:0,volts:0,
     electricalEvidence:{identity:'Startup fixture',status:'partial',source:'Fixture',fields:{a:{value:'1 V',normalized:{minimum:1,maximum:1}}},
      validation:{findings:[{kind:'Review',field:'a',detail:'Fixture'}]},
      supportingRequirements:[{kind:'resistor',classification:'mandatory',source:'Fixture'}]}})
    await page.addInitScript(data=>localStorage.setItem('cmWorkspace',data),encodeWorkspace(workspace))
   }
   await page.route(new URL(url).origin+'/**',async route=>{
    const request=new URL(route.request().url())
    if(scenario==='optional unavailable'&&/\/(enrichment|symbol-data|kicad)\.js$/.test(request.pathname)){
     return route.fulfill({status:404})
    }
    if(scenario==='optional timeout'&&request.pathname==='/enrichment.js')return
    if(process.env.CIRCUITMIND_URL)return route.continue()
    // Exercise the real static allowlist and CSP even when loopback sockets are unavailable.
    const response={headers:{}}
    const result=await new Promise(resolve=>{
     response.setHeader=(key,value)=>{response.headers[key]=value}
     response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)}
     response.end=body=>resolve({status:response.status,headers:response.headers,body})
     handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)
    })
    await route.fulfill(result)
   })
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000})
   await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',null,{timeout:8000})
   assert.equal(await page.locator('#splash').isVisible(),false)
   assert.equal(await page.locator('#Studio').isVisible(),true)
   await page.getByRole('button',{name:'Scan Entire Project'}).click()
   assert.match(await page.locator('#scanSummary').innerText(),/1 circuits reviewed/)
   await page.keyboard.press('Escape')
   if(scenario==='optional unavailable'||scenario==='optional timeout')await page.getByText('Electrical Intelligence could not load.',{exact:false}).waitFor({timeout:9000})
   if(scenario==='invalid saved workspace'){
    assert.match(await page.locator('#startupStatus').innerText(),/will not overwrite/)
    assert.equal(await page.evaluate(()=>localStorage.cmWorkspace),'{"projects":[]}')
   }
   if(scenario==='saved electrical evidence'){
    await page.getByText('Validation findings (1)',{exact:true}).waitFor()
    await page.getByText('Supporting components (1)',{exact:true}).waitFor()
    await page.getByText('Normalized engineering values',{exact:true}).waitFor()
    assert.equal(await page.locator('[data-validation-findings]').count(),1)
   }
   assert.deepEqual(errors,[],scenario)
   console.log('Startup verified:',scenario)
   await page.close()
  }
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
