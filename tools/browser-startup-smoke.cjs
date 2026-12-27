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
  for(const scenario of ['normal','optional unavailable','optional timeout','invalid saved workspace','legacy cmStudy migration','saved electrical evidence','safety inspector and BOM','divider approval and undo']){
   if(process.env.CIRCUITMIND_STARTUP_SCENARIO&&scenario!==process.env.CIRCUITMIND_STARTUP_SCENARIO)continue
   const page=await browser.newPage()
   page.setDefaultTimeout(7000)
   const errors=[]
   page.on('pageerror',error=>errors.push(error.stack||error.message))
   page.on('console',message=>{if(message.type()==='error'&&message.text().includes('startup failed'))errors.push(message.text())})
   await page.addInitScript(()=>{
    if(sessionStorage.getItem('__cmStartupScenarioClean'))return
    for(const key of ['cmWorkspace','cmStudy','cmWorkspaceSnapshots','cmParts','cmCanvasSnap'])localStorage.removeItem(key)
    sessionStorage.setItem('__cmStartupScenarioClean','1')
   })
   if(scenario==='invalid saved workspace'){
    await page.addInitScript(()=>localStorage.setItem('cmWorkspace','{"projects":[]}'))
   }
   if(scenario==='legacy cmStudy migration'){
    await page.addInitScript(data=>localStorage.setItem('cmStudy',data),JSON.stringify({limit:500,budget:1000,loads:[{name:'Legacy ultrasonic',count:1,ma:15,volts:5,pin:4}]}))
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
   if(scenario==='divider approval and undo'){
    const workspace=initialWorkspace()
    const circuit=workspace.projects[0].circuits[0]
    const part=(name,ids)=>Parts.peripheral({name,w:70,h:40,pads:ids.map((id,index)=>({id,label:id,kind:'passive',x:index*30,y:16}))})
    circuit.loads.push(
     {...part('Synthetic echo source',['out','return']),electricalEvidence:{
      fields:{},supportingRequirements:[{id:'divider',kind:'voltage-divider',classification:'mandatory',source:'Fixture'}],
      logicVoltage:{value:'Echo is 5V logic'},source:'Fixture',status:'partial'},
     stressOperating:{terminalVoltages:{out:{volts:5,reference:'return'}}}},
     {...part('Synthetic receiver',['input']),stressRatings:{inputLimits:{input:{value:3.3,source:'Fixture'}}}},
     {...part('Unrelated fuse',['a','b']),stressRatings:{kind:'fuse',pins:['a','b']}}
    )
    circuit.wires=[[{i:0,pad:'out'},{i:1,pad:'input'}],[{i:2,pad:'a'},{i:2,pad:'b'}]]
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
   assert.equal(await page.locator('#Overview').isVisible()||await page.locator('#Studio').isVisible(),true)
   await page.locator('#nav [data-go="Review"]').click()
   await page.locator('#scanProject').click()
   assert.match(await page.locator('#scanSummary').innerText(),/1 circuits reviewed/)
   if(scenario==='safety inspector and BOM'){
    assert.match(await page.locator('#scanDetails').innerText(),/Documented external battery protection is absent/)
    assert.match(await page.locator('#scanDetails').innerText(),/Capacitor terminal voltage.*exceeds/)
   }
   await page.locator('#scanDialog form button').click()
   if(scenario==='divider approval and undo'){
    const pick=(id,i,pad)=>page.locator('#'+id).selectOption(JSON.stringify({i,pad}))
    const stored=()=>page.evaluate(()=>JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
    const original=await stored()
    await page.getByRole('button',{name:'Preview corrections'}).click()
    assert.equal(await page.locator('#corrections').evaluate(dialog=>dialog.open),true,errors.join('\n'))
    await page.getByText('Physical correction preview',{exact:true}).click()
    await pick('correctionSource',0,'out')
    await pick('correctionTarget',1,'input')
    await pick('correctionGround',0,'return')
    const approve=page.getByRole('button',{name:'Approve and place components'})
    assert.equal(await approve.isEnabled(),false)
    await page.getByText('Documented electrical limits',{exact:true}).click()
    const inputs={
     'Minimum source high (V)':'4.8','Maximum source high (V)':'5.2','Maximum source low (V)':'0.3',
     'Receiver operating minimum (V)':'-0.1','Receiver operating maximum (V)':'3.3',
     'Receiver minimum high threshold (V)':'2','Receiver maximum low threshold (V)':'0.8',
     'Guaranteed source drive (A)':'0.002','Maximum source output resistance (Ω)':'30',
     'Maximum total input loading/leakage (A)':'0.000001','Maximum total input capacitance (F)':'0.00000000002',
     'Maximum allowed 10–90% rise time (s)':'0.000001','Resistor tolerance (fraction)':'0.01','Resistor power rating (W)':'0.125',
     'Sources and pages for limits, conditions and resistor ratings':'Synthetic acceptance fixture p. 1'
    }
    for(const [label,value] of Object.entries(inputs))await page.getByLabel(label,{exact:true}).fill(value)
    await page.getByLabel('Confirmed unidirectional push-pull signal, nonnegative levels and common return').check()
    await page.getByLabel('Documented power sequence keeps both devices within their input limits').check()
    const capture=async name=>{
     if(!process.env.CIRCUITMIND_CORRECTION_EVIDENCE_DIR)return
     const fs=require('node:fs'),path=require('node:path'),dir=process.env.CIRCUITMIND_CORRECTION_EVIDENCE_DIR
     fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,name+'.png')})
    }
    await capture('01-documented-preview')
    await approve.click({timeout:5000})
    const corrected=await stored()
    assert.equal(corrected.loads.length,original.loads.length+2)
    assert.deepEqual(corrected.wires[0],original.wires[1])
    assert.match(await page.locator('#findings').textContent(),/wiring bypasses this fuse/)
    assert.doesNotMatch(await page.locator('#findings').textContent(),/Terminal voltage falls outside/)
    await capture('02-approved-findings')
    await page.locator('#nav [data-go="Architect"]').click()
    if(await page.locator('#componentRail').isVisible())await page.getByRole('button',{name:'Close component library'}).click()
    await page.locator('.canvas-more>summary').click()
    await page.locator('#undo').click()
    assert.deepEqual((await stored()).wires,original.wires)
    assert.match(await page.locator('#findings').textContent(),/Terminal voltage falls outside/)
    await page.locator('#redo').click()
    assert.deepEqual((await stored()).wires,corrected.wires)
    await capture('03-redone-circuit')
    await page.reload({waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    assert.deepEqual((await stored()).wires,corrected.wires)
    assert.match(await page.locator('#findings').textContent(),/wiring bypasses this fuse/)
   }
   if(scenario==='optional unavailable'||scenario==='optional timeout'){
    await page.getByText(/Optional features unavailable|Electrical Intelligence is unavailable/, {exact:false}).first().waitFor({state:'attached',timeout:9000})
    assert.equal(await page.locator('html').getAttribute('data-degraded'),'optional')
   }
   if(scenario==='invalid saved workspace'){
    assert.match(await page.locator('#startupStatus').innerText(),/will not overwrite/)
    assert.equal(await page.evaluate(()=>localStorage.cmWorkspace),'{"projects":[]}')
   }
   if(scenario==='legacy cmStudy migration'){
    assert.match(await page.locator('#projectPick option').first().textContent(),/V4 rover/)
    assert.match(await page.locator('#list').innerText(),/Legacy ultrasonic/)
    assert.ok(await page.evaluate(()=>Boolean(localStorage.cmWorkspace)),'legacy data must be promoted to the current workspace serializer')
   }
   if(scenario==='saved electrical evidence'){
    await page.locator('#nav [data-go="Review"]').click()
    await page.locator('#reviewAdvanced>summary').click()
    await page.getByText('Validation findings (1)',{exact:true}).waitFor()
    await page.getByText('Supporting components (1)',{exact:true}).waitFor()
    await page.getByText('Normalized engineering values',{exact:true}).waitFor()
    assert.equal(await page.locator('[data-validation-findings]').count(),1)
   }
   if(scenario==='safety inspector and BOM'){
    assert.match(await page.locator('#missingBom').textContent(),/battery-protection/)
     // Select the battery fixture before editing its electrical operating
     // condition; the inspector is intentionally component-scoped.
     await page.getByRole('button',{name:'Architect',exact:true}).click()
     await page.locator('.canvas-more>summary').click()
     await page.locator('#pick').selectOption({label:'Battery fixture #1'})
    await page.locator('#nav [data-go="Review"]').click()
    await page.locator('#reviewAdvanced>summary').click()
    await page.getByText('Component ratings and operating conditions',{exact:true}).click()
    await page.getByLabel('External protection in this circuit').selectOption('present')
    await page.getByRole('button',{name:'Save electrical inputs'}).click()
    assert.doesNotMatch(await page.locator('#missingBom').textContent(),/battery-protection/)
    assert.match(await page.locator('#findings').textContent(),/Capacitor terminal voltage.*exceeds/)
    assert.match(await page.locator('#findings').textContent(),/Verify the documented external protection/)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    assert.doesNotMatch(await page.locator('#missingBom').textContent(),/battery-protection/)
    assert.match(await page.locator('#findings').textContent(),/Capacitor terminal voltage.*exceeds/)
   }
   assert.deepEqual(errors,[],scenario)
   console.log('Startup verified:',scenario)
   await page.close()
  }
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
