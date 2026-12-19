// Browser acceptance for explicit wire-crossing editing. The seeded circuit is
// only a deterministic fixture; the marker interaction and persisted crossing
// state are exercised through the production canvas DOM.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server'),{initialWorkspace,encodeWorkspace}=require('../engine'),Parts=require('../components')
function routeThroughServer(page){
 const handler=createServer('').listeners('request')[0]
 return page.route('http://127.0.0.1:4178/**',async route=>{
  const target=new URL(route.request().url()),response={headers:{}}
  const result=await new Promise(resolve=>{response.setHeader=(k,v)=>{response.headers[k]=v};response.writeHead=(s,h)=>{response.status=s;Object.assign(response.headers,h)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:target.pathname+target.search,method:route.request().method(),headers:{host:target.host}},response)})
  await route.fulfill(result)
 })
}
function fixture(){
 const workspace=initialWorkspace(),circuit=workspace.projects[0].circuits[0]
 const profile=(name)=>({id:'cross-'+name,type:'module',name,w:40,h:40,art:'generic',pads:[{id:'a',label:'A',kind:'gpio',x:0,y:20},{id:'b',label:'B',kind:'gpio',x:40,y:20}]})
 const rows=[['north-west',300,80],['south-east',700,300],['south-west',300,300],['north-east',700,80]]
 circuit.loads=rows.map(([name,x,y])=>({...Parts.peripheral(profile(name)),x,y}))
 circuit.wires=[[{i:0,pad:'b'},{i:1,pad:'a'}],[{i:2,pad:'b'},{i:3,pad:'a'}]]
 return encodeWorkspace(workspace)
}
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']}),page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[],failed=[]
 page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()))
 await page.addInitScript(data=>{if(!localStorage.getItem('cmWorkspace'))localStorage.setItem('cmWorkspace',data)},fixture());await routeThroughServer(page)
 try{
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.getByRole('button',{name:'Architect',exact:true}).click()
  await page.waitForFunction(()=>document.getElementById('map')?.querySelector('[data-crossing]'))
  const marker=page.locator('#map [data-crossing]').first();assert.equal(await marker.count(),1)
  const initial=await marker.getAttribute('data-connected');assert.equal(initial,'false','crossings must start electrically separate')
  const key=await marker.getAttribute('data-crossing');await marker.click();await page.waitForFunction(k=>document.querySelector('#map [data-crossing="'+k+'"]')?.dataset.connected==='true',key)
  const connected=await page.evaluate(()=>({crossings:JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0].crossings||[],virtual:window.CircuitMindParts.edges(window.CircuitMindStudio.getCircuit()).filter(edge=>edge.virtual).length,live:window.CircuitMindStudio.getCircuit().crossings||[]}))
  assert.equal(connected.crossings.length,1);assert.equal(connected.virtual,1)
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.getByRole('button',{name:'Architect',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('#map [data-crossing]').length===1);const reloadedMarker=page.locator('#map [data-crossing]').first();assert.equal(await reloadedMarker.getAttribute('data-connected'),'true')
  const reloaded=await page.evaluate(()=>({crossings:JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0].crossings||[],virtual:window.CircuitMindParts.edges(window.CircuitMindStudio.getCircuit()).filter(edge=>edge.virtual).length}))
  assert.equal(reloaded.crossings.length,1);assert.equal(reloaded.virtual,1)
  await page.locator('#map [data-crossing]').first().click();await page.waitForFunction(k=>document.querySelector('#map [data-crossing="'+k+'"]')?.dataset.connected==='false',key)
  const separated=await page.evaluate(()=>({crossings:JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0].crossings||[],virtual:window.CircuitMindParts.edges(window.CircuitMindStudio.getCircuit()).filter(edge=>edge.virtual).length}))
  assert.equal(separated.crossings.length,0);assert.equal(separated.virtual,0);assert.deepEqual(errors,[]);assert.deepEqual(failed.filter(url=>!url.includes('favicon')),[])
  const evidence={transport:'server-handler',crossings:1,initialConnected:false,connected:true,virtualEdgesAfterConnect:connected.virtual,persistedAfterReload:reloaded.virtual===1,separatedAgain:true,virtualEdgesAfterSeparate:separated.virtual,pageErrors:errors,failedRequests:failed.filter(url=>!url.includes('favicon'))}
  fs.writeFileSync(path.join(process.cwd(),'browser-crossing-acceptance.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence,null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(JSON.stringify({error:error.message},null,2));process.exitCode=1})
