const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const createServer=require('../server')
const {initialWorkspace,encodeWorkspace}=require('../engine')
const Parts=require('../components')

async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const url=process.env.CIRCUITMIND_URL||'http://127.0.0.1:4178/'
 const handler=createServer('').listeners('request')[0]
 try{
  for(const scenario of ['normal','optional unavailable','optional timeout','invalid saved workspace','saved electrical evidence','safety inspector and BOM']){
   if(process.env.CIRCUITMIND_STARTUP_SCENARIO&&scenario!==process.env.CIRCUITMIND_STARTUP_SCENARIO)continue
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   page.on('console',message=>{if(message.type()==='error'&&message.text().includes('startup failed'))errors.push(message.text())})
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
   if(scenario==='safety inspector and BOM'){
    const workspace=initialWorkspace()
    const circuit=workspace.projects[0].circuits[0]
    const part=(name,ids)=>Parts.peripheral({name,w:40,h:35,pads:ids.map((id,index)=>({id,label:id,kind:'passive',x:index*30,y:16}))})
    circuit.loads.push(
     {...part('Battery fixture',['p','n']),stressRatings:{kind:'battery',pins:['p','n'],
      externalProtection:{value:'required',source:'Synthetic pack fixture p. 1'}},
     stressOperating:{protectionStatus:'absent',reference:'return',terminalVoltages:{p:{volts:6,reference:'return'},n:{volts:0,reference:'return'}}}},
     {...part('Capacitor fixture',['a','b']),stressRatings:{kind:'capacitor',pins:['a','b'],
      voltageMax:{value:5,source:'Synthetic cap fixture p. 1'}},stressOperating:{reference:'return'}}
    )
    circuit.wires=[[{i:0,pad:'p'},{i:1,pad:'a'}],[{i:0,pad:'n'},{i:1,pad:'b'}]]
    await page.addInitScript(data=>{
     if(!localStorage.getItem('cmWorkspace'))localStorage.setItem('cmWorkspace',data)
    },encodeWorkspace(workspace))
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
   await page.waitForFunction(()=>document.documentElement.dataset.startup,null,{timeout:8000})
   assert.equal(await page.locator('html').getAttribute('data-startup'),'ready',errors.join('\n'))
   assert.equal(await page.locator('#splash').isVisible(),false)
   assert.equal(await page.locator('#Studio').isVisible(),true)
   await page.getByRole('button',{name:'Scan Entire Project'}).click()
   assert.match(await page.locator('#scanSummary').innerText(),/1 circuits reviewed/)
   if(scenario==='safety inspector and BOM'){
    assert.match(await page.locator('#scanDetails').innerText(),/Documented external battery protection is absent/)
    assert.match(await page.locator('#scanDetails').innerText(),/Capacitor terminal voltage.*exceeds/)
   }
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
   if(scenario==='safety inspector and BOM'){
    assert.match(await page.locator('#missingBom').innerText(),/battery-protection/)
    await page.getByText('Component ratings and operating conditions',{exact:true}).click()
    await page.getByLabel('External protection in this circuit').selectOption('present')
    await page.getByRole('button',{name:'Save electrical inputs'}).click()
    assert.doesNotMatch(await page.locator('#missingBom').innerText(),/battery-protection/)
    assert.match(await page.locator('#findings').innerText(),/Capacitor terminal voltage.*exceeds/)
    assert.match(await page.locator('#findings').innerText(),/Verify the documented external protection/)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    assert.doesNotMatch(await page.locator('#missingBom').innerText(),/battery-protection/)
    assert.match(await page.locator('#findings').innerText(),/Capacitor terminal voltage.*exceeds/)
   }
   assert.deepEqual(errors,[],scenario)
   console.log('Startup verified:',scenario)
   await page.close()
  }
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
