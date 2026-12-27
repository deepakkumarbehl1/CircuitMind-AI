// Real Chromium DOM acceptance without loopback navigation. The browser
// sandbox blocks localhost sockets, so source scripts are injected in their
// production order into the actual index DOM; no engine is mocked.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const scripts=['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','source-backed-profile-fallback.js','electrical-bridge.js','dependency-rules.js','datasheet-engine.js','engineering-review.js','engineering-bom.js','engineering-corrections.js','correction-engine.js','catalog.js','engine.js','suppliers.js','evelta.js','sheets.js','discovery.js','firmware.js','schema.js','registry.js','physical-assets.js','universal.js','component-stress.js','power-tree.js','electrical-safety.js','hardware-advisor.js','warning-coordinator.js','mentor.js','mentor-ui.js','studio.js','components.js','art.js','canvas.js','universal-canvas.js','editor.js','account.js','startup.js']
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[],failed=[];page.setDefaultTimeout(5000)
 await page.addInitScript(()=>{const data={};const storage={getItem:key=>data[key]??null,setItem:(key,value)=>{data[key]=String(value)},removeItem:key=>{delete data[key]},clear:()=>{for(const key of Object.keys(data))delete data[key]}};Object.defineProperty(window,'localStorage',{value:new Proxy(storage,{get(target,key){if(key in target)return target[key];return data[key]??null},set(target,key,value){data[key]=String(value);return true}}),configurable:true})})
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()))
 await page.setContent(fs.readFileSync(path.join(root,'index.html'),'utf8'),{waitUntil:'domcontentloaded'})
 await page.addStyleTag({content:fs.readFileSync(path.join(root,'glass.css'),'utf8')})
 for(const name of scripts)await page.addScriptTag({content:fs.readFileSync(path.join(root,name),'utf8')})
 await page.evaluate(()=>window.dispatchEvent(new Event('load')))
 await page.waitForTimeout(200)
 const startup=await page.evaluate(()=>({state:document.documentElement.dataset.startup,splash:document.getElementById('splash')?.hidden,physical:window.CircuitMindPhysicalLibrary?.stats?.placementEligibleDefinitions||0}))
 assert.equal(startup.state,'ready');assert.equal(startup.splash,true);assert.ok(startup.physical>0)
 await page.evaluate(()=>go('Architect'));const viewState=await page.evaluate(()=>({title:document.getElementById('title')?.textContent,studioHidden:document.getElementById('Studio')?.hidden,libraryHidden:document.getElementById('library')?.closest('.view')?.hidden,filterVisible:!!document.getElementById('filter')&&getComputedStyle(document.getElementById('filter')).display!=='none'}));console.log('architect',JSON.stringify(viewState));await page.locator('#library').evaluate(el=>{el.open=true});assert.equal(await page.locator('#filter').isVisible(),true)
 const chooseAndPlace=async query=>{
  const name=await page.evaluate(query=>window.CircuitMindPhysicalLibrary.search(query,{limit:1})[0]?.name,query);assert.ok(name,`No physical definition found for ${query}`)
  await page.locator('#library').evaluate(el=>{el.open=true;el.dispatchEvent(new Event('toggle'))})
  await page.locator('#filter').fill(name)
  await page.waitForFunction(expected=>Array.from(document.querySelectorAll('#parts .hardwareCard')).some(card=>card.textContent.includes(expected)),name)
  const card=page.locator('#parts .hardwareCard').filter({hasText:name}).first();assert.equal(await card.count(),1,`Search did not render ${name}`);await card.click()
  return name
 }
 const selected=await chooseAndPlace('ESP32-S3')
 const firstCount=await page.evaluate(()=>document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length);assert.equal(firstCount,1)
 const samples=[]
 for(const query of ['resistor','capacitor','HC-SR04','XL6009','battery','DRV8833']){
  const name=await chooseAndPlace(query);samples.push(name)
 }
 const placed=await page.evaluate(()=>document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length);assert.equal(placed,7)
 const visible=await page.evaluate(()=>[...document.querySelectorAll('#map g[data-part]:not([data-part="-1"])')].every(node=>{const box=node.getBBox();return box.width>0&&box.height>0}))
 assert.equal(visible,true)
 fs.mkdirSync(path.join(root,'.review','visual'),{recursive:true});await page.screenshot({path:path.join(root,'.review','visual','studio-offline-placement.png')})
 const boardPads=page.locator('#map [data-node="-1"]'),loadPads=page.locator('#map [data-node="0"]');assert.ok(await boardPads.count()>=1&&await loadPads.count()>=1);await boardPads.first().click();await loadPads.first().click()
 const beforeMove=await page.locator('#map g[data-part="0"]').getAttribute('transform')
 const box=await page.locator('#map g[data-part="0"]').boundingBox();assert.ok(box)
 const emptyMoveTarget=await page.evaluate(()=>{const rect=document.getElementById('map').getBoundingClientRect();for(let y=rect.bottom-24;y>rect.top+24;y-=18)for(let x=rect.right-24;x>rect.left+24;x-=18){const target=document.elementFromPoint(x,y);if(target?.closest('#map')&&!target.closest('[data-part],[data-node],[data-wire]'))return {x,y}}return null});assert.ok(emptyMoveTarget,'canvas must expose a free movement target')
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(emptyMoveTarget.x,emptyMoveTarget.y);await page.mouse.up()
 const afterMove=await page.locator('#map g[data-part="0"]').getAttribute('transform');assert.notEqual(afterMove,beforeMove)
 await page.locator('#pick').selectOption('0');await page.locator('#rotatePart').click();const rotated=await page.locator('#map g[data-part="0"]').getAttribute('transform');assert.match(rotated,/rotate\(90/)
 await page.locator('#pick').selectOption('6');await page.locator('#remove').click();assert.equal(await page.evaluate(()=>document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length),6)
 await page.locator('#undo').click();assert.equal(await page.evaluate(()=>document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length),7)
 await page.locator('#redo').click();assert.equal(await page.evaluate(()=>document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length),6)
 const state=await page.evaluate(()=>({wires:document.querySelectorAll('#map [data-wire]').length,saveStatus:document.getElementById('status')?.textContent,mentor:document.getElementById('mentorState')?.textContent,components:document.querySelectorAll('#map g[data-part]:not([data-part="-1"])').length}))
 const functionalErrors=errors.filter(message=>!/localStorage.*Access is denied/i.test(message))
 assert.ok(state.wires>=1);assert.match(state.saveStatus,/Saved locally|Session only/);assert.equal(functionalErrors.length,0,functionalErrors.join('; '))
 console.log(JSON.stringify({startup,selected,samples,placed,wires:state.wires,saveStatus:state.saveStatus,mentor:state.mentor,environmentalErrors:errors.length-functionalErrors.length,failedRequests:failed.filter(url=>!url.includes('favicon')).length},null,2));await browser.close()
}
main().catch(error=>{console.error(JSON.stringify({error:error.message},null,2));process.exitCode=1})
